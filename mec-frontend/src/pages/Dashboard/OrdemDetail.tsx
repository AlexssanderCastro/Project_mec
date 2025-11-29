import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Nav, Tab, Button, Form, ListGroup, Toast, ToastContainer } from 'react-bootstrap';
import styles from './OrdemDetail.module.css';
import { ordemService } from '../../services/ordemService';
import type { OrdemServicoResponse, OrdemHistorico } from '../../services/ordemService';
import { orcamentoService } from '../../services/orcamentoService';
import { produtoService } from '../../services/produtoService';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';

const OrdemDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ordem, setOrdem] = useState<OrdemServicoResponse | null>(null);
  const [orcamento, setOrcamento] = useState<any>(null);
  const [orcamentoItems, setOrcamentoItems] = useState<any[]>([]);
  const saveTimers = React.useRef<Record<number, number>>({});
  const [itemPendingRemoveId, setItemPendingRemoveId] = useState<number | null>(null);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [orcamentoEnabled, setOrcamentoEnabled] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('info');
  const [historico, setHistorico] = useState<OrdemHistorico[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [avancarClicked, setAvancarClicked] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ dataInicio?: string; dataConclusao?: string; cliente?: string }>({});

  // confirmation dialogs
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);
  const [showConfirmStart, setShowConfirmStart] = useState(false);
  const [showConfirmFinalizarConserto, setShowConfirmFinalizarConserto] = useState(false);
  const [showConfirmConcluir, setShowConfirmConcluir] = useState(false);

  // new item form
  const [descricao, setDescricao] = useState('');
  const [valorUnitario, setValorUnitario] = useState('');
  const [quantidade, setQuantidade] = useState<number>(1);
  const [selectedProdutoId, setSelectedProdutoId] = useState<number | null>(null);
  const [produtoSuggestions, setProdutoSuggestions] = useState<any[]>([]);
  const [produtos, setProdutos] = useState<any[]>([]);
  const [maoDeObra, setMaoDeObra] = useState<number | null>(null);
  const [diagnostico, setDiagnostico] = useState<string>('');
  const [dataInicioInput, setDataInicioInput] = useState('');
  const [dataConclusaoInput, setDataConclusaoInput] = useState('');

  useEffect(() => {
    if (id) carregar(Number(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const isEditable = (ordem as any)?.status === 'CRIADA';

  const orcamentoEditable = !!(ordem as any)?.orcamentoId && (ordem as any)?.status === 'EM_ANALISE' && !(orcamento?.submittedAt);

  const formatHistoricoAcao = (acao?: string) => {
    if (!acao) return '';
    const map: Record<string, string> = {
      'SUBMETIDO_PARA_ANALISE': 'Submetido para análise',
      'SUBMETIDO PARA ANALISE': 'Submetido para análise',
      'CRIADA': 'Criada',
      'ATUALIZADO': 'Atualizado',
      'ORCAMENTO_SUBMETIDO': 'Orçamento submetido',
      'ORCAMENTO_SUBMETIDO_PARA_CONFIRMACAO': 'Orçamento submetido para confirmação',
      'ORCAMENTO_ATUALIZADO': 'Orçamento atualizado',
      'ITEM_ORCAMENTO_ADICIONADO': 'Item de orçamento adicionado',
      'ITEM_ORCAMENTO_REMOVIDO': 'Item de orçamento removido'
    };
    if (map[acao]) return map[acao];
    // fallback: replace underscores with spaces and capitalize
    return String(acao).replace(/_/g, ' ').toLowerCase().replace(/(^|\s)\S/g, s => s.toUpperCase());
  };


  const carregar = async (orderId: number) => {
    setLoading(true);
    try {
      const o = await ordemService.buscarPorId(orderId);
      setOrdem(o);
      // show orçamento tab when an orçamento exists (visibility), editing controlled elsewhere
      setOrcamentoEnabled(!!(o as any)?.orcamentoId);
      setDataInicioInput((o as any)?.dataInicio ? String((o as any).dataInicio).split('T')[0] : '');
      setDataConclusaoInput((o as any)?.dataConclusao ? String((o as any).dataConclusao).split('T')[0] : '');
      if ((o as any)?.orcamentoId) {
        const orc = await orcamentoService.buscarPorId((o as any).orcamentoId);
          setMaoDeObra(orc.maoDeObra ?? null); // Ensure maoDeObra is read from backend orcamento
          setDiagnostico(orc.diagnostico ?? '');
          setOrcamento(orc); // Set the orcamento after reading maoDeObra
          setOrcamentoItems(Array.isArray(orc.itens) ? orc.itens.map((it: any) => ({ ...it })) : []);
      } else {
        setOrcamento(null);
        setOrcamentoItems([]);
      }
      const h = await ordemService.listarHistorico(orderId);
      setHistorico(Array.isArray(h) ? h : []);
      return o;
    } catch (e) {
      console.error('Erro ao carregar ordem', e);
      setError('Erro ao carregar ordem');
    } finally {
      setLoading(false);
    }
  };
  
  const updateLocalItem = (itemId: number, changes: Partial<any>) => {
    setOrcamentoItems(prev => prev.map(it => it.id === itemId ? { ...it, ...changes } : it));
    setOrcamento(prev => prev ? { ...prev, itens: prev.itens.map((it: any) => it.id === itemId ? { ...it, ...changes } : it) } : prev);

    // debounce save
    try {
      const existing = saveTimers.current[itemId];
      if (existing) window.clearTimeout(existing);
    } catch (e) {}
    const timer = window.setTimeout(() => {
      handleUpdateItem(itemId).catch(err => console.error(err));
    }, 800);
    saveTimers.current[itemId] = timer as unknown as number;
  };

  const handleUpdateItem = async (itemId: number) => {
    const item = orcamentoItems.find(i => i.id === itemId);
    if (!item) return;
    // don't reload the whole order here; update the orcamento from response
    setLoading(true);
    try {
      const payload = {
        produtoId: item.produtoId ?? null,
        descricao: item.descricao ?? null,
        valorUnitario: item.valorUnitario != null ? Number(item.valorUnitario) : (item.valor != null ? Number(item.valor) : null),
        quantidade: item.quantidade != null ? Number(item.quantidade) : null
      };
      const resp = await orcamentoService.updateItem(itemId, payload);
      // resp is OrcamentoResponse
      setOrcamento(resp);
      setOrcamentoItems(Array.isArray(resp.itens) ? resp.itens.map((it: any) => ({ ...it })) : []);
      setSuccess('Item atualizado');
    } catch (e) {
      console.error('Erro ao atualizar item', e);
      setError('Erro ao atualizar item');
    } finally {
      setLoading(false);
      // clear timer reference
      try { delete saveTimers.current[itemId]; } catch (e) {}
    }
  };

  const confirmRemoveItem = (itemId: number) => {
    setItemPendingRemoveId(itemId);
    setShowRemoveConfirm(true);
  };

  const handleConfirmRemove = async () => {
    const itemId = itemPendingRemoveId;
    if (!itemId) return setShowRemoveConfirm(false);
    setShowRemoveConfirm(false);
    setLoading(true);
    try {
      const resp = await orcamentoService.removeItem(itemId);
      setOrcamento(resp);
      setOrcamentoItems(Array.isArray(resp.itens) ? resp.itens.map((it: any) => ({ ...it })) : []);
      setSuccess('Item removido');
    } catch (e) {
      console.error('Erro ao remover item', e);
      setError('Erro ao remover item');
    } finally {
      setLoading(false);
      setItemPendingRemoveId(null);
    }
  };

  const handleCancelRemove = () => {
    setItemPendingRemoveId(null);
    setShowRemoveConfirm(false);
  };

  const handleAvancar = async () => {
    // Validate required fields, save current info, create orçamento if needed and submit ordem (EM_ANALISE)
    if (!id) return setError('ID da ordem inválido');

    // reset validation
    setValidationErrors({});
    const errs: typeof validationErrors = {};

    // require cliente
    if (!((ordem as any)?.cliente && (ordem as any).cliente.id)) {
      errs.cliente = 'Cliente não associado à ordem';
    }

    // require dataInicio
    if (!dataInicioInput) {
      errs.dataInicio = 'Data de início é obrigatória';
    }

    // if dataConclusao present, ensure >= dataInicio
    if (dataConclusaoInput && dataInicioInput) {
      try {
        const dInicio = new Date(dataInicioInput);
        const dConclusao = new Date(dataConclusaoInput);
        if (dConclusao < dInicio) {
          errs.dataConclusao = 'Data de conclusão não pode ser anterior à data de início';
        }
      } catch (e) {
        // ignore parse errors, validation will block if missing
      }
    }

    if (Object.keys(errs).length > 0) {
      setValidationErrors(errs);
      setError('Corrija os campos obrigatórios antes de avançar');
      return;
    }

    setLoading(true);
    try {
      const payload: any = {
        observacoes: (ordem as any)?.observacoes,
        dataInicio: dataInicioInput ? `${dataInicioInput}T00:00:00` : null,
        dataConclusao: dataConclusaoInput ? `${dataConclusaoInput}T00:00:00` : null
      };
      await ordemService.atualizarOrdem(Number(id), payload);
      let newO = await carregar(Number(id));

      // if orcamento not present, request backend to create one
      if (!((newO as any)?.orcamentoId)) {
        try {
          await ordemService.criarOrcamento(Number(id));
          newO = await carregar(Number(id));
        } catch (err) {
          console.error('Erro ao criar orcamento', err);
        }
      }

      // submit ordem to put it into EM_ANALISE so orçamento becomes editable
      try {
        await ordemService.submeterOrdem(Number(id));
        newO = await carregar(Number(id));
      } catch (err) {
        console.error('Erro ao submeter ordem para análise', err);
        setError('Erro ao submeter ordem para análise');
        return;
      }

      // Open orçamento tab and mark that Avançar was clicked so we hide the button
      setActiveTab('orcamento');
      setAvancarClicked(true);
      setSuccess('A ordem foi submetida para análise e o orçamento está disponível');
    } catch (e) {
      console.error('Erro ao avançar', e);
      setError('Erro ao avançar');
    } finally {
      setLoading(false);
    }
  };

  const handleProdutoSearch = async (q: string) => {
    // keep for compatibility but prefer dropdown; still allow filtering suggestions
    setDescricao(q);
    try {
      const res = await produtoService.listarProdutos(0, 50, 'id', 'DESC', q || undefined);
      setProdutoSuggestions(res.content || []);
    } catch (e) {
      console.error('Erro ao buscar produtos', e);
    }
  };

  const fetchProdutos = async () => {
    try {
      const res = await produtoService.listarProdutos(0, 200, 'id', 'DESC');
      setProdutos(res.content || []);
    } catch (e) {
      console.error('Erro ao carregar produtos', e);
    }
  };

  // load products when user opens orçamento tab
  useEffect(() => {
    if (activeTab === 'orcamento' && orcamentoEnabled) {
      fetchProdutos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, orcamentoEnabled]);

  const handleSalvarOrcamento = async () => {
    if (!orcamento) return setError('Orçamento não carregado');
    if (!orcamentoEditable) return setError('Não é possível salvar o orçamento neste estado');
    try {
      const payload = {
        itens: orcamento.itens || [],
        maoDeObra: maoDeObra ?? null,
        diagnostico: diagnostico ?? null,
      };
      await orcamentoService.updateOrcamento(orcamento.id, payload);
      setSuccess('Orçamento salvo');
      await carregar(Number(id));
    } catch (e) {
      console.error('Erro ao salvar orçamento', e);
      setError('Erro ao salvar orçamento');
    }
  };

  const handleAddItem = async () => {
    if (!orcamento) return setError('Orçamento não carregado');
    if (!orcamentoEditable) return setError('Não é possível adicionar itens a este orçamento neste estado');
    if (!selectedProdutoId) return setError('Selecione um produto antes de adicionar');
    try {
      const payload = { produtoId: selectedProdutoId, descricao: descricao || null, valorUnitario: valorUnitario ? Number(valorUnitario) : null, quantidade };
      console.debug('Adding item payload:', payload);
      const resp = await orcamentoService.addItem(orcamento.id, payload);
      // update local orcamento and items from response without reloading whole order
      setOrcamento(resp);
      setOrcamentoItems(Array.isArray(resp.itens) ? resp.itens.map((it: any) => ({ ...it })) : []);
      // clear inputs after adding (reset to initial state)
      setDescricao('');
      setValorUnitario('');
      setSelectedProdutoId(null);
      setQuantidade(1);
      setSuccess('Item adicionado');
    } catch (e) {
      console.error('Erro ao adicionar item', e);
      // show more details if available
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const anyE: any = e;
      if (anyE?.response) {
        console.error('Response data:', anyE.response.data, 'status:', anyE.response.status);
        setError(`Erro ao adicionar item: ${anyE.response.status} - ${JSON.stringify(anyE.response.data)}`);
      } else {
        setError('Erro ao adicionar item');
      }
    }
  };

  const handleSubmeterOrcamento = async () => {
    if (!orcamento) return setError('Orçamento não carregado');
    if (orcamento.submittedAt) return setError('Orçamento já foi submetido');
    if (!(ordem as any)?.status || (ordem as any)?.status !== 'EM_ANALISE') return setError('Ordem não está em análise; não é possível submeter o orçamento');
    try {
      // send current orcamento data to ensure latest edits are persisted on submit
      const payload: any = {
        itens: orcamentoItems.length ? orcamentoItems.map(it => ({ id: it.id, produtoId: it.produtoId ?? null, descricao: it.descricao ?? null, valorUnitario: it.valorUnitario != null ? Number(it.valorUnitario) : (it.valor != null ? Number(it.valor) : null), quantidade: it.quantidade != null ? Number(it.quantidade) : null })) : undefined,
        maoDeObra: maoDeObra ?? orcamento.maoDeObra ?? undefined,
        diagnostico: diagnostico ?? orcamento.diagnostico ?? undefined
      };
      await orcamentoService.submitOrcamento(orcamento.id, payload);
      setSuccess('Orçamento submetido');
      await carregar(Number(id));
    } catch (e) {
      console.error('Erro ao submeter orçamento', e);
      setError('Erro ao submeter orçamento');
    }
  };

  // lifecycle actions with confirmations
  const handleConfirmCancel = async () => {
    if (!id) return setError('ID da ordem inválido');
    setLoading(true);
    try {
      await ordemService.cancelarOrdem(Number(id));
      setSuccess('Ordem cancelada');
      await carregar(Number(id));
    } catch (e) {
      console.error('Erro ao cancelar ordem', e);
      setError('Erro ao cancelar ordem');
    } finally {
      setLoading(false);
      setShowConfirmCancel(false);
    }
  };

  const handleConfirmStart = async () => {
    if (!id) return setError('ID da ordem inválido');
    setLoading(true);
    try {
      await ordemService.aprovarEIniciar(Number(id));
      setSuccess('Serviço confirmado e iniciado');
      await carregar(Number(id));
    } catch (e) {
      console.error('Erro ao iniciar serviço', e);
      setError('Erro ao iniciar serviço');
    } finally {
      setLoading(false);
      setShowConfirmStart(false);
    }
  };

  const handleConfirmFinalizarConserto = async () => {
    if (!id) return setError('ID da ordem inválido');
    setLoading(true);
    try {
      await ordemService.marcarFinalizando(Number(id));
      setSuccess('Ordem marcada como finalizando');
      await carregar(Number(id));
    } catch (e) {
      console.error('Erro ao marcar finalizando', e);
      setError('Erro ao marcar finalizando');
    } finally {
      setLoading(false);
      setShowConfirmFinalizarConserto(false);
    }
  };

  const handleConfirmConcluir = async () => {
    if (!id) return setError('ID da ordem inválido');
    setLoading(true);
    try {
      await ordemService.concluirOrdem(Number(id));
      setSuccess('Ordem finalizada');
      await carregar(Number(id));
    } catch (e) {
      console.error('Erro ao concluir ordem', e);
      setError('Erro ao concluir ordem');
    } finally {
      setLoading(false);
      setShowConfirmConcluir(false);
    }
  };

  const handleBack = () => navigate('/servicos');

  return (
    <Container fluid className={styles.ordemDetailPage}>
      <ToastContainer position="top-end" className="p-3" style={{ position: 'fixed', zIndex: 9999 }}>
        <Toast show={!!success} onClose={() => setSuccess('')} bg="success" delay={4000} autohide>
          <Toast.Header>
            <strong className="me-auto">Sucesso</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{success}</Toast.Body>
        </Toast>
      </ToastContainer>

      <div className={styles.header}>
        <div className="mb-2">
          <Button variant="outline-secondary" onClick={handleBack} title="Voltar" className="d-inline-flex align-items-center">
            <i className="fas fa-arrow-left me-2" aria-hidden="true"></i>Voltar
          </Button>
        </div>
        <h2 className={styles.mainTitle}>Ordem {((ordem as any)?.numeroOrdem ?? (ordem as any)?.id ? String(((ordem as any)?.numeroOrdem ?? (ordem as any)?.id)).padStart(9,'0') : id)}</h2>
        <div className={styles.headerTop}>
          <h1 className={styles.title}>Detalhes da ordem</h1>
          <div className={styles.orderNumber}>{((ordem as any)?.numeroOrdem ?? (ordem as any)?.id ? String(((ordem as any)?.numeroOrdem ?? (ordem as any)?.id)).padStart(9,'0') : id)}</div>
        </div>

        <div className={styles.headerBlock}>
          {(() => {
            const cliente = (ordem as any)?.cliente || {};
            const veiculo = (ordem as any)?.veiculo || {};
            const s = (ordem as any)?.status as string | undefined;
            const map: Record<string,string> = {
              'CRIADA': 'secondary',
              'EM_ANALISE': 'warning',
              'AGUARDANDO_CONFIRMACAO': 'info',
              'EM_ANDAMENTO': 'primary',
              'EM_FINALIZACAO': 'dark',
              'FINALIZADA': 'success',
              'CANCELADA': 'danger'
            };
            const variant = map[s ?? ''] || 'secondary';
            return (
              <>
                <div className={styles.row}>
                  <span className={styles.label}>Cliente</span>
                  <span className={styles.value}>{cliente.nome ?? '-'}</span>
                  {validationErrors.cliente && <div className="text-danger small">{validationErrors.cliente}</div>}
                </div>

                <div className={styles.row}>
                  <span className={styles.label}>Email</span>
                  <span className={styles.value}>{cliente.email ?? '-'}</span>
                </div>

                <div className={styles.row}>
                  <span className={styles.label}>Telefone</span>
                  <span className={styles.value}>{cliente.telefone ?? cliente.celular ?? '-'}</span>
                </div>

                <div className={styles.row}>
                  <span className={styles.label}>Veículo</span>
                  <span className={styles.value}>{veiculo.marca ? `${veiculo.marca} ${veiculo.modelo}` : '-'}</span>
                </div>

                <div className={styles.row}>
                  <span className={styles.label}>Placa</span>
                  <span className={styles.value}>{veiculo.placa ?? '-'}</span>
                </div>

                <div className={styles.row}>
                  <span className={styles.label}>Status</span>
                  <span className={`${styles.statusBadge} badge bg-${variant}`}>{String(s ?? '').replace(/_/g,' ') || '-'}</span>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      <Card>
        <Card.Body>
          {!ordem && !loading && <div>Ordem não encontrada</div>}
          {loading && <div>Carregando...</div>}

          {ordem && (
            <Tab.Container activeKey={activeTab} onSelect={(k:any)=>{ if (k === 'orcamento' && !orcamentoEnabled) return; setActiveTab(String(k)); }}>
              <Nav variant="tabs">
                <Nav.Item><Nav.Link eventKey="info">Informações</Nav.Link></Nav.Item>
                <Nav.Item><Nav.Link eventKey="orcamento" disabled={!orcamentoEnabled}>Orçamento</Nav.Link></Nav.Item>
                <Nav.Item><Nav.Link eventKey="historico">Histórico</Nav.Link></Nav.Item>
              </Nav>

              <Tab.Content className="mt-3">
                <Tab.Pane eventKey="info">
                  <Form onSubmit={e => { e.preventDefault(); /* handled by button */ }}>
                    {/* número da ordem é gerado automaticamente e exibido no header */}

                    <Form.Group className="mb-3" controlId="observacoes">
                      <Form.Label>Observações</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={(ordem as any)?.observacoes ?? ''}
                        onChange={e => setOrdem(prev => ({ ...(prev as any), observacoes: e.target.value }))}
                        placeholder="Observações sobre o serviço"
                        disabled={!isEditable}
                      />
                    </Form.Group>

                    <div className="d-flex gap-2 mb-3">
                      <Form.Group controlId="dataInicio">
                        <Form.Label>Data Início</Form.Label>
                        <Form.Control type="date" value={dataInicioInput} onChange={e => setDataInicioInput(e.target.value)} disabled={!isEditable} isInvalid={!!validationErrors.dataInicio} />
                        <Form.Control.Feedback type="invalid">{validationErrors.dataInicio}</Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group controlId="dataConclusao">
                        <Form.Label>Data Conclusão</Form.Label>
                        <Form.Control type="date" value={dataConclusaoInput} onChange={e => setDataConclusaoInput(e.target.value)} disabled={!isEditable} isInvalid={!!validationErrors.dataConclusao} />
                        <Form.Control.Feedback type="invalid">{validationErrors.dataConclusao}</Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="d-flex gap-2">
                      <Button
                        onClick={async () => {
                          if (!id) return setError('ID da ordem inválido');
                          setLoading(true);
                          try {
                            const payload: any = {
                              observacoes: (ordem as any)?.observacoes,
                              dataInicio: dataInicioInput ? `${dataInicioInput}T00:00:00` : null,
                              dataConclusao: dataConclusaoInput ? `${dataConclusaoInput}T00:00:00` : null
                            };
                            await ordemService.atualizarOrdem(Number(id), payload);
                            setSuccess('Informações salvas');
                            await carregar(Number(id));
                          } catch (e) {
                            console.error('Erro ao salvar ordem', e);
                            setError('Erro ao salvar ordem');
                          } finally {
                            setLoading(false);
                          }
                        }}
                        disabled={loading || !isEditable}
                      >
                        Salvar
                      </Button>
                      <Button variant="secondary" onClick={() => carregar(Number(id))}>Recarregar</Button>
                      {isEditable && !avancarClicked && (
                        <Button variant="outline-primary" onClick={handleAvancar} disabled={loading || !isEditable}>
                          Avançar
                        </Button>
                      )}
                    </div>
                    
                    {/* Back button moved to top; removed duplicate */}
                  </Form>
                </Tab.Pane>

                <Tab.Pane eventKey="orcamento">
                  {!orcamento ? (
                    <div className="text-muted">Orçamento não disponível</div>
                  ) : (
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="m-0">Orçamento #{orcamento.id}</h5>
                        <div>
                          <strong>
                            Valor total: {
                              (() => {
                                const itens = orcamento.itens || [];
                                const somaItens = itens.reduce((acc: number, it: any) => {
                                  const q = Number(it.quantidade ?? 0);
                                  const v = Number(it.valorUnitario ?? it.valor ?? 0);
                                  return acc + (q * v);
                                }, 0);
                                const md = Number(maoDeObra ?? orcamento.maoDeObra ?? 0);
                                const total = somaItens + md;
                                return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total);
                              })()
                            }
                          </strong>
                        </div>
                      </div>

                      <div className="table-responsive mb-3">
                        <table className="table table-striped table-hover">
                          <thead>
                            <tr>
                              <th>Descrição</th>
                              <th style={{ width: 120, textAlign: 'right' }}>Quantidade</th>
                              <th style={{ width: 160, textAlign: 'right' }}>Valor Unitário</th>
                              <th style={{ width: 140, textAlign: 'right' }}>Subtotal</th>
                              {orcamentoEditable && <th style={{ width: 120, textAlign: 'center' }}>Ações</th>}
                            </tr>
                          </thead>
                          <tbody>
                            {(orcamentoItems.length ? orcamentoItems : (orcamento.itens || [])).map((it: any) => {
                              const qtd = Number(it.quantidade ?? 0);
                              const valor = Number(it.valorUnitario ?? it.valor ?? 0);
                              const subtotal = qtd * valor;
                              return (
                                <tr key={it.id}>
                                  <td>
                                    {orcamentoEditable ? (
                                      <>
                                        <Form.Control
                                          type="text"
                                          value={it.descricao ?? ''}
                                          onChange={e => updateLocalItem(it.id, { descricao: e.target.value })}
                                          onBlur={() => handleUpdateItem(it.id)}
                                        />
                                        <div className="small text-muted mt-1">Produto: {it.produtoNome ?? it.produto?.nome ?? '-'}</div>
                                      </>
                                    ) : (
                                      <>
                                        <div><strong>{it.descricao}</strong></div>
                                        <div className="small text-muted">Produto: {it.produtoNome ?? it.produto?.nome ?? '-'}</div>
                                      </>
                                    )}
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    {orcamentoEditable ? (
                                      <Form.Control type="number" value={it.quantidade ?? 0} onChange={e => updateLocalItem(it.id, { quantidade: Number(e.target.value) })} onBlur={() => handleUpdateItem(it.id)} />
                                    ) : (
                                      qtd
                                    )}
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    {orcamentoEditable ? (
                                      <Form.Control type="number" step="0.01" value={it.valorUnitario ?? it.valor ?? 0} onChange={e => updateLocalItem(it.id, { valorUnitario: e.target.value })} onBlur={() => handleUpdateItem(it.id)} />
                                    ) : (
                                      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
                                    )}
                                  </td>
                                  <td style={{ textAlign: 'right' }}>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(subtotal)}</td>
                                  {orcamentoEditable && (
                                    <td style={{ textAlign: 'center' }}>
                                      <Button size="sm" variant="outline-danger" onClick={() => confirmRemoveItem(it.id)}>Remover</Button>
                                    </td>
                                  )}
                                </tr>
                              );
                            })}
                            {((orcamentoItems.length ? orcamentoItems : (orcamento.itens || [])).length === 0) && (
                              <tr>
                                <td colSpan={orcamentoEditable ? 5 : 4} className="text-center text-muted">Nenhum item no orçamento</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {orcamentoEditable && (
                        <>
                          <h6>Adicionar Item</h6>
                          <div className="d-flex gap-2 mb-2">
                            <Form.Select value={selectedProdutoId ?? ''} onChange={(e) => {
                              const v = e.target.value;
                              if (!v) {
                                setSelectedProdutoId(null);
                                setDescricao('');
                                setValorUnitario('');
                                return;
                              }
                              const pid = Number(v);
                              setSelectedProdutoId(pid);
                              const p = (produtoSuggestions.length ? produtoSuggestions : produtos).find(x => x.id === pid);
                              if (p) {
                                setDescricao(p.nome);
                                setValorUnitario(String(p.precoAtual));
                              }
                            }}>
                              <option value="">Selecione um produto</option>
                              {(produtoSuggestions.length ? produtoSuggestions : produtos).map(p => (
                                <option key={p.id} value={p.id}>{p.nome}{p.codigo ? ` (${p.codigo})` : ''} — {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.precoAtual)}</option>
                              ))}
                            </Form.Select>
                            <Form.Control style={{ width: 160 }} placeholder="Valor unit." value={valorUnitario} onChange={(e) => setValorUnitario(e.target.value)} />
                            <Form.Control style={{ width: 120 }} type="number" value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))} />
                            <Button onClick={async () => {
                              if (!selectedProdutoId) return setError('Selecione um produto antes de adicionar');
                              await handleAddItem();
                            }}>Adicionar</Button>
                          </div>
                        </>
                      )}

                      <div className={styles.separator} style={{ marginTop: 12, marginBottom: 8 }}>
                        <hr />
                        <div className={styles.separatorTitle}><small>Totais</small></div>
                      </div>

                      <Form.Group className="mb-3" controlId="maoDeObra">
                        <Form.Label>Mão de obra</Form.Label>
                        <Form.Control type="number" value={maoDeObra ?? ''} onChange={e => setMaoDeObra(e.target.value ? Number(e.target.value) : null)} placeholder="Valor da mão de obra" disabled={!orcamentoEditable} />
                      </Form.Group>

                      {/* Desconto removido conforme solicitado (campo gerenciado apenas no backend quando aplicável) */}

                      <Form.Group className="mb-3" controlId="diagnostico">
                        <Form.Label>Diagnóstico</Form.Label>
                        <Form.Control as="textarea" rows={3} value={diagnostico} onChange={e => setDiagnostico(e.target.value)} placeholder="Descreva o diagnóstico do serviço" disabled={!orcamentoEditable} />
                      </Form.Group>

                      <div className="d-flex justify-content-end align-items-center gap-3">
                        <div className="me-auto small text-muted">Total dos itens mais mão de obra</div>
                        <div><strong>
                          {(() => {
                            const itens = orcamento.itens || [];
                            const somaItens = itens.reduce((acc: number, it: any) => {
                              const q = Number(it.quantidade ?? 0);
                              const v = Number(it.valorUnitario ?? it.valor ?? 0);
                              return acc + (q * v);
                            }, 0);
                            const md = Number(maoDeObra ?? orcamento.maoDeObra ?? 0);
                            const total = somaItens + md;
                            return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total);
                          })()}
                        </strong></div>
                      </div>

                      <div className="d-flex gap-2 mt-3">
                        <Button variant="outline-secondary" onClick={handleSalvarOrcamento} disabled={!orcamentoEditable}>Salvar Orçamento</Button>
                        {orcamento.submittedAt ? (
                          <div className="small text-muted">Orçamento submetido em {new Date(orcamento.submittedAt).toLocaleString()}</div>
                        ) : (
                          (ordem as any)?.status === 'EM_ANALISE' ? (
                            <Button variant="primary" onClick={handleSubmeterOrcamento}>Submeter Orçamento</Button>
                          ) : (
                            <div className="small text-muted">Orçamento disponível apenas para visualização (ordem não está em análise)</div>
                          )
                        )}
                      </div>

                      {/* Lifecycle action buttons: Cancel / Confirm / Finalize */}
                      <div className="d-flex gap-2 mt-3">
                        {orcamento?.submittedAt && ['EM_ANALISE', 'AGUARDANDO_CONFIRMACAO'].includes(((ordem as any)?.status ?? '').toString()) && (
                          <>
                            <Button variant="danger" onClick={() => setShowConfirmCancel(true)}>Cancelar Ordem</Button>
                            <Button variant="primary" onClick={() => setShowConfirmStart(true)}>Confirmar Serviço</Button>
                          </>
                        )}

                        {(ordem as any)?.status === 'EM_ANDAMENTO' && (
                          <Button variant="warning" onClick={() => setShowConfirmFinalizarConserto(true)}>Finalizar conserto</Button>
                        )}

                        {(ordem as any)?.status === 'EM_FINALIZACAO' && (
                          <Button variant="success" onClick={() => setShowConfirmConcluir(true)}>Finalizar Ordem</Button>
                        )}
                      </div>
                    </div>
                  )}
                </Tab.Pane>

                <Tab.Pane eventKey="historico">
                  <ListGroup>
                    {historico.map(h => (
                      <ListGroup.Item key={h.id}>
                        <div><strong>{formatHistoricoAcao(h.acao)}</strong></div>
                        <div className="small text-muted">{h.usuario} • {new Date(h.createdAt).toLocaleString()}</div>
                        {h.detalhes && <div className="mt-2">{h.detalhes}</div>}
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </Tab.Pane>
              </Tab.Content>
            </Tab.Container>
          )}
        </Card.Body>
        {/* Confirmation dialogs for lifecycle actions */}
        <ConfirmDialog show={showConfirmCancel} title="Confirmar cancelamento" message="Deseja realmente cancelar esta ordem? Esta ação não poderá ser desfeita." variant="danger" confirmText="Sim, cancelar" onConfirm={handleConfirmCancel} onCancel={() => setShowConfirmCancel(false)} />
        <ConfirmDialog show={showConfirmStart} title="Confirmar início do serviço" message="Deseja confirmar e iniciar o serviço?" variant="primary" confirmText="Sim, iniciar" onConfirm={handleConfirmStart} onCancel={() => setShowConfirmStart(false)} />
        <ConfirmDialog show={showConfirmFinalizarConserto} title="Confirmar finalizar conserto" message="Deseja mover a ordem para o estado de finalização?" variant="warning" confirmText="Sim, marcar finalizando" onConfirm={handleConfirmFinalizarConserto} onCancel={() => setShowConfirmFinalizarConserto(false)} />
        <ConfirmDialog show={showConfirmConcluir} title="Confirmar conclusão" message="Deseja concluir a ordem (marcar como finalizada)?" variant="success" confirmText="Sim, concluir" onConfirm={handleConfirmConcluir} onCancel={() => setShowConfirmConcluir(false)} />
        <ConfirmDialog show={showRemoveConfirm} title="Confirmar remoção" message="Deseja remover este item do orçamento? Esta ação não poderá ser desfeita." variant="danger" confirmText="Remover" onConfirm={handleConfirmRemove} onCancel={handleCancelRemove} />
      </Card>
    </Container>
  );
};

export default OrdemDetail;

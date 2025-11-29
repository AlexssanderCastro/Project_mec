import React, { useEffect, useMemo, useState } from 'react';
import { Row, Col, Card, Badge, Form, Button, Modal, Spinner } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import styles from './MeusServicos.module.css';
import GestaoOrdens from '../Dashboard/GestaoOrdens';
import { ordemService } from '../../services/ordemService';
import type { OrdemServicoResponse } from '../../services/ordemService';
import { orcamentoService } from '../../services/orcamentoService';
import type { OrcamentoResponse } from '../../services/orcamentoService';

const statusOptions = [
  { value: '', label: 'Todos' },
  { value: 'EM_ANALISE', label: 'Em Análise' },
  { value: 'AGUARDANDO_CONFIRMACAO', label: 'Aguardando Confirmação' },
  { value: 'APROVADA', label: 'Aprovada' },
  { value: 'EM_ANDAMENTO', label: 'Em Andamento' },
  { value: 'EM_FINALIZACAO', label: 'Em Finalização' },
  { value: 'FINALIZADA', label: 'Finalizada' },
  { value: 'CANCELADA', label: 'Cancelada' }
];

const MeusServicos: React.FC = () => {
  const auth = useAuth();
  const [servicos, setServicos] = useState<OrdemServicoResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortDir, setSortDir] = useState<'DESC' | 'ASC'>('DESC');
  const [selected, setSelected] = useState<OrdemServicoResponse | null>(null);
  const [orcamento, setOrcamento] = useState<OrcamentoResponse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await ordemService.listarMinhas();
        setServicos(data || []);
      } catch (err) {
        console.error('Erro ao carregar serviços', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const isFilled = (s: OrdemServicoResponse) => {
      // Consider an order "filled" if it has vehicle info, an orçamento, or some visible data
      if (s.orcamentoId) return true;
      if (s.veiculo && (s.veiculo.placa || s.veiculo.id)) return true;
      if (s.observacoes && String(s.observacoes).trim().length > 0) return true;
      if (s.valorTotal) return true;
      return false;
    };

    let arr = servicos.slice();
    // hide CRIADA orders from clients unless they are filled; managers still see all
    if (!auth.hasRole('GERENTE')) {
      arr = arr.filter(s => !(String(s.status) === 'CRIADA' && !isFilled(s)));
    }
    if (statusFilter) arr = arr.filter(s => s.status === statusFilter);
    arr.sort((a,b) => {
      const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sortDir === 'DESC' ? db - da : da - db;
    });
    return arr;
  }, [servicos, statusFilter, sortDir]);

  const getStatusBadge = (status?: string) => {
    const map: Record<string, { color: string; label: string }> = {
      CRIADA: { color: '#95a5a6', label: 'Criada' },
      EM_ANALISE: { color: '#3498db', label: 'Em Análise' },
      AGUARDANDO_CONFIRMACAO: { color: '#f39c12', label: 'Aguardando Confirmação' },
      APROVADA: { color: '#2d9cdb', label: 'Aprovada' },
      EM_ANDAMENTO: { color: '#0d6efd', label: 'Em Andamento' },
      EM_FINALIZACAO: { color: '#f6c343', label: 'Em Finalização' },
      FINALIZADA: { color: '#27ae60', label: 'Finalizada' },
      CANCELADA: { color: '#e74c3c', label: 'Cancelada' }
    };
    const info = status ? (map[status] ?? { color: '#7f8c8d', label: status }) : { color: '#7f8c8d', label: '—' };
    return <span className={styles.statusPill} style={{ backgroundColor: info.color }}>{info.label}</span>;
  };

  const openDetalhes = async (o: OrdemServicoResponse) => {
    setSelected(o);
    setOrcamento(null);
    setModalOpen(true);
    if (o.orcamentoId) {
      try {
        const oc = await orcamentoService.buscarPorId(o.orcamentoId);
        setOrcamento(oc);
      } catch (err) {
        console.error('Erro ao carregar orçamento', err);
      }
    }
  };

  const onConfirmOrcamento = async () => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await ordemService.aprovarEIniciar(selected.id);
      // refresh list
      const data = await ordemService.listarMinhas();
      setServicos(data || []);
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      alert('Erro ao confirmar o serviço');
    } finally {
      setActionLoading(false);
    }
  };

  const onCancelOrdem = async () => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await ordemService.cancelarOrdem(selected.id);
      const data = await ordemService.listarMinhas();
      setServicos(data || []);
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      alert('Erro ao cancelar o serviço');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={styles.servicosPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <i className="fas fa-clipboard-list me-3"></i>
          Meus Serviços
        </h1>
        <p className={styles.subtitle}>Acompanhe o status dos seus serviços</p>
      </div>

      {/* Resumo removido para visão do cliente conforme solicitado */}

      <Row className="align-items-center mb-3">
        <Col md={4} className="mb-2">
          <Form.Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Form.Select>
        </Col>
        <Col md={4} className="mb-2">
          <Form.Select value={sortDir} onChange={e => setSortDir(e.target.value as any)}>
            <option value="DESC">Ordenar: mais recentes</option>
            <option value="ASC">Ordenar: mais antigos</option>
          </Form.Select>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" /></div>
      ) : (
        <Row>
          {auth.hasRole('GERENTE') ? (
            <Col lg={12}><GestaoOrdens /></Col>
          ) : (
            <> 
              {filtered.length === 0 ? (
                <Col lg={12} className="mb-4">
                  <Card className={styles.emptyCard}>
                    <div className={styles.emptyState}>
                      <h4>Nenhum serviço encontrado</h4>
                      <p>Você ainda não possui serviços cadastrados. Quando um serviço for criado, ele aparecerá aqui.</p>
                    </div>
                  </Card>
                </Col>
              ) : (
                filtered.map(s => (
                  <Col lg={12} key={s.id} className="mb-4">
                    <Card className={styles.servicoCard}>
                      <Card.Body>
                        <Row>
                          <Col md={8}>
                            <div className={styles.servicoHeader}>
                              <h4 className={styles.servicoTitulo}><i className="fas fa-wrench me-2"></i>{s.numeroOrdem ?? 'Ordem #' + s.id}</h4>
                              {getStatusBadge(String(s.status))}
                            </div>
                            <div className={styles.servicoInfo}>
                              <div className={styles.infoItem}><i className="fas fa-car"></i><span><strong>Veículo:</strong> {s.veiculo?.marca} {s.veiculo?.modelo}</span></div>
                              <div className={styles.infoItem}><i className="fas fa-id-card"></i><span><strong>Placa:</strong> {s.veiculo?.placa}</span></div>
                              <div className={styles.infoItem}><i className="fas fa-user-cog"></i><span><strong>Cliente:</strong> {s.cliente?.nome}</span></div>
                            </div>
                          </Col>
                          <Col md={4}>
                            <div className={styles.servicoDatas}>
                              <div className={styles.dataItem}><small className="text-muted">Criada</small><strong>{s.createdAt ? new Date(s.createdAt).toLocaleDateString('pt-BR') : '—'}</strong></div>
                              <div className={styles.dataItem}><small className="text-muted">Previsão</small><strong>{s.dataConclusao ? new Date(s.dataConclusao).toLocaleDateString('pt-BR') : '—'}</strong></div>
                              <div className={styles.valorServico}><small className="text-muted">Valor</small><h4 className={styles.valor}>R$ {s.valorTotal ? Number(s.valorTotal).toFixed(2) : '0.00'}</h4></div>
                                <div className="mt-2 text-end"><Button variant="primary" onClick={() => openDetalhes(s)} className={styles.openButton}><i className="fas fa-eye me-2" aria-hidden="true"></i>Ver detalhes</Button></div>
                            </div>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </Col>
                ))
              )}
            </>
          )}
        </Row>
      )}

      <Modal show={modalOpen} onHide={() => setModalOpen(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalhes do Serviço</Modal.Title>
        </Modal.Header>
        <Modal.Body className={styles.modalBody}>
          {selected && (
            <div className={styles.modalOrcamento}>
              <div className={styles.orcamentoHeader}>
                <div>
                  <p><strong>Número:</strong> {selected.numeroOrdem ?? selected.id}</p>
                  <p><strong>Veículo:</strong> {selected.veiculo?.marca} {selected.veiculo?.modelo} ({selected.veiculo?.placa})</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p><strong>Status:</strong> {getStatusBadge(String(selected.status))}</p>
                  <p style={{ marginTop: '0.25rem' }}><small className="text-muted">Criada: {selected.createdAt ? new Date(selected.createdAt).toLocaleDateString('pt-BR') : '—'}</small></p>
                </div>
              </div>

              <div>
                <p><strong>Observações:</strong> {selected.observacoes || '—'}</p>
              </div>

                  {orcamento ? (
                <div>
                  <h5>Orçamento</h5>
                  <div className={styles.orcamentoItems}>
                    <div className={styles.itemRow} style={{ fontWeight: 700 }}>
                      <div style={{ flex: 2 }}>Descrição</div>
                      <div style={{ width: 80, textAlign: 'right' }}>Unid.</div>
                      <div style={{ width: 140, textAlign: 'right' }}>Valor Unit.</div>
                      <div style={{ width: 120, textAlign: 'right' }}>Subtotal</div>
                    </div>
                    {(orcamento.itens || []).map(it => (
                      <div key={it.id ?? Math.random()} className={styles.itemRow}>
                        <div style={{ flex: 2 }}>{it.descricao || (it.produtoId ? `Produto #${it.produtoId}` : 'Item')}</div>
                        <div style={{ width: 80, textAlign: 'right' }}>{it.quantidade ?? '-'}</div>
                        <div style={{ width: 140, textAlign: 'right' }}>R$ {it.valorUnitario ? Number(it.valorUnitario).toFixed(2) : '0.00'}</div>
                        <div style={{ width: 120, textAlign: 'right' }}>R$ {it.subtotal ? Number(it.subtotal).toFixed(2) : '0.00'}</div>
                      </div>
                    ))}
                  </div>

                  <div className={styles.orcamentoItems} style={{ marginTop: 8 }}>
                    {(() => {
                      const itens = orcamento.itens || [];
                      const somaItens = itens.reduce((acc: number, it: any) => {
                        const q = Number(it.quantidade ?? 0);
                        const v = Number(it.valorUnitario ?? it.valor ?? 0);
                        return acc + (q * v);
                      }, 0);
                      const md = Number(orcamento.maoDeObra ?? 0);
                      const total = somaItens + md;
                      return (
                        <>
                          <div className={styles.separator} style={{ marginTop: 12, marginBottom: 8 }}>
                            <hr />
                            <div className={styles.separatorTitle}><small>Totais</small></div>
                          </div>

                          <div className={styles.itemRow} style={{ justifyContent: 'flex-end', gap: 8 }}>
                            <div style={{ flex: 2 }}></div>
                            <div style={{ width: 80 }}></div>
                            <div style={{ width: 140, textAlign: 'right' }}>Subtotal:</div>
                            <div style={{ width: 120, textAlign: 'right' }}>R$ {somaItens ? somaItens.toFixed(2) : '0.00'}</div>
                          </div>

                          <div className={styles.itemRow} style={{ justifyContent: 'flex-end', gap: 8 }}>
                            <div style={{ flex: 2 }}></div>
                            <div style={{ width: 80 }}></div>
                            <div style={{ width: 140, textAlign: 'right' }}>Mão de obra:</div>
                            <div style={{ width: 120, textAlign: 'right' }}>R$ {md ? md.toFixed(2) : '0.00'}</div>
                          </div>

                          <div className={styles.itemRow} style={{ justifyContent: 'flex-end', gap: 8, fontWeight: 800, background: 'transparent' }}>
                            <div style={{ flex: 2 }}></div>
                            <div style={{ width: 80 }}></div>
                            <div style={{ width: 140, textAlign: 'right' }}>Total:</div>
                            <div style={{ width: 120, textAlign: 'right' }}>R$ {total ? total.toFixed(2) : '0.00'}</div>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  <div className={styles.actions}>
                    <small className="text-muted">Submetido em: {orcamento.submittedAt ? new Date(orcamento.submittedAt).toLocaleString('pt-BR') : '—'}</small>
                  </div>
                </div>
              ) : (
                <div><em>Sem orçamento submetido.</em></div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Fechar</Button>
          {orcamento && selected && String(selected.status) === 'AGUARDANDO_CONFIRMACAO' && (
            <div className={styles.actions}>
              <Button variant="danger" onClick={onCancelOrdem} disabled={actionLoading}>{actionLoading ? '...' : 'Cancelar Serviço'}</Button>
              <Button variant="primary" onClick={onConfirmOrcamento} disabled={actionLoading}>{actionLoading ? <Spinner animation="border" size="sm"/> : 'Confirmar Serviço'}</Button>
            </div>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MeusServicos;

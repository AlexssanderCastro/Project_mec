import React, { useEffect, useState } from 'react';
import { Container, Card, Row, Col, Form, Table, Button, ToastContainer, Toast } from 'react-bootstrap';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import { useNavigate, useLocation } from 'react-router-dom';
import { agendamentoService } from '../../services/agendamentoService';
import type { AgendamentoResponse } from '../../services/agendamentoService';
import PaginationNumeric from '../../components/PaginationNumeric/PaginationNumeric';
import { clienteService } from '../../services/clienteService';
import { ordemService } from '../../services/ordemService';
import styles from './AgendamentosManager.module.css';

const AgendamentosManager: React.FC = () => {
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponse[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [clientes, setClientes] = useState<any[]>([]);
  const todayIso = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState<string>(todayIso);
  const [endDate, setEndDate] = useState<string>(todayIso);
  const [intervalo, setIntervalo] = useState<'today'|'week'|'month'>('today');
  const [clienteId, setClienteId] = useState<number | undefined>(undefined);
  const [sortBy, setSortBy] = useState<'id'|'data'|'cliente'|''>('');
  const [sortDir, setSortDir] = useState<'asc'|'desc'>('asc');
  const [page, setPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);
  const [toCancelId, setToCancelId] = useState<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();


  useEffect(() => {
    carregarClientes();
    if ((location as any).state && (location as any).state.success) {
      setSuccess((location as any).state.success);
      navigate(location.pathname, { replace: true, state: {} });
    }
    aplicarIntervalo(intervalo);
    carregarAgendamentos();
  }, []);

  function aplicarIntervalo(i: 'today'|'week'|'month'){
    const d = new Date();
    if(i === 'today'){
      const iso = d.toISOString().slice(0,10);
      setStartDate(iso);
      setEndDate(iso);
      carregarAgendamentos({ startDate: iso, endDate: iso });
    } else if(i === 'week'){
      const day = d.getDay();
      const diffToMonday = (day + 6) % 7;
      const monday = new Date(d);
      monday.setDate(d.getDate() - diffToMonday);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      setStartDate(monday.toISOString().slice(0,10));
      setEndDate(sunday.toISOString().slice(0,10));
      carregarAgendamentos({ startDate: monday.toISOString().slice(0,10), endDate: sunday.toISOString().slice(0,10) });
    } else if(i === 'month'){
      const first = new Date(d.getFullYear(), d.getMonth(), 1);
      const last = new Date(d.getFullYear(), d.getMonth()+1, 0);
      setStartDate(first.toISOString().slice(0,10));
      setEndDate(last.toISOString().slice(0,10));
      carregarAgendamentos({ startDate: first.toISOString().slice(0,10), endDate: last.toISOString().slice(0,10) });
    }
  }

  

  const carregarClientes = async () => {
    try {
      const data = await clienteService.listarClientes();
      setClientes(Array.isArray(data) ? data : []);
    } catch (err) {
      setClientes([]);
    }
  };

  const carregarAgendamentos = async (overrides?: { startDate?: string; endDate?: string; clienteId?: number; page?: number }) => {
    setLoading(true);
    setError('');
    try {
      const params: any = {};
      params.startDate = overrides?.startDate ?? startDate;
      params.endDate = overrides?.endDate ?? endDate;
      params.clienteId = overrides?.clienteId ?? clienteId;
      params.page = overrides?.page ?? page;
      params.size = pageSize;
      params.sortBy = sortBy || 'id';
      params.sortDir = sortDir.toUpperCase();
      const data = await agendamentoService.listarParaGerente(params);
      if (data && Array.isArray(data.content)) {
        setAgendamentos(data.content as AgendamentoResponse[]);
        setTotalPages(data.totalPages ?? Math.max(1, Math.ceil((data.totalElements ?? data.content.length) / pageSize)));
        setTotalElements(data.totalElements ?? data.content.length);
      } else if (Array.isArray(data)) {
        setAgendamentos(data as AgendamentoResponse[]);
        setTotalPages(Math.max(1, Math.ceil(data.length / pageSize)));
        setTotalElements(data.length);
      } else {
        setAgendamentos([]);
        setTotalPages(1);
        setTotalElements(0);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  };

  const getSortIcon = (field: 'id'|'data'|'cliente'|'') => {
    if (sortBy !== field) return <i className="fas fa-sort text-muted"></i>;
    return sortDir === 'asc' ? <i className="fas fa-sort-up text-primary"></i> : <i className="fas fa-sort-down text-primary"></i>;
  };

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    carregarAgendamentos({ page: 0 });
  };

  const openCancelConfirm = (id: number) => {
    setToCancelId(id);
    setShowConfirmCancel(true);
  };

  const handleConfirmCancel = async () => {
    if (!toCancelId) return setShowConfirmCancel(false);
    setLoading(true);
    try {
      await agendamentoService.cancelar(toCancelId);
      setSuccess('Agendamento cancelado');
      setAgendamentos(prev => prev.map(a => a.id === toCancelId ? { ...a, status: 'CANCELADO' } : a));
      carregarAgendamentos();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao cancelar');
    } finally {
      setLoading(false);
      setShowConfirmCancel(false);
      setToCancelId(null);
    }
  };

  const handleCriarOS = async (ag: AgendamentoResponse) => {
    setLoading(true);
    setError('');
      try {
      if (!ag.clienteId) return setError('Agendamento sem cliente');
      await ordemService.criarOrdem({ clienteId: ag.clienteId, veiculoId: ag.veiculoId });

      navigate('/ordens', { state: { success: 'Ordem criada a partir do agendamento' } });

      try {
        await agendamentoService.finalizar(ag.id);
        setSuccess('Ordem criada e agendamento finalizado');
        setAgendamentos(prev => prev.map(a => a.id === ag.id ? { ...a, status: 'FINALIZADO' } : a));
      } catch (err2: any) {
        setSuccess('Ordem criada, mas falha ao finalizar o agendamento');
      }
      carregarAgendamentos();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao criar ordem');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className={styles.page}>
      <ToastContainer position="top-end" className="p-3" style={{ position: 'fixed', zIndex: 9999 }}>
        <Toast show={!!success} onClose={() => setSuccess('')} bg="success" delay={4000} autohide>
          <Toast.Header>
            <strong className="me-auto">Sucesso</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{success}</Toast.Body>
        </Toast>
        <Toast show={!!error} onClose={() => setError('')} bg="danger" delay={6000} autohide>
          <Toast.Header>
            <strong className="me-auto">Erro</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{error}</Toast.Body>
        </Toast>
      </ToastContainer>

      <div className={styles.header}>
        <h1><i className="fas fa-calendar-alt me-2"></i>Agendamentos (Gerente)</h1>
        <div>
          <Button className={styles.btnNew} onClick={() => navigate('/agendar?manager=true')}>
            <i className="fas fa-plus me-1"></i> Novo Agendamento
          </Button>
        </div>
      </div>

      <Card className={styles.filterCard}>
        <Card.Body>
          <Form onSubmit={handleFilter}>
            <Row className="align-items-end">
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Intervalo</Form.Label>
                  <Form.Select value={intervalo} onChange={(e) => { const v = e.target.value as any; setIntervalo(v); aplicarIntervalo(v); }}>
                    <option value="today">Hoje</option>
                    <option value="week">Esta Semana</option>
                    <option value="month">Este Mês</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Data Início</Form.Label>
                  <Form.Control type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Data Fim</Form.Label>
                  <Form.Control type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Cliente</Form.Label>
                  <Form.Select value={clienteId || ''} onChange={(e) => setClienteId(e.target.value ? Number(e.target.value) : undefined)}>
                    <option value="">Todos</option>
                    {clientes.map(c => (
                      <option key={c.id} value={c.id}>{c.nome} - {c.email}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={1} className="text-end">
                <Button variant="primary" onClick={handleFilter} className="mt-2">
                  <i className="fas fa-search me-1"></i> Filtrar
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      

      <Card className={styles.tableCard}>
        <Card.Body>
          {loading && <div className="text-center p-4"><i className="fas fa-spinner fa-spin fa-2x"></i></div>}

          {!loading && (!agendamentos || agendamentos.length === 0) && (
            <div className="text-center p-5 text-muted">
              <i className="fas fa-calendar-day fa-3x mb-3"></i>
              <p>Nenhum agendamento encontrado para este período</p>
            </div>
          )}

          {!loading && agendamentos && agendamentos.length > 0 && (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th onClick={() => { if(sortBy === 'id'){ setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); } else { setSortBy('id'); setSortDir('asc'); } }} style={{cursor: 'pointer'}}>
                      ID {getSortIcon('id')}
                    </th>
                    <th onClick={() => { if(sortBy === 'data'){ setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); } else { setSortBy('data'); setSortDir('asc'); } }} style={{cursor: 'pointer'}}>
                      Horário {getSortIcon('data')}
                    </th>
                    <th onClick={() => { if(sortBy === 'cliente'){ setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); } else { setSortBy('cliente'); setSortDir('asc'); } }} style={{cursor: 'pointer'}}>
                      Cliente {getSortIcon('cliente')}
                    </th>
                    <th>Veículo</th>
                    <th>Serviço</th>
                    <th>Status</th>
                    <th>Opções</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const rows = [...agendamentos];
                    if(sortBy === 'id'){
                      rows.sort((x,y) => (x.id - y.id) * (sortDir === 'asc' ? 1 : -1));
                    } else if(sortBy === 'data'){
                      rows.sort((x,y) => {
                        const dx = x.dataAgendada ? new Date(x.dataAgendada).getTime() : 0;
                        const dy = y.dataAgendada ? new Date(y.dataAgendada).getTime() : 0;
                        return (dx - dy) * (sortDir === 'asc' ? 1 : -1);
                      });
                    } else if(sortBy === 'cliente'){
                      rows.sort((x,y) => {
                        const aName = x.clienteNome || '';
                        const bName = y.clienteNome || '';
                        return aName.localeCompare(bName) * (sortDir === 'asc' ? 1 : -1);
                      });
                    }
                    return rows.map(a => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td>{a.dataAgendada ? new Date(a.dataAgendada).toLocaleString() : '-'}</td>
                      <td>
                        {a.clienteNome ? (
                          <div>
                            <strong>{a.clienteNome}</strong>
                            <div className="text-muted small">{a.clienteEmail}</div>
                          </div>
                        ) : '-'}
                      </td>
                      <td>
                        {a.veiculoPlaca ? (
                          <div>
                            <strong>{a.veiculoPlaca}</strong>
                            <div className="text-muted small">{[a.veiculoMarca, a.veiculoModelo].filter(Boolean).join(' / ')}</div>
                          </div>
                        ) : '-'}
                      </td>
                      <td>{a.tipoServico || '-'}</td>
                      <td>
                        {(() => {
                          const s = (a.status || '').toString().toUpperCase();
                          const cls = s === 'AGENDADO' ? 'status-agendado' : (s === 'FINALIZADO' ? 'status-finalizado' : (s === 'CANCELADO' ? 'status-cancelado' : 'status-outro'));
                          return <span className={`statusBadge ${cls}`}>{s}</span>;
                        })()}
                      </td>
                      <td>
                        <div className={styles.actions}>
                          {a.status === 'AGENDADO' ? (
                            <>
                              <Button variant="outline-danger" size="sm" onClick={() => openCancelConfirm(a.id)}>
                                <i className="fas fa-times me-1"></i>Cancelar
                              </Button>
                              <Button variant="outline-primary" size="sm" onClick={() => handleCriarOS(a)}>
                                <i className="fas fa-file-invoice-dollar me-1"></i> Criar OS
                              </Button>
                            </>
                          ) : (
                            <span className="text-muted small">Sem ações</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ));
                  })() }
                </tbody>
              </Table>
              
              <div className="d-flex justify-content-between align-items-center mt-3">
                <div>Pagina {page + 1} de {totalPages} — Total: {totalElements}</div>
                <div className="d-flex align-items-center">
                  <div className="me-3">Itens por página</div>
                  <Form.Select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); carregarAgendamentos({ page: 0 }); }} style={{width: '90px'}}>
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </Form.Select>
                  <div className="ms-3">
                    <PaginationNumeric totalPages={Math.max(1, totalPages)} currentPage={page} onPageChange={(p) => { setPage(p); carregarAgendamentos({ page: p }); }} windowSize={2} />
                  </div>
                </div>
              </div>
            </div>
          )}
          </Card.Body>
        </Card>
     
        <ConfirmDialog
          show={showConfirmCancel}
          title="Confirmar cancelamento"
          message="Deseja realmente cancelar este agendamento? Esta ação não poderá ser desfeita."
          variant="danger"
          confirmText="Sim, cancelar"
          onConfirm={handleConfirmCancel}
          onCancel={() => { setShowConfirmCancel(false); setToCancelId(null); }}
        />
    </Container>
  );
};

export default AgendamentosManager;

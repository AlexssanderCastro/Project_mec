import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Spinner, Toast, ToastContainer, Modal, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import styles from './MeusAgendamentos.module.css';
import { agendamentoService } from '../../services/agendamentoService';
import type { AgendamentoResponse } from '../../services/agendamentoService';

const MeusAgendamentos: React.FC = () => {
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);
  const [toCancelId, setToCancelId] = useState<number | null>(null);
  
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortDir, setSortDir] = useState<'DESC'|'ASC'>('DESC');
  const [query, setQuery] = useState<string>('');
  const [selected, setSelected] = useState<AgendamentoResponse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    // If navigation passed a success message (after creating an appointment), show it
    const state: any = (location && (location as any).state) || {};
    if (state && state.success) {
      setSuccess(state.success);
      // clear the location state to avoid showing again on reload or back
      try { navigate(location.pathname, { replace: true, state: {} as any }); } catch(e) {}
    }
    carregar();
  }, []);

  const carregar = async () => {
    setLoading(true);
    try {
      const data = await agendamentoService.minhas();
      setAgendamentos(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  };

  const confirmarCancelar = (id: number) => {
    setToCancelId(id);
    setShowConfirm(true);
  };

  const openDetalhes = (a: AgendamentoResponse) => {
    setSelected(a);
    setModalOpen(true);
  };

  const doCancel = async () => {
    if (!toCancelId) return;
    try {
      await agendamentoService.cancelar(toCancelId);
      setSuccess('Agendamento cancelado com sucesso');
      setShowConfirm(false);
      setToCancelId(null);
      carregar();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao cancelar agendamento');
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case 'AGENDADO': return { label: 'Agendado', color: '#fbbf24' };
      case 'FINALIZADO': return { label: 'Finalizado', color: '#16a34a' };
      case 'CANCELADO': return { label: 'Cancelado', color: '#ef4444' };
      default: return { label: status || '—', color: '#6b7280' };
    }
  };

  const filtered = useMemo(() => {
    let arr = agendamentos.slice();
    if (statusFilter) arr = arr.filter(a => String(a.status) === statusFilter);
    if (query) {
      const q = query.toLowerCase();
      arr = arr.filter(a => (a.veiculoPlaca || '').toLowerCase().includes(q) || (a.tipoServico || '').toLowerCase().includes(q) || (a.clienteNome || '').toLowerCase().includes(q));
    }
    arr.sort((a,b) => {
      const da = a.dataAgendada ? new Date(a.dataAgendada).getTime() : 0;
      const db = b.dataAgendada ? new Date(b.dataAgendada).getTime() : 0;
      return sortDir === 'DESC' ? db - da : da - db;
    });
    return arr;
  }, [agendamentos, statusFilter, query, sortDir]);

  return (
    <Container fluid className={styles.page}>
      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
        <Toast show={!!success} onClose={() => setSuccess('')} autohide delay={4000} bg="success">
          <Toast.Header>
            <strong className="me-auto">Sucesso</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{success}</Toast.Body>
        </Toast>
        <Toast show={!!error} onClose={() => setError('')} autohide delay={6000} bg="danger">
          <Toast.Header>
            <strong className="me-auto">Erro</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{error}</Toast.Body>
        </Toast>
      </ToastContainer>

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}><i className="fas fa-calendar-check me-3"></i>Meus Agendamentos</h1>
          <p className={styles.subtitle}>Veja seus agendamentos e acompanhe o status</p>
        </div>
        <div>
          <Link to="/agendar" className={`btn btn-primary ${styles.btnAgendar}`}>
            <i className="fas fa-calendar-plus me-2"></i>
            Agendar Serviço
          </Link>
        </div>
      </div>

      <div className={styles.filtersRow}>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <Form.Select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={{minWidth:160}}>
            <option value="">Status: Todos</option>
            <option value="AGENDADO">Agendado</option>
            <option value="FINALIZADO">Finalizado</option>
            <option value="CANCELADO">Cancelado</option>
          </Form.Select>
          <Form.Select value={sortDir} onChange={e=>setSortDir(e.target.value as any)} style={{minWidth:180}}>
            <option value="DESC">Ordenar: mais recentes</option>
            <option value="ASC">Ordenar: mais antigos</option>
          </Form.Select>
          <Form.Control placeholder="Pesquisar por veículo, serviço ou cliente" value={query} onChange={e=>setQuery(e.target.value)} style={{minWidth:280}} />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" /></div>
      ) : (!filtered || filtered.length === 0) ? (
        <Card className={styles.emptyCard}>
          <Card.Body className="text-center p-5">
            <i className="fas fa-calendar-plus fa-3x text-muted mb-3"></i>
            <h5>Nenhum agendamento encontrado</h5>
            <p className="text-muted">Você ainda não possui agendamentos. Use a página de agendamento para marcar um horário.</p>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {filtered.map(a => {
            const st = getStatusLabel(a.status);
            return (
              <Col lg={12} key={a.id} className="mb-4">
                <Card className={styles.servicoCard}>
                  <div className={styles.statusPill} style={{ backgroundColor: st.color }}>{st.label}</div>
                  <Card.Body>
                    <Row>
                      <Col md={8}>
                        <div className={styles.servicoHeader}>
                          <h4 className={styles.servicoTitulo}><i className="fas fa-calendar-alt me-2"></i>{a.tipoServico || ('Agendamento #' + a.id)}</h4>
                        </div>
                        <div className={styles.servicoInfo}>
                          <div className={styles.infoItem}><i className="fas fa-clock"></i><span><strong>Data:</strong> {a.dataAgendada ? new Date(a.dataAgendada).toLocaleString('pt-BR') : '—'}</span></div>
                          <div className={styles.infoItem}><i className="fas fa-car"></i><span><strong>Veículo:</strong> {a.veiculoPlaca ? `${a.veiculoMarca} ${a.veiculoModelo} (${a.veiculoPlaca})` : '—'}</span></div>
                          <div className={styles.infoItem}><i className="fas fa-user"></i><span><strong>Cliente:</strong> {a.clienteNome || '—'}</span></div>
                        </div>
                      </Col>
                      <Col md={4} className="text-end">
                      </Col>
                    </Row>
                  </Card.Body>
                  <div className={styles.cardActions}>
                    <Button variant="outline-primary" size="sm" className="me-2" onClick={() => openDetalhes(a)}>Detalhes</Button>
                    {String(a.status) === 'AGENDADO' && <Button variant="outline-danger" size="sm" onClick={() => confirmarCancelar(a.id)}>Cancelar</Button>}
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <ConfirmDialog
        show={showConfirm}
        title="Confirmar cancelamento"
        message="Deseja realmente cancelar este agendamento?"
        onConfirm={doCancel}
        onCancel={() => { setShowConfirm(false); setToCancelId(null); }}
        confirmText="Sim, cancelar"
        cancelText="Não"
        variant="danger"
      />

      <Modal show={modalOpen} onHide={() => setModalOpen(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalhes do Agendamento</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selected ? (
            <div>
              <p><strong>Serviço:</strong> {selected.tipoServico}</p>
              <p><strong>Data:</strong> {selected.dataAgendada ? new Date(selected.dataAgendada).toLocaleString('pt-BR') : '—'}</p>
              <p><strong>Veículo:</strong> {selected.veiculoPlaca ? `${selected.veiculoMarca} ${selected.veiculoModelo} (${selected.veiculoPlaca})` : '—'}</p>
              <p><strong>Cliente:</strong> {selected.clienteNome || '—'}</p>
              <p><strong>Status:</strong> <span className={styles.statusPill} style={{ backgroundColor: getStatusLabel(selected.status).color }}>{getStatusLabel(selected.status).label}</span></p>
            </div>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Fechar</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default MeusAgendamentos;

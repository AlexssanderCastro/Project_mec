import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Table, Badge, Toast, ToastContainer } from 'react-bootstrap';
import PaginationNumeric from '../../components/PaginationNumeric/PaginationNumeric';
import styles from './GestaoOrdens.module.css';
import OrdemModal from '../../components/OrdemModal/OrdemModal';
import { ordemService } from '../../services/ordemService';
import { clienteService } from '../../services/clienteService';
import type { OrdemServicoResponse } from '../../services/ordemService';
import type { ClienteResponse } from '../../services/clienteService';
import { useNavigate, useLocation } from 'react-router-dom';
import { getOrderStatusLabel } from '../../utils/orderStatus';

const GestaoOrdens: React.FC = () => {
  const getStatusVariant = (status?: string) => {
    switch ((status || '').toUpperCase()) {
      case 'CRIADA':
        return 'secondary';
      case 'EM_ANALISE':
        return 'warning';
      case 'AGUARDANDO_CONFIRMACAO':
        return 'info';
      case 'EM_ANDAMENTO':
        return 'primary';
      case 'EM_FINALIZACAO':
        return 'info';
      case 'FINALIZADA':
        return 'success';
      case 'CANCELADA':
        return 'danger';
      default:
        return 'secondary';
    }
  };
  const [ordens, setOrdens] = useState<OrdemServicoResponse[]>([]);
  const [filteredOrdens, setFilteredOrdens] = useState<OrdemServicoResponse[]>([]);
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<'id'|'cliente'|'createdAt'>('createdAt');
  const [sortDir, setSortDir] = useState<'asc'|'desc'>('desc');
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const statusRef = React.useRef<HTMLDivElement | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [clientSuggestions, setClientSuggestions] = useState<ClienteResponse[]>([]);
  const [clientSuggestionsOpen, setClientSuggestionsOpen] = useState(false);
  const [selectedClientName, setSelectedClientName] = useState('');
  const clientSearchTimer = React.useRef<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const navStateHandledRef = React.useRef(false);

  useEffect(() => {
    const defaultStatuses = ['CRIADA','EM_ANALISE','AGUARDANDO_CONFIRMACAO','EM_ANDAMENTO','EM_FINALIZACAO'];
    setStatusFilter(defaultStatuses);
    carregarOrdens();
    carregarClientes();
  }, []);

  useEffect(() => {
    if (navStateHandledRef.current) return;
    const st = (location as any).state;
    if (st && (st.success || st.error)) {
      if (st.success) setSuccess(st.success);
      if (st.error) setError(st.error);
      navStateHandledRef.current = true;
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  useEffect(() => {
    setPage(1);
    carregarOrdens();
    
  }, [selectedClientId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusMenuOpen(false);
      }
    };

    if (statusMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [statusMenuOpen]);

  const carregarOrdens = async () => {
    setLoading(true);
    try {
      let data: any = [];
      if (selectedClientId) {
        data = await ordemService.listarPorCliente(selectedClientId);
      } else {
        data = await ordemService.listar();
      }
      const list = Array.isArray(data) ? data : (data.content ? data.content : []);
      setOrdens(list);
      setPage(1);
    } catch (err: any) {
      console.error('Erro ao carregar ordens', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let list = [...ordens];
    if (statusFilter && statusFilter.length > 0) {
      list = list.filter(o => statusFilter.includes((o.status ?? '').toString()));
    }
    
    if (search && search.trim().length > 0) {
      const q = search.trim().toLowerCase();
      list = list.filter(o => {
        const numero = (o as any).numeroOrdem ? String((o as any).numeroOrdem) : String(o.id);
        const cliente = o.cliente?.nome ?? '';
        const placa = o.veiculo?.placa ?? '';
        return numero.toLowerCase().includes(q) || cliente.toLowerCase().includes(q) || placa.toLowerCase().includes(q);
      });
    }
    
    list.sort((a,b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'id') {
        return (a.id - b.id) * dir;
      }
      if (sortField === 'cliente') {
        const na = (a.cliente?.nome ?? '').toLowerCase();
        const nb = (b.cliente?.nome ?? '').toLowerCase();
        return na < nb ? -1 * dir : na > nb ? 1 * dir : 0;
      }
      
      const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return (da - db) * dir;
    });

    
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    setTotalPages(pages);
    const p = Math.min(Math.max(1, page), pages);
    const start = (p - 1) * pageSize;
    const end = start + pageSize;
    setFilteredOrdens(list.slice(start, end));
  }, [ordens, search, sortField, sortDir, statusFilter, page, pageSize]);

  const carregarClientes = async () => {
    try {
      const data = await clienteService.listarClientes();
      setClientes(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Erro ao carregar clientes', err);
    }
  };

  const handleClientSearchInput = (val: string) => {
    setSelectedClientName(val);
    if (val.trim().length === 0) {
      setClientSuggestions([]);
      setClientSuggestionsOpen(false);
      setSelectedClientId(undefined);
      return;
    }
    if (clientSearchTimer.current) window.clearTimeout(clientSearchTimer.current as any);
    clientSearchTimer.current = window.setTimeout(async () => {
      try {
        const res = await clienteService.listarClientes(val);
        setClientSuggestions(Array.isArray(res) ? res : []);
        setClientSuggestionsOpen(true);
      } catch (e) {
        console.error('Erro ao buscar clientes', e);
      }
    }, 300);
  };

  const handleCreateSuccess = (createdId?: number) => {
    setShowModal(false);
    setSuccess('Ordem criada com sucesso');
    if (createdId) navigate(`/dashboard/ordens/${createdId}`);
    else carregarOrdens();
  };

  return (
    <Container fluid className={styles.gestaoOrdensPage}>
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
        <div>
          <h1 className={styles.title}><i className="fas fa-list me-3"></i>Gestão de Ordens</h1>
          <p className={styles.subtitle}>Lista de ordens de serviço</p>
        </div>
        <Button variant="primary" onClick={() => setShowModal(true)} className={styles.btnNovo}>
          <i className="fas fa-plus me-2"></i>Novo Ordem
        </Button>
      </div>

      <Card className={styles.filterCard}>
        <Card.Body>
          <div className="row g-3">
            <div className="col-md-6">
              <label>Pesquisar</label>
              <input type="search" className="form-control" placeholder="Pesquisar por número, cliente ou placa" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>

            <div className="col-md-4 position-relative">
              <label>Filtrar por cliente</label>
              <div className="input-group">
                <input className="form-control" placeholder="Pesquisar cliente..." value={selectedClientName ?? ''} onChange={e => handleClientSearchInput(e.target.value)} onFocus={() => setClientSuggestionsOpen(true)} />
                <button type="button" className="btn btn-outline-secondary" title="Limpar cliente" onClick={() => { setSelectedClientId(undefined); setSelectedClientName(''); setClientSuggestions([]); setClientSuggestionsOpen(false); setPage(1); }}>
                  <i className="fas fa-times" aria-hidden="true"></i>
                </button>
              </div>
              {clientSuggestionsOpen && clientSuggestions.length > 0 && (
                <div className={styles.clientSuggestions} style={{ position: 'absolute', zIndex: 1200, background:'#fff', border:'1px solid #ddd', width:'100%', maxHeight:220, overflow:'auto' }}>
                  {clientSuggestions.map(c => (
                    <div key={c.id} className="p-2 suggestion-item" style={{ cursor:'pointer' }} onClick={() => { setSelectedClientId(c.id); setSelectedClientName(`${c.nome} <${c.email}>`); setClientSuggestionsOpen(false); setPage(1); }}>
                      <div><strong>{c.nome}</strong></div>
                      <div className="small text-muted">{c.email} {c.telefone ? `• ${c.telefone}` : ''}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            

            <div className="col-md-2">
              <label>Por página</label>
              <select className="form-select" value={String(pageSize)} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </div>

            
          </div>
        </Card.Body>
      </Card>

      <Card className={styles.tableCard}>
        <Card.Body>
          {loading && <div className="text-center p-4"><i className="fas fa-spinner fa-spin fa-2x"></i></div>}

          {!loading && (
            <div className="table-responsive" style={{ overflow: statusMenuOpen ? 'visible' : undefined }}>
              <Table hover className={styles.table}>
                <thead>
                  <tr>
                    <th className={sortField === 'id' ? styles.sortActive : ''}>
                      <button className="btn btn-link p-0 d-flex align-items-center gap-2" onClick={() => { if (sortField === 'id') setSortDir(d => d === 'asc' ? 'desc' : 'asc'); setSortField('id'); }}>
                        <span>Número da Ordem</span>
                        <i className={sortField === 'id' ? (sortDir === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down') : 'fas fa-sort'} aria-hidden="true" />
                      </button>
                    </th>
                    <th className={sortField === 'cliente' ? styles.sortActive : ''}>
                      <button className="btn btn-link p-0 d-flex align-items-center gap-2" onClick={() => { if (sortField === 'cliente') setSortDir(d => d === 'asc' ? 'desc' : 'asc'); setSortField('cliente'); }}>
                        <span>Cliente</span>
                        <i className={sortField === 'cliente' ? (sortDir === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down') : 'fas fa-sort'} aria-hidden="true" />
                      </button>
                    </th>
                    <th>Veículo</th>
                    <th style={{ position: 'relative' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} ref={statusRef} className={styles.statusWrapper}>
                        <span>Status</span>
                        <button className={styles.filterIconButton} onClick={() => setStatusMenuOpen(s => !s)} aria-expanded={statusMenuOpen} title="Filtrar status">
                          <i className="fas fa-filter" aria-hidden="true"></i>
                        </button>
                        {statusMenuOpen && (
                          <div className={styles.statusMenu} role="dialog" aria-label="Menu de filtros de status" style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, background: '#fff', border: '1px solid #ddd', padding: 8, zIndex: 999 }}>
                            {['CRIADA','EM_ANALISE','AGUARDANDO_CONFIRMACAO','EM_ANDAMENTO','EM_FINALIZACAO','FINALIZADA','CANCELADA'].map(s => (
                              <div key={s} className="form-check">
                                <input className="form-check-input" type="checkbox" id={`status_${s}`} checked={statusFilter.includes(s)} onChange={(e) => {
                                  const checked = e.target.checked;
                                  setStatusFilter(prev => checked ? Array.from(new Set([...prev, s])) : prev.filter(x => x !== s));
                                  setPage(1);
                                }} />
                                <label className="form-check-label" htmlFor={`status_${s}`}>{getOrderStatusLabel(s)}</label>
                              </div>
                          ))}
                          <div className="mt-2 d-flex gap-2">
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setStatusFilter(['CRIADA','EM_ANALISE','AGUARDANDO_CONFIRMACAO','EM_ANDAMENTO','EM_FINALIZACAO'])}>Ativos</button>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setStatusFilter([])}>Limpar</button>
                          </div>
                        </div>
                      )}
                      </div>
                    </th>
                    <th className={sortField === 'createdAt' ? styles.sortActive : ''}>
                      <button className="btn btn-link p-0 d-flex align-items-center gap-2" onClick={() => { if (sortField === 'createdAt') setSortDir(d => d === 'asc' ? 'desc' : 'asc'); setSortField('createdAt'); }}>
                        <span>Data de Criação</span>
                        <i className={sortField === 'createdAt' ? (sortDir === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down') : 'fas fa-sort'} aria-hidden="true" />
                      </button>
                    </th>
                    <th>Opções</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrdens.length > 0 ? (
                    filteredOrdens.map(o => (
                      <tr key={o.id}>
                        <td>{String(((o as any).numeroOrdem ?? o.id)).padStart(9,'0')}</td>
                        <td>{o.cliente?.nome}</td>
                        <td>{o.veiculo ? `${o.veiculo.marca} ${o.veiculo.modelo}` : '-'}</td>
                        <td><Badge bg={getStatusVariant(o.status)}>{getOrderStatusLabel(o.status)}</Badge></td>
                        <td>{o.createdAt ? new Date(o.createdAt).toLocaleString() : '-'}</td>
                        <td>
                          <Button variant="outline-primary" size="sm" onClick={() => navigate(`/dashboard/ordens/${o.id}`)} className="me-2">
                            <i className="fas fa-eye"></i>
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        <i className="fas fa-list me-2"></i> Nenhuma ordem encontrada
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          )}

          
          {!loading && ordens.length > 0 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div>Pagina {page} de {totalPages}</div>
              <PaginationNumeric totalPages={totalPages} currentPage={page - 1} onPageChange={(p) => setPage(p + 1)} windowSize={2} />
            </div>
          )}
        </Card.Body>
      </Card>

      <OrdemModal show={showModal} onHide={() => setShowModal(false)} clientes={clientes} onCreated={handleCreateSuccess} />
    </Container>
  );
};

export default GestaoOrdens;

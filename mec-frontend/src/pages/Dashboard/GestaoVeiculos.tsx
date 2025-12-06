import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Table, 
  Button, 
  Form, 
  InputGroup,
  Badge,
  Modal,
  
  Toast,
  ToastContainer
} from 'react-bootstrap';
import { veiculoService } from '../../services/veiculoService';
import { clienteService } from '../../services/clienteService';
import type { Veiculo, VeiculoRequest } from '../../services/veiculoService';
import type { ClienteResponse } from '../../services/clienteService';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import styles from './GestaoVeiculos.module.css';
import PaginationNumeric from '../../components/PaginationNumeric/PaginationNumeric';

const GestaoVeiculos: React.FC = () => {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('DESC');
  
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [veiculoSelecionado, setVeiculoSelecionado] = useState<Veiculo | null>(null);
  
  const [formData, setFormData] = useState<VeiculoRequest>({
    clienteId: undefined,
    placa: '',
    marca: '',
    modelo: '',
    ano: new Date().getFullYear(),
    cor: '',
    anoModelo: '',
    observacoes: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [veiculoToDelete, setVeiculoToDelete] = useState<number | null>(null);

  useEffect(() => {
    carregarVeiculos();
    carregarClientes();
  }, [page, pageSize, sortBy, sortDir, search]);

  const carregarVeiculos = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await veiculoService.listarTodosVeiculos(page, pageSize, sortBy, sortDir, search);
      setVeiculos(response.content);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar veículos');
    } finally {
      setLoading(false);
    }
  };

  const carregarClientes = async () => {
    try {
      const data = await clienteService.listarClientes();
      setClientes(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Erro ao carregar clientes:', err);
      setClientes([]);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    carregarVeiculos();
  };
  

  const abrirModalCadastro = () => {
    setModalMode('create');
    setFormData({
      clienteId: undefined,
      placa: '',
      marca: '',
      modelo: '',
      ano: new Date().getFullYear(),
      cor: '',
      anoModelo: '',
      observacoes: '',
    });
    setFormErrors({});
    setTouched({});
    setShowModal(true);
  };

  const abrirModalEdicao = (veiculo: Veiculo) => {
    setModalMode('edit');
    setVeiculoSelecionado(veiculo);
    setFormData({
      clienteId: veiculo.cliente.id,
      placa: veiculo.placa,
      marca: veiculo.marca,
      modelo: veiculo.modelo,
      ano: veiculo.ano,
      cor: veiculo.cor || '',
      anoModelo: veiculo.anoModelo || '',
      observacoes: veiculo.observacoes || '',
    });
    setFormErrors({});
    setTouched({});
    setShowModal(true);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.clienteId) {
      errors.clienteId = 'Cliente é obrigatório';
    }

    if (!formData.placa.trim()) {
      errors.placa = 'Placa é obrigatória';
    } else if (!/^[A-Z]{3}-?\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$/.test(formData.placa.toUpperCase().replace(/\s/g, ''))) {
      errors.placa = 'Placa inválida (formato: ABC-1234 ou ABC1D23)';
    }

    if (!formData.marca.trim()) {
      errors.marca = 'Marca é obrigatória';
    }

    if (!formData.modelo.trim()) {
      errors.modelo = 'Modelo é obrigatório';
    }

    if (!formData.ano || formData.ano < 1900 || formData.ano > new Date().getFullYear() + 1) {
      errors.ano = 'Ano inválido';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBlur = (field: string) => {
    setTouched({ ...touched, [field]: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setTouched({
      clienteId: true,
      placa: true,
      marca: true,
      modelo: true,
      ano: true,
    });

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setFormErrors({});

    try {
      if (modalMode === 'create') {
        const payload = { ...formData, placa: String(formData.placa || '').toUpperCase().replace(/\s/g, '') };
        await veiculoService.cadastrarVeiculo(payload);
        setSuccess('Veículo cadastrado com sucesso!');
      } else if (veiculoSelecionado) {
        const payload = { ...formData, placa: String(formData.placa || '').toUpperCase().replace(/\s/g, '') };
        await veiculoService.atualizarVeiculo(veiculoSelecionado.id, payload);
        setSuccess('Veículo atualizado com sucesso!');
      }
      
      setShowModal(false);
      carregarVeiculos();
    } catch (err: any) {
      let errorMessage = 'Erro ao salvar veículo';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data.error) {
          errorMessage = err.response.data.error;
        }
      }
      
      if (errorMessage.toLowerCase().includes('placa')) {
        setFormErrors({ placa: errorMessage });
        setTouched({ ...touched, placa: true });
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExcluir = async (id: number) => {
    setVeiculoToDelete(id);
    setShowConfirmDialog(true);
  };

  const confirmDelete = async () => {
    if (veiculoToDelete === null) return;

    setShowConfirmDialog(false);
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await veiculoService.excluirVeiculo(veiculoToDelete);
      setSuccess('Veículo excluído com sucesso!');
      carregarVeiculos();
    } catch (err: any) {
      const sanitizeBackendString = (s: string) => {
        if (!s) return s;
        const quoteMatch = s.match(/"([^"]+)"/);
        if (quoteMatch && quoteMatch[1]) return quoteMatch[1].trim();
        const afterStatus = s.replace(/^\s*\d+\s+\w+\s*/,'').trim();
        return afterStatus || s;
      };

      const getErrorText = (e: any) => {
        try {
          const resp = e?.response?.data;
          if (!resp) return e?.message || 'Erro ao excluir veículo';
          if (typeof resp === 'string') return sanitizeBackendString(resp);
          if (resp.message && String(resp.message).trim().length > 0) return sanitizeBackendString(String(resp.message));
          if (resp.detail && String(resp.detail).trim().length > 0) return sanitizeBackendString(String(resp.detail));
          if (resp.error && String(resp.error).toLowerCase() !== 'conflict') return sanitizeBackendString(String(resp.error));
          const skip = new Set(['status','timestamp','path','error']);
          for (const k of Object.keys(resp)) {
            if (skip.has(k)) continue;
            const v = resp[k];
            if (typeof v === 'string' && v.trim().length > 0) return sanitizeBackendString(v);
          }
          return 'Erro ao excluir veículo';
        } catch {
          return e?.message || 'Erro ao excluir veículo';
        }
      };
      setError(getErrorText(err));
    } finally {
      setLoading(false);
      setVeiculoToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowConfirmDialog(false);
    setVeiculoToDelete(null);
  };

  const getSortIcon = (field: string) => {
    if (sortBy !== field) return <i className="fas fa-sort text-muted"></i>;
    return sortDir === 'ASC' 
      ? <i className="fas fa-sort-up text-primary"></i>
      : <i className="fas fa-sort-down text-primary"></i>;
  };

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <Container fluid className={styles.gestaoVeiculosPage}>
      <ToastContainer position="top-end" className="p-3" style={{ position: 'fixed', zIndex: 9999 }}>
        <Toast show={!!success} onClose={() => setSuccess('')} bg="success" delay={5000} autohide>
          <Toast.Header>
            <i className="fas fa-check-circle me-2"></i>
            <strong className="me-auto">Sucesso</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{success}</Toast.Body>
        </Toast>
      </ToastContainer>

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            <i className="fas fa-car me-3"></i>
            Gestão de Veículos
          </h1>
          <p className={styles.subtitle}>Gerencie todos os veículos cadastrados</p>
        </div>
        <Button variant="primary" onClick={abrirModalCadastro} className={styles.btnNovo}>
          <i className="fas fa-plus me-2"></i>
          Novo Veículo
        </Button>
      </div>

      <Card className={styles.filterCard}>
        <Card.Body>
          <Row className="align-items-end">
            <Col md={6}>
              <Form onSubmit={handleSearch}>
                <Form.Label>Pesquisar</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Placa, marca, modelo ou cliente..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <Button variant="primary" type="submit">
                    <i className="fas fa-search"></i>
                  </Button>
                </InputGroup>
              </Form>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Ordenar por</Form.Label>
                <Form.Select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(0); }}>
                  <option value="id">ID</option>
                  <option value="placa">Placa</option>
                  <option value="marca">Marca</option>
                  <option value="modelo">Modelo</option>
                  <option value="ano">Ano</option>
                  <option value="dataCriacao">Data de Cadastro</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Itens por página</Form.Label>
                <Form.Select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}>
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className={styles.tableCard}>
        <Card.Body>
          <div className={styles.tableInfo}>
            <span>Total: {totalElements} veículos</span>
          </div>
          
          {loading && <div className="text-center p-4"><i className="fas fa-spinner fa-spin fa-2x"></i></div>}
          
          {!loading && (!veiculos || veiculos.length === 0) && (
            <div className="text-center p-5 text-muted">
              <i className="fas fa-car fa-3x mb-3"></i>
              <p>Nenhum veículo encontrado</p>
            </div>
          )}

          {!loading && veiculos && veiculos.length > 0 && (
            <div className="table-responsive">
              <Table hover className={styles.table}>
                <thead>
                  <tr>
                    <th onClick={() => handleSort('id')} className={styles.sortable}>
                      ID {getSortIcon('id')}
                    </th>
                    <th onClick={() => handleSort('placa')} className={styles.sortable}>
                      Placa {getSortIcon('placa')}
                    </th>
                    <th onClick={() => handleSort('marca')} className={styles.sortable}>
                      Marca {getSortIcon('marca')}
                    </th>
                    <th onClick={() => handleSort('modelo')} className={styles.sortable}>
                      Modelo {getSortIcon('modelo')}
                    </th>
                    <th onClick={() => handleSort('ano')} className={styles.sortable}>
                      Ano {getSortIcon('ano')}
                    </th>
                    <th>Cor</th>
                    <th>Cliente</th>
                    <th>Opções</th>
                  </tr>
                </thead>
                <tbody>
                  {veiculos.map(veiculo => (
                    <tr key={veiculo.id}>
                      <td>{veiculo.id}</td>
                      <td>
                        <Badge bg="secondary">{veiculo.placa}</Badge>
                      </td>
                      <td>{veiculo.marca}</td>
                      <td>{veiculo.modelo}</td>
                      <td>{veiculo.ano}</td>
                      <td>{veiculo.cor || <span className="text-muted">-</span>}</td>
                      <td>
                        <div className={styles.clienteInfo}>
                          <strong>{veiculo.cliente.nome}</strong>
                          <small className="text-muted d-block">{veiculo.cliente.email}</small>
                        </div>
                      </td>
                      <td>
                        <div className={styles.actionButtons}>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => abrirModalEdicao(veiculo)}
                          >
                            <i className="fas fa-edit"></i>
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleExcluir(veiculo.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-4">
              <div>Pagina {page + 1} de {totalPages}</div>
              <PaginationNumeric totalPages={totalPages} currentPage={page} onPageChange={(p) => setPage(p)} windowSize={2} />
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className={`fas ${modalMode === 'create' ? 'fa-plus' : 'fa-edit'} me-2`}></i>
            {modalMode === 'create' ? 'Novo Veículo' : 'Editar Veículo'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Cliente *</Form.Label>
              <Form.Select
                value={formData.clienteId || ''}
                onChange={(e) => setFormData({ ...formData, clienteId: Number(e.target.value) })}
                onBlur={() => handleBlur('clienteId')}
                className={touched.clienteId && formErrors.clienteId ? styles.inputError : ''}
              >
                <option value="">Selecione um cliente</option>
                {clientes && Array.isArray(clientes) && clientes.map(cliente => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nome} - {cliente.email}
                  </option>
                ))}
              </Form.Select>
              {touched.clienteId && formErrors.clienteId && (
                <div className={styles.errorMessage}>
                  <i className="fas fa-exclamation-circle me-1"></i>
                  {formErrors.clienteId}
                </div>
              )}
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Placa (formato: ABC-1234) *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.placa}
                    onChange={(e) => {
                      const val = String(e.target.value || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
                      setFormData({ ...formData, placa: val.slice(0,8) });
                    }}
                    onBlur={() => handleBlur('placa')}
                    className={touched.placa && formErrors.placa ? styles.inputError : ''}
                    placeholder="ABC-1234 ou ABC1D23"
                    maxLength={8}
                  />
                  {touched.placa && formErrors.placa && (
                    <div className={styles.errorMessage}>
                      <i className="fas fa-exclamation-circle me-1"></i>
                      {formErrors.placa}
                    </div>
                  )}
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Ano *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.ano}
                    onChange={(e) => setFormData({ ...formData, ano: Number(e.target.value) })}
                    onBlur={() => handleBlur('ano')}
                    className={touched.ano && formErrors.ano ? styles.inputError : ''}
                    placeholder="Ex: 2024"
                    min={1900}
                    max={new Date().getFullYear() + 1}
                  />
                  {touched.ano && formErrors.ano && (
                    <div className={styles.errorMessage}>
                      <i className="fas fa-exclamation-circle me-1"></i>
                      {formErrors.ano}
                    </div>
                  )}
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Marca *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.marca}
                    onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
                    onBlur={() => handleBlur('marca')}
                    className={touched.marca && formErrors.marca ? styles.inputError : ''}
                    placeholder="Ex: Honda, Toyota, Fiat"
                  />
                  {touched.marca && formErrors.marca && (
                    <div className={styles.errorMessage}>
                      <i className="fas fa-exclamation-circle me-1"></i>
                      {formErrors.marca}
                    </div>
                  )}
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Modelo *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.modelo}
                    onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                    onBlur={() => handleBlur('modelo')}
                    className={touched.modelo && formErrors.modelo ? styles.inputError : ''}
                    placeholder="Ex: Civic, Corolla, Uno"
                  />
                  {touched.modelo && formErrors.modelo && (
                    <div className={styles.errorMessage}>
                      <i className="fas fa-exclamation-circle me-1"></i>
                      {formErrors.modelo}
                    </div>
                  )}
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Cor</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.cor}
                    onChange={(e) => setFormData({ ...formData, cor: e.target.value })}
                    placeholder="Ex: Preto, Branco, Prata"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Ano Modelo</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.anoModelo}
                    onChange={(e) => setFormData({ ...formData, anoModelo: e.target.value })}
                    placeholder="Ex: 2024"
                    maxLength={4}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Observações</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                placeholder="Informações adicionais sobre o veículo..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin me-2"></i>
                  Salvando...
                </>
              ) : (
                <>
                  <i className="fas fa-save me-2"></i>
                  Salvar
                </>
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmDialog
        show={showConfirmDialog}
        title="Confirmar Exclusão"
        message="Tem certeza que deseja excluir este veículo? Esta ação não pode ser desfeita."
        variant="danger"
        confirmText="Excluir"
        cancelText="Cancelar"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
        <Toast show={!!success} onClose={() => setSuccess('')} delay={3000} autohide bg="success">
          <Toast.Header>
            <strong className="me-auto">Sucesso</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{success}</Toast.Body>
        </Toast>
        <Toast show={!!error} onClose={() => setError('')} delay={5000} autohide bg="danger">
          <Toast.Header>
            <strong className="me-auto">Erro</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{error}</Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
};

export default GestaoVeiculos;

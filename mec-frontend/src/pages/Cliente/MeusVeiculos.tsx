import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Badge, Toast, ToastContainer } from 'react-bootstrap';
import { veiculoService } from '../../services/veiculoService';
import type { Veiculo, VeiculoRequest } from '../../services/veiculoService';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import styles from './MeusVeiculos.module.css';

const MeusVeiculos: React.FC = () => {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [veiculoSelecionado, setVeiculoSelecionado] = useState<Veiculo | null>(null);
  
  const [formData, setFormData] = useState<VeiculoRequest>({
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
  }, []);

  const carregarVeiculos = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await veiculoService.listarMeusVeiculos();
      setVeiculos(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar veículos');
    } finally {
      setLoading(false);
    }
  };

  const abrirModalCadastro = () => {
    setModalMode('create');
    setFormData({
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
      setError(err.response?.data?.message || 'Erro ao excluir veículo');
    } finally {
      setLoading(false);
      setVeiculoToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowConfirmDialog(false);
    setVeiculoToDelete(null);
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
    <Container fluid className={styles.meusVeiculosPage}>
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
            Meus Veículos
          </h1>
          <p className={styles.subtitle}>Gerencie seus veículos cadastrados</p>
        </div>
        <Button variant="primary" onClick={abrirModalCadastro} className={styles.btnNovo}>
          <i className="fas fa-plus me-2"></i>
          Novo Veículo
        </Button>
      </div>

      {loading && <div className="text-center p-4"><i className="fas fa-spinner fa-spin fa-2x"></i></div>}

      {!loading && (!veiculos || veiculos.length === 0) && (
        <Card className={styles.emptyCard}>
          <Card.Body className="text-center p-5">
            <i className="fas fa-car fa-3x text-muted mb-3"></i>
            <h5>Nenhum veículo cadastrado</h5>
            <p className="text-muted">Clique em "Novo Veículo" para adicionar seu primeiro veículo</p>
          </Card.Body>
        </Card>
      )}

      {!loading && veiculos && Array.isArray(veiculos) && veiculos.length > 0 && (
        <Row>
          {veiculos.map(veiculo => (
            <Col key={veiculo.id} md={6} lg={4} className="mb-4">
              <Card className={styles.veiculoCard}>
                <Card.Body>
                  <div className={styles.veiculoHeader}>
                    <h5 className={styles.veiculoTitulo}>
                      {veiculo.marca} {veiculo.modelo}
                    </h5>
                    <Badge bg="secondary" className={styles.placaBadge}>
                      {veiculo.placa}
                    </Badge>
                  </div>
                  
                  <div className={styles.veiculoInfo}>
                    <div className={styles.infoItem}>
                      <i className="fas fa-calendar me-2 text-muted"></i>
                      <span><strong>Ano:</strong> {veiculo.ano}</span>
                    </div>
                    
                    {veiculo.anoModelo && (
                      <div className={styles.infoItem}>
                        <i className="fas fa-calendar-alt me-2 text-muted"></i>
                        <span><strong>Modelo:</strong> {veiculo.anoModelo}</span>
                      </div>
                    )}
                    
                    {veiculo.cor && (
                      <div className={styles.infoItem}>
                        <i className="fas fa-palette me-2 text-muted"></i>
                        <span><strong>Cor:</strong> {veiculo.cor}</span>
                      </div>
                    )}
                    
                    {veiculo.observacoes && (
                      <div className={styles.infoItem}>
                        <i className="fas fa-sticky-note me-2 text-muted"></i>
                        <span className={styles.observacoes}>{veiculo.observacoes}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className={styles.veiculoActions}>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => abrirModalEdicao(veiculo)}
                    >
                      <i className="fas fa-edit me-1"></i>
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleExcluir(veiculo.id)}
                    >
                      <i className="fas fa-trash me-1"></i>
                      Excluir
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className={`fas ${modalMode === 'create' ? 'fa-plus' : 'fa-edit'} me-2`}></i>
            {modalMode === 'create' ? 'Novo Veículo' : 'Editar Veículo'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Placa *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.placa}
                    onChange={(e) => setFormData({ ...formData, placa: e.target.value.toUpperCase() })}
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
                    onChange={(e) => setFormData({ ...formData, ano: parseInt(e.target.value) })}
                    onBlur={() => handleBlur('ano')}
                    className={touched.ano && formErrors.ano ? styles.inputError : ''}
                    min="1900"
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

export default MeusVeiculos;

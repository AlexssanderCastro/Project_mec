import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Badge, InputGroup, FormControl, Pagination, Modal, Toast, ToastContainer } from 'react-bootstrap';
import { funcionarioService } from '../../services/funcionarioService';
import type { FuncionarioResponse } from '../../services/funcionarioService';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import styles from './CadastroFuncionario.module.css';

const CadastroFuncionario: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    nome: '',
    email: '',
    telefone: '',
    role: 'MECANICO' as 'MECANICO' | 'GERENTE',
    salario: undefined as number | undefined,
  });
  const [funcionarios, setFuncionarios] = useState<FuncionarioResponse[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedUser, setSelectedUser] = useState<FuncionarioResponse | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [userToDeactivate, setUserToDeactivate] = useState<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    loadFuncionarios();
  }, []);

  const loadFuncionarios = async () => {
    try {
      const data = await funcionarioService.listar();
      setFuncionarios(data);
    } catch (err) {
      console.error('Erro ao carregar funcionários:', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'telefone') {
      const masked = applyPhoneMask(value);
      setFormData({ ...formData, [name]: masked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    
    if (touched[name] && fieldErrors[name]) {
      setFieldErrors({ ...fieldErrors, [name]: '' });
    }
  };

  const applyPhoneMask = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    
    if (numbers.length <= 2) {
      return numbers;
    } else if (numbers.length <= 6) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else if (numbers.length <= 10) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
    } else {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
    }
  };

  const handleBlur = (field: string) => {
    setTouched({ ...touched, [field]: true });
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.nome.trim()) {
      errors.nome = 'Nome é obrigatório';
    } else if (formData.nome.trim().length < 3) {
      errors.nome = 'Nome deve ter pelo menos 3 caracteres';
    }
    
    if (!formData.username.trim()) {
      errors.username = 'Usuário é obrigatório';
    } else if (formData.username.trim().length < 3) {
      errors.username = 'Usuário deve ter pelo menos 3 caracteres';
    } else if (!/^[a-zA-Z0-9._-]+$/.test(formData.username)) {
      errors.username = 'Usuário deve conter apenas letras, números, ponto, hífen ou underscore';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Email inválido';
    }
    
    if (!formData.telefone || !formData.telefone.trim()) {
      errors.telefone = 'Telefone é obrigatório';
    } else if (!/^\([0-9]{2}\) [0-9]{4,5}-[0-9]{4}$/.test(formData.telefone)) {
      errors.telefone = 'Telefone deve estar no formato (XX) XXXXX-XXXX';
    }
    
    if (modalMode === 'create' && !formData.password.trim()) {
      errors.password = 'Senha é obrigatória';
    } else if (formData.password && formData.password.length > 0) {
      if (formData.password.length < 8) {
        errors.password = 'Senha deve ter no mínimo 8 caracteres';
      } else if (!/(?=.*[a-z])/.test(formData.password)) {
        errors.password = 'Senha deve conter pelo menos 1 letra minúscula';
      } else if (!/(?=.*[A-Z])/.test(formData.password)) {
        errors.password = 'Senha deve conter pelo menos 1 letra maiúscula';
      } else if (!/(?=.*\d)/.test(formData.password)) {
        errors.password = 'Senha deve conter pelo menos 1 número';
      } else if (!/(?=.*[^A-Za-z0-9])/.test(formData.password)) {
        errors.password = 'Senha deve conter pelo menos 1 caractere especial';
      }
    }
    
    if (formData.salario && formData.salario <= 0) {
      errors.salario = 'Salário deve ser um valor positivo';
    }

    setFieldErrors(errors);
    
    const allTouched: Record<string, boolean> = {};
    Object.keys(formData).forEach(key => {
      allTouched[key] = true;
    });
    setTouched(allTouched);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (modalMode === 'create') {
        await funcionarioService.cadastrar(formData);
        setSuccess('Funcionário cadastrado com sucesso!');
        setShowModal(false);
        setFormData({ username: '', password: '', nome: '', email: '', telefone: '', role: 'MECANICO', salario: undefined });
        setSelectedUser(null);
        loadFuncionarios();
      } else if (modalMode === 'edit' && selectedUser) {
        
        const updateData: any = { ...formData };
        if (!updateData.password || updateData.password.trim() === '') {
          delete updateData.password;
        }
        await funcionarioService.atualizar(selectedUser.id, updateData);
        setSuccess('Funcionário atualizado com sucesso!');
        setShowModal(false);
        setFormData({ username: '', password: '', nome: '', email: '', telefone: '', role: 'MECANICO', salario: undefined });
        setSelectedUser(null);
        loadFuncionarios();
      }
    } catch (err: any) {
      const errorData = err.response?.data;
      
      if (errorData && typeof errorData === 'object' && !errorData.message && !errorData.error) {
        setFieldErrors(errorData);
        setError('Corrija os campos marcados em vermelho');
      }
      else if (errorData?.errors && Array.isArray(errorData.errors)) {
        const errors: Record<string, string> = {};
        errorData.errors.forEach((error: any) => {
          errors[error.field] = error.message;
        });
        setFieldErrors(errors);
        setError('Corrija os campos marcados em vermelho');
      }
      else {
        setError(errorData?.message || errorData?.error || err.message || 'Erro ao processar operação');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setFormData({ username: '', password: '', nome: '', email: '', telefone: '', role: 'MECANICO', salario: undefined });
    setSelectedUser(null);
    setFieldErrors({});
    setTouched({});
    setShowModal(true);
  };

  const handleOpenEdit = (user: FuncionarioResponse) => {
    setModalMode('edit');
    setSelectedUser(user);
    setFormData({
      username: user.username,
      password: '',
      nome: user.nome,
      email: user.email,
      telefone: user.telefone || '',
      role: user.role,
      salario: user.salario
    });
    setFieldErrors({});
    setTouched({});
    setShowModal(true);
  };  const confirmDeactivate = (id: number) => {
    setUserToDeactivate(id);
    setShowConfirm(true);
  };

  const doDeactivate = async () => {
    if (!userToDeactivate) return;
    try {
      await funcionarioService.desativar(userToDeactivate);
      setSuccess('Funcionário desativado com sucesso!');
      loadFuncionarios();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao desativar usuário');
    } finally {
      setShowConfirm(false);
      setUserToDeactivate(null);
    }
  };

  const getRoleBadge = (role: string) => {
    const badges = {
      GERENTE: 'danger',
      MECANICO: 'primary',
      CLIENTE: 'secondary',
    };
    return <Badge bg={badges[role as keyof typeof badges]}>{role}</Badge>;
  };

  return (
    <div className={styles.funcionarioPage}>
      <Container>
        <div className={styles.header}>
          <h1 className={styles.title}>
            <i className="fas fa-users me-3"></i>
            Gerenciar Funcionários
          </h1>
          <p className={styles.subtitle}>Cadastre, edite e desative usuários do sistema</p>
        </div>

        <Row className="mb-3 align-items-center">
          <Col md={6} className="mb-2">
            <InputGroup>
              <FormControl
                placeholder="Pesquisar por nome, usuário ou email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={6} className="text-end">
            <Button variant="primary" onClick={handleOpenCreate}>
              <i className="fas fa-user-plus me-2"></i>Adicionar Funcionário
            </Button>
          </Col>
        </Row>

        <Row>
          <Col>
            <Card className={styles.listCard}>
              <Card.Body className="p-4">

                <Table responsive hover className={styles.table}>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Usuário</th>
                      <th>Email</th>
                      <th>Cargo</th>
                      <th>Status</th>
                      <th style={{ width: 160 }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funcionarios && Array.isArray(funcionarios) &&
                      funcionarios
                        .filter(f => {
                          if (!search) return true;
                          const q = search.toLowerCase();
                          return (
                            (f.nome && f.nome.toLowerCase().includes(q)) ||
                            (f.username && f.username.toLowerCase().includes(q)) ||
                            (f.email && f.email.toLowerCase().includes(q))
                          );
                        })
                        .slice(page * pageSize, (page + 1) * pageSize)
                        .map((func) => (
                        <tr key={func.id}>
                          <td>{func.nome}</td>
                          <td>{func.username}</td>
                          <td>{func.email}</td>
                          <td>{getRoleBadge(func.role)}</td>
                          <td>
                            <Badge bg={func.ativo ? 'success' : 'secondary'}>
                              {func.ativo ? 'Ativo' : 'Inativo'}
                            </Badge>
                          </td>
                          <td>
                            <Button variant="outline-primary" size="sm" className="me-2" onClick={() => handleOpenEdit(func)}>
                              <i className="fas fa-edit"></i>
                            </Button>
                            <Button variant="outline-danger" size="sm" onClick={() => confirmDeactivate(func.id)}>
                              <i className="fas fa-ban"></i>
                            </Button>
                          </td>
                        </tr>
                    ))}
                    {(!funcionarios || funcionarios.length === 0) && (
                      <tr>
                        <td colSpan={6} className="text-center text-muted">
                          Nenhum funcionário cadastrado
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>

                <div className="d-flex justify-content-end">
                  <Pagination>
                    {Array.from({ length: Math.max(1, Math.ceil((funcionarios?.filter(f => {
                      if (!search) return true;
                      const q = search.toLowerCase();
                      return (
                        (f.nome && f.nome.toLowerCase().includes(q)) ||
                        (f.username && f.username.toLowerCase().includes(q)) ||
                        (f.email && f.email.toLowerCase().includes(q))
                      );
                    }).length || 0) / pageSize)) }, (_, i) => (
                      <Pagination.Item key={i} active={i === page} onClick={() => setPage(i)}>{i + 1}</Pagination.Item>
                    ))}
                  </Pagination>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
          <Modal.Header closeButton>
            <Modal.Title>
              <i className={`fas ${modalMode === 'create' ? 'fa-plus' : 'fa-edit'} me-2`}></i>
              {modalMode === 'create' ? 'Novo Funcionário' : 'Editar Funcionário'}
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSubmit}>
            <Modal.Body>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Nome Completo *</Form.Label>
                    <Form.Control 
                      type="text" 
                      name="nome" 
                      value={formData.nome} 
                      onChange={handleChange}
                      onBlur={() => handleBlur('nome')}
                      placeholder="Ex: João da Silva"
                      isInvalid={touched.nome && !!fieldErrors.nome}
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.nome}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Usuário *</Form.Label>
                    <Form.Control 
                      type="text" 
                      name="username" 
                      value={formData.username} 
                      onChange={handleChange}
                      onBlur={() => handleBlur('username')}
                      placeholder="Ex: joaosilva"
                      isInvalid={touched.username && !!fieldErrors.username}
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.username}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email *</Form.Label>
                    <Form.Control 
                      type="text" 
                      name="email" 
                      value={formData.email} 
                      onChange={handleChange}
                      onBlur={() => handleBlur('email')}
                      placeholder="exemplo@email.com"
                      isInvalid={touched.email && !!fieldErrors.email}
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.email}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Telefone *</Form.Label>
                    <Form.Control 
                      type="tel" 
                      name="telefone" 
                      value={formData.telefone} 
                      onChange={handleChange}
                      onBlur={() => handleBlur('telefone')}
                      placeholder="(11) 99999-9999"
                      maxLength={15}
                      isInvalid={touched.telefone && !!fieldErrors.telefone}
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.telefone}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Senha {modalMode === 'create' ? '*' : '(deixe vazio para manter)'}</Form.Label>
                    <InputGroup>
                      <Form.Control 
                        type={showPassword ? 'text' : 'password'}
                        name="password" 
                        value={formData.password} 
                        onChange={handleChange}
                        onBlur={() => handleBlur('password')}
                        placeholder="Mínimo 8 caracteres"
                        isInvalid={touched.password && !!fieldErrors.password}
                      />
                      <Button 
                        variant="outline-secondary" 
                        onClick={() => setShowPassword(!showPassword)}
                        type="button"
                      >
                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </Button>
                      <Form.Control.Feedback type="invalid">
                        {fieldErrors.password}
                      </Form.Control.Feedback>
                    </InputGroup>
                    {modalMode === 'create' && (
                      <Form.Text className="text-muted">
                        <small>
                          <i className="fas fa-info-circle me-1"></i>
                          Deve conter: 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial
                        </small>
                      </Form.Text>
                    )}
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Cargo *</Form.Label>
                    <Form.Select 
                      name="role" 
                      value={formData.role} 
                      onChange={handleChange}
                      onBlur={() => handleBlur('role')}
                      className={touched.role && fieldErrors.role ? 'is-invalid' : ''}
                    >
                      <option value="MECANICO">Mecânico</option>
                      <option value="GERENTE">Gerente</option>
                    </Form.Select>
                    {touched.role && fieldErrors.role && (
                      <div className="invalid-feedback d-block">
                        <i className="fas fa-exclamation-circle me-1"></i>
                        {fieldErrors.role}
                      </div>
                    )}
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Salário</Form.Label>
                <InputGroup>
                  <InputGroup.Text>R$</InputGroup.Text>
                  <Form.Control 
                    type="number" 
                    name="salario" 
                    value={formData.salario || ''} 
                    onChange={(e) => setFormData({ ...formData, salario: e.target.value ? Number(e.target.value) : undefined })}
                    onBlur={() => handleBlur('salario')}
                    placeholder="0,00"
                    step="0.01"
                    min="0"
                    className={touched.salario && fieldErrors.salario ? 'is-invalid' : ''}
                  />
                </InputGroup>
                {touched.salario && fieldErrors.salario && (
                  <div className="invalid-feedback d-block">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {fieldErrors.salario}
                  </div>
                )}
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                <i className="fas fa-times me-2"></i>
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
          show={showConfirm}
          title="Confirmar Desativação"
          message="Deseja realmente desativar este usuário?"
          variant="danger"
          confirmText="Desativar"
          cancelText="Cancelar"
          onConfirm={doDeactivate}
          onCancel={() => setShowConfirm(false)}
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
    </div>
  );
};

export default CadastroFuncionario;

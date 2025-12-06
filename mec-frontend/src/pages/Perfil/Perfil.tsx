import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Toast, ToastContainer } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { usuarioService } from '../../services/usuarioService';
import type { UpdatePerfilRequest } from '../../services/usuarioService';
import styles from './Perfil.module.css';

const Perfil: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    username: '',
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [touched, setTouched] = useState<{[key: string]: boolean}>({});
  const [showSenhaAtual, setShowSenhaAtual] = useState(false);
  const [showNovaSenha, setShowNovaSenha] = useState(false);
  const [showConfirmarSenha, setShowConfirmarSenha] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        nome: user.nome || '',
        email: user.email || '',
        telefone: user.telefone || '',
        username: user.username || '',
        senhaAtual: '',
        novaSenha: '',
        confirmarSenha: ''
      });
    }
  }, [user]);

  const validateField = (name: string, value: string) => {
    const errors: {[key: string]: string} = {};
    
    switch(name) {
      case 'nome':
        if (!value.trim()) errors.nome = 'O nome é obrigatório';
        else if (value.trim().length < 3) errors.nome = 'O nome deve ter pelo menos 3 caracteres';
        break;
      case 'email':
        if (!value.trim()) errors.email = 'O email é obrigatório';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors.email = 'Email inválido';
        break;
      case 'senhaAtual':
        if (!value) errors.senhaAtual = 'A senha atual é obrigatória';
        break;
      case 'novaSenha':
        if (!value) errors.novaSenha = 'A nova senha é obrigatória';
        else if (value.length < 8) errors.novaSenha = 'A senha deve ter pelo menos 8 caracteres';
        else if (!/(?=.*[a-z])/.test(value)) errors.novaSenha = 'A senha deve conter pelo menos 1 letra minúscula';
        else if (!/(?=.*[A-Z])/.test(value)) errors.novaSenha = 'A senha deve conter pelo menos 1 letra maiúscula';
        else if (!/(?=.*\d)/.test(value)) errors.novaSenha = 'A senha deve conter pelo menos 1 número';
        else if (!/(?=.*[^A-Za-z0-9])/.test(value)) errors.novaSenha = 'A senha deve conter pelo menos 1 caractere especial';
        break;
      case 'confirmarSenha':
        if (!value) errors.confirmarSenha = 'Confirme a nova senha';
        else if (value !== formData.novaSenha) errors.confirmarSenha = 'As senhas não coincidem';
        break;
    }
    
    return errors;
  };

  const handleBlur = (name: string) => {
    setTouched({ ...touched, [name]: true });
    const errors = validateField(name, formData[name as keyof typeof formData]);
    setFieldErrors({ ...fieldErrors, ...errors });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    let newValue = value;
    if (name === 'telefone') {
      newValue = applyPhoneMask(value);
    }
    
    setFormData({ ...formData, [name]: newValue });
    
    if (touched[name]) {
      const errors = validateField(name, newValue);
      if (errors[name]) {
        setFieldErrors({ ...fieldErrors, [name]: errors[name] });
      } else {
        const copy = { ...fieldErrors };
        delete copy[name as string];
        setFieldErrors(copy);
      }
    }
    
    if (name === 'novaSenha' && touched.confirmarSenha) {
      const confirmErrors = validateField('confirmarSenha', formData.confirmarSenha);
      if (confirmErrors.confirmarSenha) {
        setFieldErrors({ ...fieldErrors, confirmarSenha: confirmErrors.confirmarSenha });
      } else {
        const copy = { ...fieldErrors };
        delete copy.confirmarSenha;
        setFieldErrors(copy);
      }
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

  const handleSubmitDados = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const nomeErrors = validateField('nome', formData.nome);
    const emailErrors = validateField('email', formData.email);
    const allErrors = { ...nomeErrors, ...emailErrors };
    
    setFieldErrors(allErrors);
    setTouched({ ...touched, nome: true, email: true });
    
    if (Object.keys(allErrors).length > 0) {
      setError('Por favor, corrija os erros no formulário');
      return;
    }
    
    setLoading(true);

    try {
      const updateData: UpdatePerfilRequest = {
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone
      };
      
      const updatedUser = await usuarioService.atualizarPerfil(updateData);
      
      updateUser(updatedUser);
      
      setSuccess('Dados atualizados com sucesso!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const senhaAtualErrors = validateField('senhaAtual', formData.senhaAtual);
    const novaSenhaErrors = validateField('novaSenha', formData.novaSenha);
    const confirmarSenhaErrors = validateField('confirmarSenha', formData.confirmarSenha);
    const allErrors = { ...senhaAtualErrors, ...novaSenhaErrors, ...confirmarSenhaErrors };
    
    setFieldErrors(allErrors);
    setTouched({ ...touched, senhaAtual: true, novaSenha: true, confirmarSenha: true });
    
    if (Object.keys(allErrors).length > 0) {
      setError('Por favor, corrija os erros no formulário');
      return;
    }

    setLoading(true);

    try {
      await usuarioService.alterarSenha({
        senhaAtual: formData.senhaAtual,
        novaSenha: formData.novaSenha
      });
      
      setSuccess('Senha alterada com sucesso!');
      setFormData({ ...formData, senhaAtual: '', novaSenha: '', confirmarSenha: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao alterar senha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.perfilPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <i className="fas fa-user-edit me-3"></i>
          Meu Perfil
        </h1>
        <p className={styles.subtitle}>Gerencie suas informações pessoais e senha</p>
      </div>

      <Row>
        <Col lg={4} className="mb-4">
          <Card className={styles.infoCard}>
            <Card.Body className="text-center">
              <div className={styles.avatar}>
                <i className="fas fa-user-circle"></i>
              </div>
              <h3 className={styles.userName}>{user?.nome}</h3>
              <p className={styles.userRole}>
                <i className={`fas ${user?.role === 'GERENTE' ? 'fa-user-tie' : user?.role === 'MECANICO' ? 'fa-tools' : 'fa-user'} me-2`}></i>
                {user?.role}
              </p>
              <div className={styles.userInfo}>
                <div className={styles.infoItem}>
                  <i className="fas fa-envelope"></i>
                  <span>{user?.email}</span>
                </div>
                <div className={styles.infoItem}>
                  <i className="fas fa-phone"></i>
                  <span>{user?.telefone || 'Não informado'}</span>
                </div>
                <div className={styles.infoItem}>
                  <i className="fas fa-user"></i>
                  <span>{user?.username}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className={styles.formCard}>
            <Card.Body>
              <h4 className={styles.cardTitle}>
                <i className="fas fa-id-card me-2"></i>
                Dados Pessoais
              </h4>
              <Form onSubmit={handleSubmitDados}>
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
                        className={`${styles.input} ${fieldErrors.nome && touched.nome ? styles.inputError : ''}`}
                      />
                      {fieldErrors.nome && touched.nome && (
                        <div className={styles.errorMessage}>{fieldErrors.nome}</div>
                      )}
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
                        disabled
                        className={styles.input}
                      />
                      <Form.Text className="text-muted">
                        O usuário não pode ser alterado
                      </Form.Text>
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
                        className={`${styles.input} ${fieldErrors.email && touched.email ? styles.inputError : ''}`}
                      />
                      {fieldErrors.email && touched.email && (
                        <div className={styles.errorMessage}>{fieldErrors.email}</div>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Telefone</Form.Label>
                      <Form.Control
                        type="tel"
                        name="telefone"
                        value={formData.telefone}
                        onChange={handleChange}
                        placeholder="(11) 99999-9999"
                        maxLength={15}
                        className={styles.input}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="text-end">
                  <Button type="submit" className={styles.submitBtn} disabled={loading}>
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>
                        Salvando...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save me-2"></i>
                        Salvar Alterações
                      </>
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>

          <Card className={`${styles.formCard} mt-4`}>
            <Card.Body>
              <h4 className={styles.cardTitle}>
                <i className="fas fa-lock me-2"></i>
                Alterar Senha
              </h4>
              <Form onSubmit={handleSubmitSenha}>
                <Form.Group className="mb-3">
                  <Form.Label>Senha Atual *</Form.Label>
                  <div className="input-group">
                    <Form.Control
                      type={showSenhaAtual ? 'text' : 'password'}
                      name="senhaAtual"
                      value={formData.senhaAtual}
                      onChange={handleChange}
                      onBlur={() => handleBlur('senhaAtual')}
                      className={`${styles.input} ${fieldErrors.senhaAtual && touched.senhaAtual ? styles.inputError : ''}`}
                    />
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => setShowSenhaAtual(!showSenhaAtual)}
                      type="button"
                    >
                      <i className={`fas ${showSenhaAtual ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </Button>
                  </div>
                  {fieldErrors.senhaAtual && touched.senhaAtual && (
                    <div className={styles.errorMessage}>{fieldErrors.senhaAtual}</div>
                  )}
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Nova Senha *</Form.Label>
                      <div className="input-group">
                        <Form.Control
                          type={showNovaSenha ? 'text' : 'password'}
                          name="novaSenha"
                          value={formData.novaSenha}
                          onChange={handleChange}
                          onBlur={() => handleBlur('novaSenha')}
                          className={`${styles.input} ${fieldErrors.novaSenha && touched.novaSenha ? styles.inputError : ''}`}
                        />
                        <Button 
                          variant="outline-secondary" 
                          onClick={() => setShowNovaSenha(!showNovaSenha)}
                          type="button"
                        >
                          <i className={`fas ${showNovaSenha ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </Button>
                      </div>
                      {fieldErrors.novaSenha && touched.novaSenha && (
                        <div className={styles.errorMessage}>{fieldErrors.novaSenha}</div>
                      )}
                      {!fieldErrors.novaSenha && (
                        <Form.Text className="text-muted">
                          <small>Mínimo 8 caracteres: 1 maiúscula, 1 minúscula, 1 número e 1 especial</small>
                        </Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Confirmar Nova Senha *</Form.Label>
                      <div className="input-group">
                        <Form.Control
                          type={showConfirmarSenha ? 'text' : 'password'}
                          name="confirmarSenha"
                          value={formData.confirmarSenha}
                          onChange={handleChange}
                          onBlur={() => handleBlur('confirmarSenha')}
                          className={`${styles.input} ${fieldErrors.confirmarSenha && touched.confirmarSenha ? styles.inputError : ''}`}
                        />
                        <Button 
                          variant="outline-secondary" 
                          onClick={() => setShowConfirmarSenha(!showConfirmarSenha)}
                          type="button"
                        >
                          <i className={`fas ${showConfirmarSenha ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </Button>
                      </div>
                      {fieldErrors.confirmarSenha && touched.confirmarSenha && (
                        <div className={styles.errorMessage}>{fieldErrors.confirmarSenha}</div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                <div className="text-end">
                  <Button type="submit" className={styles.submitBtn} disabled={loading}>
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>
                        Alterando...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-key me-2"></i>
                        Alterar Senha
                      </>
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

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
    </div>
  );
};

export default Perfil;

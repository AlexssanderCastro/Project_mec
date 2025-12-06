import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Toast, ToastContainer, InputGroup } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../../components/layout/Layout';
import styles from './Register.module.css';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    nome: '',
    email: '',
    telefone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [touched, setTouched] = useState<{[key: string]: boolean}>({});
  const { register } = useAuth();
  const navigate = useNavigate();

  const validateField = (name: string, value: string) => {
    const errors: {[key: string]: string} = {};
    
    switch(name) {
      case 'nome':
        if (!value.trim()) errors.nome = 'O nome completo é obrigatório';
        else if (value.trim().length < 3) errors.nome = 'O nome deve ter pelo menos 3 caracteres';
        break;
      case 'username':
        if (!value.trim()) errors.username = 'O usuário é obrigatório';
        else if (value.length < 3) errors.username = 'O usuário deve ter pelo menos 3 caracteres';
        break;
      case 'email':
        if (!value.trim()) errors.email = 'O email é obrigatório';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors.email = 'Email inválido';
        break;
      case 'password':
        if (!value) errors.password = 'A senha é obrigatória';
        else if (value.length < 8) errors.password = 'A senha deve ter pelo menos 8 caracteres';
        else if (!/(?=.*[A-Z])/.test(value)) errors.password = 'A senha deve conter ao menos uma letra maiúscula';
        else if (!/(?=.*[a-z])/.test(value)) errors.password = 'A senha deve conter ao menos uma letra minúscula';
        else if (!/(?=.*\d)/.test(value)) errors.password = 'A senha deve conter ao menos um número';
        else if (!/(?=.*[^A-Za-z0-9])/.test(value)) errors.password = 'A senha deve conter ao menos um caractere especial';
        break;
      case 'confirmPassword':
        if (!value) errors.confirmPassword = 'Confirme a senha';
        else if (value !== formData.password) errors.confirmPassword = 'As senhas não coincidem';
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
    
    if (name === 'password' && touched.confirmPassword) {
      const confirmErrors = validateField('confirmPassword', formData.confirmPassword);
      if (confirmErrors.confirmPassword) {
        setFieldErrors({ ...fieldErrors, confirmPassword: confirmErrors.confirmPassword });
      } else {
        const copy = { ...fieldErrors };
        delete copy.confirmPassword;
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const allErrors: {[key: string]: string} = {};
    Object.keys(formData).forEach(key => {
      const errors = validateField(key, formData[key as keyof typeof formData]);
      Object.assign(allErrors, errors);
    });
    
    setFieldErrors(allErrors);
    setTouched({
      nome: true,
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
      telefone: true
    });
    
    if (Object.keys(allErrors).length > 0) {
      setError('Por favor, corrija os erros no formulário');
      return;
    }

    setLoading(true);

    try {
      await register({
        username: formData.username,
        password: formData.password,
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
      });
      navigate('/login');
    } catch (err: any) {
      const respData = err.response?.data;
      if (respData && typeof respData === 'object') {
        setFieldErrors(respData as {[key: string]: string});
        setError('Por favor, corrija os erros no formulário');
      } else {
        setError(respData?.message || 'Erro ao criar conta. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className={styles.registerPage}>
        <Container>
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <Card className={styles.registerCard}>
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <h2 className={styles.title}>Criar Conta</h2>
                  <p className={styles.subtitle}>Crie sua conta</p>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Nome Completo *</Form.Label>
                        <Form.Control
                          type="text"
                          name="nome"
                          placeholder="Digite seu nome"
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
                          placeholder="Digite um usuário"
                          value={formData.username}
                          onChange={handleChange}
                          onBlur={() => handleBlur('username')}
                          className={`${styles.input} ${fieldErrors.username && touched.username ? styles.inputError : ''}`}
                        />
                        {fieldErrors.username && touched.username && (
                          <div className={styles.errorMessage}>{fieldErrors.username}</div>
                        )}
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
                          placeholder="seu@email.com"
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
                          placeholder="(11) 99999-9999"
                          value={formData.telefone}
                          onChange={handleChange}
                          maxLength={15}
                          className={styles.input}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Senha *</Form.Label>
                          <InputGroup>
                            <Form.Control
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              placeholder="Mínimo 8 caracteres"
                              value={formData.password}
                              onChange={handleChange}
                              onBlur={() => handleBlur('password')}
                              className={`${styles.input} ${fieldErrors.password && touched.password ? styles.inputError : ''}`}
                            />
                            <Button variant="outline-secondary" type="button" onClick={() => setShowPassword(s => !s)} className={styles.iconToggle}>
                              <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
                            </Button>
                          </InputGroup>
                          {fieldErrors.password && touched.password && (
                            <div className={styles.errorMessage}>{fieldErrors.password}</div>
                          )}
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Confirmar Senha *</Form.Label>
                        <InputGroup>
                          <Form.Control
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            placeholder="Digite a senha novamente"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            onBlur={() => handleBlur('confirmPassword')}
                            className={`${styles.input} ${fieldErrors.confirmPassword && touched.confirmPassword ? styles.inputError : ''}`}
                          />
                          <Button variant="outline-secondary" type="button" onClick={() => setShowConfirmPassword(s => !s)} className={styles.iconToggle}>
                            <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
                          </Button>
                        </InputGroup>
                        {fieldErrors.confirmPassword && touched.confirmPassword && (
                          <div className={styles.errorMessage}>{fieldErrors.confirmPassword}</div>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Button 
                    type="submit" 
                    className={styles.registerButton}
                    disabled={loading}
                  >
                    {loading ? 'Criando conta...' : 'Criar Conta'}
                  </Button>
                </Form>

                <div className="text-center mt-4">
                  <p className={styles.loginText}>
                    Já tem uma conta? <Link to="/login" className={styles.loginLink}>Faça login</Link>
                  </p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        </Container>

        <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
          <Toast show={!!error} onClose={() => setError('')} delay={5000} autohide bg="danger">
            <Toast.Header>
              <strong className="me-auto">Erro</strong>
            </Toast.Header>
            <Toast.Body className="text-white">{error}</Toast.Body>
          </Toast>
        </ToastContainer>
      </div>
    </Layout>
  );
};

export default Register;

import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Toast, ToastContainer } from 'react-bootstrap';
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
        else if (value.length < 6) errors.password = 'A senha deve ter pelo menos 6 caracteres';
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
    setFormData({ ...formData, [name]: value });
    
    if (touched[name]) {
      const errors = validateField(name, value);
      if (errors[name]) {
        setFieldErrors({ ...fieldErrors, [name]: errors[name] });
      } else {
        const { [name]: removed, ...rest } = fieldErrors;
        setFieldErrors(rest);
      }
    }
    
    if (name === 'password' && touched.confirmPassword) {
      const confirmErrors = validateField('confirmPassword', formData.confirmPassword);
      if (confirmErrors.confirmPassword) {
        setFieldErrors({ ...fieldErrors, confirmPassword: confirmErrors.confirmPassword });
      } else {
        const { confirmPassword, ...rest } = fieldErrors;
        setFieldErrors(rest);
      }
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
      // After successful registration, redirect to login instead of creating a session
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar conta. Tente novamente.');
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
                          type="email"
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
                          className={styles.input}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Senha *</Form.Label>
                        <Form.Control
                          type="password"
                          name="password"
                          placeholder="Mínimo 6 caracteres"
                          value={formData.password}
                          onChange={handleChange}
                          onBlur={() => handleBlur('password')}
                          className={`${styles.input} ${fieldErrors.password && touched.password ? styles.inputError : ''}`}
                        />
                        {fieldErrors.password && touched.password && (
                          <div className={styles.errorMessage}>{fieldErrors.password}</div>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Confirmar Senha *</Form.Label>
                        <Form.Control
                          type="password"
                          name="confirmPassword"
                          placeholder="Digite a senha novamente"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          onBlur={() => handleBlur('confirmPassword')}
                          className={`${styles.input} ${fieldErrors.confirmPassword && touched.confirmPassword ? styles.inputError : ''}`}
                        />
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

import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Toast, ToastContainer, InputGroup } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../../components/layout/Layout';
import styles from './Login.module.css';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [touched, setTouched] = useState<{[key: string]: boolean}>({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateField = (name: string, value: string) => {
    const errors: {[key: string]: string} = {};
    
    if (name === 'username' && !value.trim()) {
      errors.username = 'O campo usuário é obrigatório';
    } else if (name === 'username' && value.trim().length > 0 && value.trim().length < 3) {
      errors.username = 'O usuário deve ter pelo menos 3 caracteres';
    }
    
    if (name === 'password' && !value.trim()) {
      errors.password = 'O campo senha é obrigatório';
    }
    
    return errors;
  };

  const handleBlur = (name: string) => {
    setTouched({ ...touched, [name]: true });
    const errors = validateField(name, name === 'username' ? username : password);
    setFieldErrors({ ...fieldErrors, ...errors });
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    if (touched.username) {
      const errors = validateField('username', value);
      if (errors.username) {
        setFieldErrors({ ...fieldErrors, username: errors.username });
      } else {
        const { username, ...rest } = fieldErrors;
        setFieldErrors(rest);
      }
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (touched.password) {
      const errors = validateField('password', value);
      if (errors.password) {
        setFieldErrors({ ...fieldErrors, password: errors.password });
      } else {
        const { password, ...rest } = fieldErrors;
        setFieldErrors(rest);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const usernameErrors = validateField('username', username);
    const passwordErrors = validateField('password', password);
    const allErrors = { ...usernameErrors, ...passwordErrors };
    
    setFieldErrors(allErrors);
    setTouched({ username: true, password: true });
    
    if (Object.keys(allErrors).length > 0) {
      return;
    }
    
    setLoading(true);

    try {
      const userData = await login({ username, password });
      if (userData.role === 'CLIENTE') {
        navigate('/');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401) {
        setError('Usuário ou senha incorretos');
      } else {
        const resp = err?.response?.data;
        const message = resp?.message || (typeof resp === 'string' && resp) || err?.response?.statusText || err?.message || 'Erro ao fazer login. Verifique suas credenciais.';
        setError(message);
      }
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className={styles.loginPage}>
        <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card className={styles.loginCard}>
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <h2 className={styles.title}>MasterCar</h2>
                  <p className={styles.subtitle}>Entre na sua conta</p>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Usuário</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Digite seu usuário"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      onBlur={() => handleBlur('username')}
                      className={`${styles.input} ${fieldErrors.username && touched.username ? styles.inputError : ''}`}
                    />
                    {fieldErrors.username && touched.username && (
                      <div className={styles.errorMessage}>{fieldErrors.username}</div>
                    )}
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>Senha</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Digite sua senha"
                        value={password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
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

                  <Button 
                    type="submit" 
                    className={styles.loginButton}
                    disabled={loading}
                  >
                    {loading ? 'Entrando...' : 'Entrar'}
                  </Button>
                </Form>

                <div className="text-center mt-4">
                  <p className={styles.registerText}>
                    Não tem uma conta? <Link to="/register" className={styles.registerLink}>Cadastre-se</Link>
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

export default Login;

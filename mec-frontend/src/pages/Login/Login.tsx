import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../../components/layout/Layout';
import styles from './Login.module.css';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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
      setError(err.response?.data?.message || 'Erro ao fazer login. Verifique suas credenciais.');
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

                {error && <Alert variant="danger">{error}</Alert>}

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
                    <Form.Control
                      type="password"
                      placeholder="Digite sua senha"
                      value={password}
                      onChange={(e) => handlePasswordChange(e.target.value)}
                      onBlur={() => handleBlur('password')}
                      className={`${styles.input} ${fieldErrors.password && touched.password ? styles.inputError : ''}`}
                    />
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

                <div className={styles.testUsers}>
                  <p className="mb-2"><strong>Usuários de teste:</strong></p>
                  <small>Gerente: gerente / gerente123</small><br />
                  <small>Mecânico: mecanico / mecanico123</small><br />
                  <small>Cliente: cliente / cliente123</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        </Container>
      </div>
    </Layout>
  );
};

export default Login;

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Alert, Table, Badge } from 'react-bootstrap';
import { funcionarioService } from '../../services/funcionarioService';
import type { Usuario } from '../../services/funcionarioService';
import styles from './CadastroFuncionario.module.css';

const CadastroFuncionario: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    nome: '',
    email: '',
    telefone: '',
    role: 'MECANICO' as 'MECANICO' | 'GERENTE',
  });
  const [funcionarios, setFuncionarios] = useState<Usuario[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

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
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await funcionarioService.cadastrar(formData);
      setSuccess('Funcionário cadastrado com sucesso!');
      setFormData({
        username: '',
        password: '',
        nome: '',
        email: '',
        telefone: '',
        role: 'MECANICO',
      });
      loadFuncionarios();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao cadastrar funcionário');
    } finally {
      setLoading(false);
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
      <div className={styles.header}>
        <h1 className={styles.title}>
          <i className="fas fa-users me-3"></i>
          Gerenciar Funcionários
        </h1>
        <p className={styles.subtitle}>Cadastre e visualize mecânicos e gerentes</p>
      </div>

      <Row>
        <Col lg={5}>
          <Card className={styles.formCard}>
            <Card.Body className="p-4">
              <h3 className={styles.cardTitle}>
                <i className="fas fa-user-plus me-2"></i>
                Cadastrar Funcionário
              </h3>

              {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
              {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Nome Completo *</Form.Label>
                  <Form.Control
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    required
                    className={styles.input}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Usuário *</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    className={styles.input}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={styles.input}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Telefone</Form.Label>
                  <Form.Control
                    type="tel"
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleChange}
                    className={styles.input}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Senha *</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    className={styles.input}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Cargo *</Form.Label>
                  <Form.Select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={styles.input}
                  >
                    <option value="MECANICO">Mecânico</option>
                    <option value="GERENTE">Gerente</option>
                  </Form.Select>
                </Form.Group>

                <Button type="submit" className={styles.submitButton} disabled={loading}>
                  {loading ? 'Cadastrando...' : 'Cadastrar Funcionário'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Card className={styles.listCard}>
            <Card.Body className="p-4">
              <h3 className={styles.cardTitle}>
                <i className="fas fa-users me-2"></i>
                Funcionários Cadastrados
              </h3>

              <Table responsive hover className={styles.table}>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Usuário</th>
                    <th>Email</th>
                    <th>Cargo</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {funcionarios && Array.isArray(funcionarios) && funcionarios.map((func) => (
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
                    </tr>
                  ))}
                  {(!funcionarios || funcionarios.length === 0) && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted">
                        Nenhum funcionário cadastrado
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CadastroFuncionario;

import React, { useEffect, useState, useRef } from 'react';
import { Container, Card, Form, InputGroup, Table, Badge } from 'react-bootstrap';
import PaginationNumeric from '../../components/PaginationNumeric/PaginationNumeric';
import styles from './GestaoClientes.module.css';
import { clienteService } from '../../services/clienteService';
import type { ClienteResponse } from '../../services/clienteService';

const GestaoClientes: React.FC = () => {
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [filteredClientes, setFilteredClientes] = useState<ClienteResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const searchTimer = useRef<number | null>(null);

  useEffect(() => {
    // initial load
    doSearch('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // compute pagination for current clients
    const list = [...clientes];
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    setTotalPages(pages);
    const p = Math.min(Math.max(1, page), pages);
    const start = (p - 1) * pageSize;
    const end = start + pageSize;
    setFilteredClientes(list.slice(start, end));
  }, [clientes, page, pageSize]);

  const doSearch = async (q: string) => {
    setLoading(true);
    try {
      const res = await clienteService.listarClientes(q);
      setClientes(Array.isArray(res) ? res : []);
      setPage(1);
    } catch (e) {
      console.error('Erro ao carregar clientes', e);
      setClientes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (searchTimer.current) window.clearTimeout(searchTimer.current as any);
    searchTimer.current = window.setTimeout(() => doSearch(val), 300);
  };

  return (
    <Container fluid className={styles.gestaoClientesPage}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}><i className="fas fa-users-cog me-3"></i>Gestão de Clientes</h1>
          <p className={styles.subtitle}>Lista de clientes (somente leitura)</p>
        </div>
      </div>

      <Card className={styles.filterCard}>
        <Card.Body>
          <Form>
            <Form.Label>Pesquisar clientes</Form.Label>
            <InputGroup>
              <Form.Control placeholder="Nome, email, CPF ou telefone" value={search} onChange={e => handleSearchChange(e.target.value)} />
              <button className="btn btn-primary" type="button" onClick={() => doSearch(search)}>
                <i className="fas fa-search"></i>
              </button>
            </InputGroup>
          </Form>
        </Card.Body>
      </Card>

      <Card className={styles.tableCard}>
        <Card.Body>
          {loading && <div className="text-center p-4"><i className="fas fa-spinner fa-spin fa-2x"></i></div>}

          {!loading && (
            <div className="table-responsive">
              <Table hover className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Telefone</th>
                    <th>CPF</th>
                    <th>Ativo</th>
                    <th>Data Cadastro</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClientes.length > 0 ? (
                    filteredClientes.map(c => (
                      <tr key={c.id}>
                        <td>{c.id}</td>
                        <td>{c.nome}</td>
                        <td>{c.email}</td>
                        <td>{c.telefone ?? '-'}</td>
                        <td>{c.cpf ?? '-'}</td>
                        <td><Badge bg={c.ativo ? 'success' : 'secondary'}>{c.ativo ? 'Ativo' : 'Inativo'}</Badge></td>
                        <td>{c.dataCadastro ? new Date(c.dataCadastro).toLocaleString() : '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-4">Nenhum cliente encontrado</td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div>Pagina {page} de {totalPages}</div>
              <PaginationNumeric totalPages={totalPages} currentPage={page - 1} onPageChange={(p) => setPage(p + 1)} windowSize={2} />
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default GestaoClientes;

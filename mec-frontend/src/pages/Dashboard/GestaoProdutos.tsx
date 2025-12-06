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
  Alert,
  
  Dropdown,
  ButtonGroup,
  Toast,
  ToastContainer
} from 'react-bootstrap';
import { produtoService } from '../../services/produtoService';
import type { Produto, ProdutoRequest } from '../../services/produtoService';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import styles from './GestaoProdutos.module.css';
import PaginationNumeric from '../../components/PaginationNumeric/PaginationNumeric';

const GestaoProdutos: React.FC = () => {
  const [produtos, setProdutos] = useState<Produto[]>([]);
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
  const [showReabastecerModal, setShowReabastecerModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);
  
  const [formData, setFormData] = useState<ProdutoRequest>({
    codigo: '',
    nome: '',
    descricao: '',
    precoAtual: 0,
    estoqueAtual: 0,
  });
  
  const [quantidadeReabastecer, setQuantidadeReabastecer] = useState(0);
  const [reabastecerError, setReabastecerError] = useState('');
  
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [produtoToDelete, setProdutoToDelete] = useState<number | null>(null);
  
  const [codigoSugestao, setCodigoSugestao] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    carregarProdutos();
  }, [page, pageSize, sortBy, sortDir, search]);

  const carregarProdutos = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await produtoService.listarProdutos(page, pageSize, sortBy, sortDir, search);
      setProdutos(response.content);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    carregarProdutos();
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortDir(sortDir === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortDir('ASC');
    }
    setPage(0);
  };

  const abrirModalCadastro = () => {
    setModalMode('create');
    setFormData({
      codigo: '',
      nome: '',
      descricao: '',
      precoAtual: 0,
      estoqueAtual: 0,
    });
    setShowModal(true);
  };

  const abrirModalEdicao = (produto: Produto) => {
    setModalMode('edit');
    setProdutoSelecionado(produto);
    setFormData({
      codigo: produto.codigo || '',
      nome: produto.nome,
      descricao: produto.descricao || '',
      precoAtual: produto.precoAtual,
      estoqueAtual: produto.estoqueAtual,
    });
    setShowModal(true);
  };

  const abrirModalReabastecer = (produto: Produto) => {
    setProdutoSelecionado(produto);
    setQuantidadeReabastecer(0);
    setReabastecerError('');
    setShowReabastecerModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setValidationErrors({});
    setCodigoSugestao('');

    const errors: Record<string, string> = {};
    
    if (!formData.nome || formData.nome.trim().length < 3) {
      errors.nome = 'Nome é obrigatório (mínimo 3 caracteres)';
    }
    
    if (!formData.codigo || formData.codigo.trim().length === 0) {
      errors.codigo = 'Código é obrigatório';
    }
    
    if (!formData.precoAtual || formData.precoAtual <= 0) {
      errors.precoAtual = 'Preço deve ser maior que zero';
    }
    
    if (modalMode === 'create' && (formData.estoqueAtual === null || formData.estoqueAtual === undefined || formData.estoqueAtual < 0)) {
      errors.estoqueAtual = 'Estoque não pode ser negativo';
    }
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('Preencha os campos obrigatórios corretamente');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        codigo: String(formData.codigo || '').trim().toUpperCase()
      };
      
      if (modalMode === 'create') {
        await produtoService.cadastrarProduto(payload);
        setSuccess('Produto cadastrado com sucesso!');
      } else if (produtoSelecionado) {
        await produtoService.atualizarProduto(produtoSelecionado.id, payload);
        setSuccess('Produto atualizado com sucesso!');
      }
      
      setShowModal(false);
      carregarProdutos();
    } catch (err: any) {
      const errorData = err.response?.data;
      
      if (errorData && typeof errorData === 'object' && !errorData.message) {
        setValidationErrors(errorData);
        setError('Preencha os campos obrigatórios corretamente');
      } 
      else if (errorData?.message && errorData.message.includes('Sugestão:')) {
        const parts = errorData.message.split('Sugestão:');
        setError(parts[0].trim());
        setCodigoSugestao(parts[1].trim());
      }
      else {
        setError(errorData?.message || errorData?.error || err.message || 'Erro ao salvar produto');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReabastecer = async () => {
    setReabastecerError('');
    
    if (!produtoSelecionado) {
      return;
    }
    
    if (!quantidadeReabastecer || quantidadeReabastecer <= 0) {
      setReabastecerError('Informe uma quantidade válida (maior que zero)');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await produtoService.reabastecerEstoque(produtoSelecionado.id, quantidadeReabastecer);
      setSuccess(`Estoque reabastecido com ${quantidadeReabastecer} unidades!`);
      setShowReabastecerModal(false);
      carregarProdutos();
    } catch (err: any) {
      setReabastecerError(err.response?.data?.message || 'Erro ao reabastecer estoque');
    } finally {
      setLoading(false);
    }
  };

  const handleExcluir = async (id: number) => {
    setProdutoToDelete(id);
    setShowConfirmDialog(true);
  };

  const confirmDelete = async () => {
    if (produtoToDelete === null) return;

    setShowConfirmDialog(false);
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await produtoService.excluirProduto(produtoToDelete);
      setSuccess('Produto excluído com sucesso!');
      carregarProdutos();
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
          if (!resp) return e?.message || 'Erro ao excluir produto';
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
          return 'Erro ao excluir produto';
        } catch {
          return e?.message || 'Erro ao excluir produto';
        }
      };
      setError(getErrorText(err));
    } finally {
      setLoading(false);
      setProdutoToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowConfirmDialog(false);
    setProdutoToDelete(null);
  };

  const getSortIcon = (field: string) => {
    if (sortBy !== field) return <i className="fas fa-sort text-muted"></i>;
    return sortDir === 'ASC' 
      ? <i className="fas fa-sort-up text-primary"></i>
      : <i className="fas fa-sort-down text-primary"></i>;
  };

  const getEstoqueColor = (estoque: number) => {
    if (estoque === 0) return 'danger';
    if (estoque <= 10) return 'warning';
    return 'success';
  };

  return (
    <Container fluid className={styles.gestaoProdutosPage}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            <i className="fas fa-box me-3"></i>
            Gestão de Produtos
          </h1>
          <p className={styles.subtitle}>Gerencie o estoque e produtos da oficina</p>
        </div>
        <Button variant="primary" onClick={abrirModalCadastro} className={styles.btnNovo}>
          <i className="fas fa-plus me-2"></i>
          Novo Produto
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
                    placeholder="Nome, código ou descrição..."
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
                  <option value="nome">Nome</option>
                  <option value="codigo">Código</option>
                  <option value="precoAtual">Preço</option>
                  <option value="estoqueAtual">Estoque</option>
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
            <span>Total: {totalElements} produtos</span>
          </div>
          
          {loading && <div className="text-center p-4"><i className="fas fa-spinner fa-spin fa-2x"></i></div>}
          
          {!loading && produtos.length === 0 && (
            <div className="text-center p-5 text-muted">
              <i className="fas fa-box-open fa-3x mb-3"></i>
              <p>Nenhum produto encontrado</p>
            </div>
          )}

          {!loading && produtos.length > 0 && (
            <div className="table-responsive">
              <Table hover className={styles.table}>
                <thead>
                  <tr>
                    <th onClick={() => handleSort('id')} className={styles.sortable}>
                      ID {getSortIcon('id')}
                    </th>
                    <th onClick={() => handleSort('codigo')} className={styles.sortable}>
                      Código {getSortIcon('codigo')}
                    </th>
                    <th onClick={() => handleSort('nome')} className={styles.sortable}>
                      Nome {getSortIcon('nome')}
                    </th>
                    <th>Descrição</th>
                    <th onClick={() => handleSort('precoAtual')} className={styles.sortable}>
                      Preço {getSortIcon('precoAtual')}
                    </th>
                    <th onClick={() => handleSort('estoqueAtual')} className={styles.sortable}>
                      Estoque {getSortIcon('estoqueAtual')}
                    </th>
                    <th>Opções</th>
                  </tr>
                </thead>
                <tbody>
                  {produtos.map(produto => (
                    <tr key={produto.id}>
                      <td>{produto.id}</td>
                      <td>
                        {produto.codigo ? (
                          <Badge bg="secondary">{produto.codigo}</Badge>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className={styles.produtoNome}>{produto.nome}</td>
                      <td className={styles.descricao}>
                        {produto.descricao || <span className="text-muted">-</span>}
                      </td>
                      <td className={styles.preco}>
                        R$ {produto.precoAtual.toFixed(2)}
                      </td>
                      <td>
                        <Badge bg={getEstoqueColor(produto.estoqueAtual)}>
                          {produto.estoqueAtual} un
                        </Badge>
                      </td>
                      <td>
                        <Dropdown as={ButtonGroup}>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => abrirModalEdicao(produto)}
                          >
                            <i className="fas fa-edit"></i>
                          </Button>

                          <Dropdown.Toggle split variant="outline-primary" size="sm" />

                          <Dropdown.Menu>
                            <Dropdown.Item onClick={() => abrirModalReabastecer(produto)}>
                              <i className="fas fa-plus-circle me-2"></i>
                              Reabastecer
                            </Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item 
                              className="text-danger"
                              onClick={() => handleExcluir(produto.id)}
                            >
                              <i className="fas fa-trash me-2"></i>
                              Excluir
                            </Dropdown.Item>
                          </Dropdown.Menu>
                        </Dropdown>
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
            {modalMode === 'create' ? 'Novo Produto' : 'Editar Produto'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nome *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nome}
                    onChange={(e) => {
                      setFormData({ ...formData, nome: e.target.value });
                      if (validationErrors.nome) {
                        setValidationErrors(prev => ({ ...prev, nome: '' }));
                      }
                    }}
                    isInvalid={!!validationErrors.nome}
                    placeholder="Ex: Pastilha de freio Dianteira"
                  />
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.nome}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Código (SKU) *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.codigo}
                    onChange={(e) => {
                      const upper = e.target.value.toUpperCase();
                      setFormData({ ...formData, codigo: upper });
                      setCodigoSugestao('');
                      if (validationErrors.codigo) {
                        setValidationErrors(prev => ({ ...prev, codigo: '' }));
                      }
                    }}
                    isInvalid={!!validationErrors.codigo}
                    placeholder="Ex: PAST-001"
                  />
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.codigo}
                  </Form.Control.Feedback>
                  {codigoSugestao && (
                    <div className="mt-2">
                      <small className="text-primary">
                        <i className="fas fa-lightbulb me-1"></i>
                        Sugestão: <strong>{codigoSugestao}</strong>
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="p-0 ms-2"
                          onClick={() => {
                            setFormData({ ...formData, codigo: codigoSugestao });
                            setCodigoSugestao('');
                            setError('');
                          }}
                        >
                          Usar este código
                        </Button>
                      </small>
                    </div>
                  )}
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Descrição</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Detalhes adicionais do produto..."
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Preço Atual *</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>R$</InputGroup.Text>
                    <Form.Control
                      type="number"
                      step="0.01"
                      value={formData.precoAtual}
                      onChange={(e) => {
                        setFormData({ ...formData, precoAtual: parseFloat(e.target.value) || 0 });
                        if (validationErrors.precoAtual) {
                          setValidationErrors(prev => ({ ...prev, precoAtual: '' }));
                        }
                      }}
                      isInvalid={!!validationErrors.precoAtual}
                    />
                    <Form.Control.Feedback type="invalid">
                      {validationErrors.precoAtual}
                    </Form.Control.Feedback>
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Estoque Atual *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.estoqueAtual}
                    onChange={(e) => {
                      setFormData({ ...formData, estoqueAtual: parseInt(e.target.value) || 0 });
                      if (validationErrors.estoqueAtual) {
                        setValidationErrors(prev => ({ ...prev, estoqueAtual: '' }));
                      }
                    }}
                    isInvalid={!!validationErrors.estoqueAtual}
                    disabled={modalMode === 'edit'}
                  />
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.estoqueAtual}
                  </Form.Control.Feedback>
                  {modalMode === 'edit' && (
                    <Form.Text className="text-muted">
                      <i className="fas fa-info-circle me-1"></i>
                      Use a opção "Reabastecer" para alterar o estoque
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>
            </Row>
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

      <Modal show={showReabastecerModal} onHide={() => setShowReabastecerModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-plus-circle me-2"></i>
            Reabastecer Estoque
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {produtoSelecionado && (
            <>
              <Alert variant="info">
                <strong>{produtoSelecionado.nome}</strong>
                <br />
                Estoque atual: <Badge bg={getEstoqueColor(produtoSelecionado.estoqueAtual)}>
                  {produtoSelecionado.estoqueAtual} unidades
                </Badge>
              </Alert>

              <Form.Group>
                <Form.Label>Quantidade a adicionar *</Form.Label>
                <Form.Control
                  type="number"
                  min="1"
                  value={quantidadeReabastecer || ''}
                  onChange={(e) => {
                    const valor = parseInt(e.target.value) || 0;
                    setQuantidadeReabastecer(valor);
                    if (reabastecerError) {
                      setReabastecerError('');
                    }
                  }}
                  placeholder="Digite a quantidade"
                  isInvalid={!!reabastecerError}
                />
                <Form.Control.Feedback type="invalid">
                  {reabastecerError}
                </Form.Control.Feedback>
              </Form.Group>

              {quantidadeReabastecer > 0 && (
                <Alert variant="success" className="mt-3">
                  Novo estoque: <strong>{produtoSelecionado.estoqueAtual + quantidadeReabastecer} unidades</strong>
                </Alert>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReabastecerModal(false)}>
            Cancelar
          </Button>
          <Button variant="success" onClick={handleReabastecer} disabled={loading || quantidadeReabastecer <= 0}>
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin me-2"></i>
                Reabastecendo...
              </>
            ) : (
              <>
                <i className="fas fa-check me-2"></i>
                Reabastecer
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      <ConfirmDialog
        show={showConfirmDialog}
        title="Confirmar Exclusão"
        message="Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita."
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

export default GestaoProdutos;

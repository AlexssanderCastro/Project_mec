import api from './api';

export interface Produto {
  id: number;
  codigo?: string;
  nome: string;
  descricao?: string;
  precoAtual: number;
  estoqueAtual: number;
  ativo: boolean;
  dataCriacao: string;
  dataAtualizacao?: string;
}

export interface ProdutoRequest {
  codigo?: string;
  nome: string;
  descricao?: string;
  precoAtual: number;
  estoqueAtual: number;
}

export interface ProdutosResponse {
  content: Produto[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export const produtoService = {
  listarProdutos: async (
    page = 0,
    size = 10,
    sortBy = 'id',
    sortDir = 'DESC',
    search?: string
  ): Promise<ProdutosResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
      sortBy,
      sortDir,
    });
    
    if (search) {
      params.append('search', search);
    }
    
    const response = await api.get(`/produtos?${params.toString()}`);
    return response.data;
  },

  buscarProduto: async (id: number): Promise<Produto> => {
    const response = await api.get(`/produtos/${id}`);
    return response.data;
  },

  cadastrarProduto: async (data: ProdutoRequest): Promise<Produto> => {
    const response = await api.post('/produtos', data);
    return response.data;
  },

  atualizarProduto: async (id: number, data: ProdutoRequest): Promise<Produto> => {
    const response = await api.put(`/produtos/${id}`, data);
    return response.data;
  },

  excluirProduto: async (id: number): Promise<void> => {
    await api.delete(`/produtos/${id}`);
  },

  reabastecerEstoque: async (id: number, quantidade: number): Promise<Produto> => {
    const response = await api.patch(`/produtos/${id}/reabastecer`, { quantidade });
    return response.data;
  },
};

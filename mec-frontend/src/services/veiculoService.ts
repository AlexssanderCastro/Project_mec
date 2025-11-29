import api from './api';

export interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone?: string;
}

export interface Veiculo {
  id: number;
  cliente: Cliente;
  placa: string;
  marca: string;
  modelo: string;
  ano: number;
  cor?: string;
  anoModelo?: string;
  observacoes?: string;
  ativo: boolean;
  dataCriacao: string;
  dataAtualizacao: string;
}

export interface VeiculoRequest {
  clienteId?: number;
  placa: string;
  marca: string;
  modelo: string;
  ano: number;
  cor?: string;
  anoModelo?: string;
  observacoes?: string;
}

export interface VeiculosResponse {
  content: Veiculo[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export const veiculoService = {
  listarMeusVeiculos: async (): Promise<Veiculo[]> => {
    const response = await api.get('/veiculos/meus');
    return response.data;
  },

  listarTodosVeiculos: async (
    page: number = 0,
    size: number = 10,
    sortBy: string = 'id',
    sortDir: 'ASC' | 'DESC' = 'DESC',
    search?: string
  ): Promise<VeiculosResponse> => {
    const params: any = { page, size, sortBy, sortDir };
    if (search) params.search = search;
    const response = await api.get('/veiculos', { params });
    return response.data;
  },

  buscarVeiculo: async (id: number): Promise<Veiculo> => {
    const response = await api.get(`/veiculos/${id}`);
    return response.data;
  },

  cadastrarVeiculo: async (data: VeiculoRequest): Promise<Veiculo> => {
    const response = await api.post('/veiculos', data);
    return response.data;
  },

  atualizarVeiculo: async (id: number, data: VeiculoRequest): Promise<Veiculo> => {
    const response = await api.put(`/veiculos/${id}`, data);
    return response.data;
  },

  excluirVeiculo: async (id: number): Promise<void> => {
    await api.delete(`/veiculos/${id}`);
  },

  listarPorCliente: async (clienteId: number): Promise<Veiculo[]> => {
    // backend does not expose a direct listarPorCliente for managers, so fetch a large page and filter
    const resp = await veiculoService.listarTodosVeiculos(0, 200, 'id', 'DESC');
    if (!resp || !Array.isArray(resp.content)) return [];
    return resp.content.filter(v => v.cliente && v.cliente.id === clienteId);
  },
};

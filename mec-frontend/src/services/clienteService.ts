import api from './api';

export interface ClienteRequest {
  username: string;
  password: string;
  nome: string;
  email: string;
  telefone?: string;
  cpf?: string;
  endereco?: string;
  dataNascimento?: string;
}

export interface UpdateClienteRequest {
  username: string;
  password?: string;
  nome: string;
  email: string;
  telefone?: string;
  cpf?: string;
  endereco?: string;
  dataNascimento?: string;
}

export interface ClienteResponse {
  id: number;
  usuarioId: number;
  username: string;
  nome: string;
  email: string;
  telefone?: string;
  cpf?: string;
  endereco?: string;
  dataNascimento?: string;
  ativo: boolean;
  dataCadastro: string;
}

export const clienteService = {
  listarClientes: async (q?: string): Promise<ClienteResponse[]> => {
    const params: any = {};
    if (q && q.trim().length > 0) params.q = q.trim();
    const response = await api.get('/clientes', { params });
    return response.data;
  },
  
  atualizar: async (id: number, data: UpdateClienteRequest): Promise<ClienteResponse> => {
    const response = await api.put(`/clientes/${id}`, data);
    return response.data;
  },

  desativar: async (id: number): Promise<void> => {
    await api.delete(`/clientes/${id}`);
  }
};

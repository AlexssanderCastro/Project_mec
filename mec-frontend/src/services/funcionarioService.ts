import api from './api';

export interface FuncionarioRequest {
  username: string;
  password: string;
  nome: string;
  email: string;
  telefone?: string;
  role: 'MECANICO' | 'GERENTE';
  salario?: number;
  especialidade?: string;
}

export interface UpdateFuncionarioRequest {
  username: string;
  password?: string;
  nome: string;
  email: string;
  telefone?: string;
  role: 'MECANICO' | 'GERENTE';
  salario?: number;
}

export interface FuncionarioResponse {
  id: number;
  usuarioId: number;
  username: string;
  nome: string;
  email: string;
  telefone?: string;
  role: 'MECANICO' | 'GERENTE';
  salario?: number;
  dataAdmissao: string;
  ativo: boolean;
  dataCadastro: string;
}

export const funcionarioService = {
  cadastrar: async (data: FuncionarioRequest): Promise<FuncionarioResponse> => {
    const response = await api.post('/funcionarios', data);
    return response.data;
  },

  listar: async (): Promise<FuncionarioResponse[]> => {
    const response = await api.get('/funcionarios');
    return response.data;
  },
  
  atualizar: async (id: number, data: UpdateFuncionarioRequest): Promise<FuncionarioResponse> => {
    const response = await api.put(`/funcionarios/${id}`, data);
    return response.data;
  },

  desativar: async (id: number): Promise<void> => {
    await api.delete(`/funcionarios/${id}`);
  }
};

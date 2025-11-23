import api from './api';
import type { RegisterRequest } from './authService';

export interface Usuario {
  id: number;
  username: string;
  nome: string;
  email: string;
  telefone: string;
  role: 'CLIENTE' | 'MECANICO' | 'GERENTE';
  ativo: boolean;
  dataCriacao: string;
}

export const funcionarioService = {
  cadastrar: async (data: RegisterRequest): Promise<Usuario> => {
    const response = await api.post('/funcionarios', data);
    return response.data;
  },

  listar: async (): Promise<Usuario[]> => {
    const response = await api.get('/funcionarios');
    return response.data;
  },
};

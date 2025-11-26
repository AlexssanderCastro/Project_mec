import api from './api';

export interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone?: string;
}

export const clienteService = {
  listarClientes: async (): Promise<Cliente[]> => {
    const response = await api.get('/clientes');
    return response.data;
  },
};

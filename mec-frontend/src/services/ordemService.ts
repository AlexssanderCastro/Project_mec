import api from './api';

export interface OrdemServicoResponse {
  id: number;
  cliente?: any;
  veiculo?: any;
  status?: string;
  numeroOrdem?: string;
  orcamentoId?: number;
  dataInicio?: string;
  dataConclusao?: string;
  valorTotal?: number;
  observacoes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrdemServicoRequest {
  numeroOrdem?: string;
  veiculoId?: number;
  observacoes?: string;
  dataInicio?: string;
  dataConclusao?: string;
}

export interface OrdemHistorico {
  id: number;
  acao: string;
  usuario: string;
  detalhes?: string | null;
  createdAt: string;
}

export const ordemService = {
  criarOrdem: async (payload: { clienteId: number; veiculoId?: number; numeroOrdem?: string; observacoes?: string }) => {
    const params: any = { clienteId: payload.clienteId };
    if (payload.veiculoId) params.veiculoId = payload.veiculoId;
    const response = await api.post('/ordens', { 
      veiculoId: payload.veiculoId,
      numeroOrdem: payload.numeroOrdem, 
      observacoes: payload.observacoes 
    }, { params });
    return response.data;
  },

  listarPorCliente: async (clienteId: number): Promise<OrdemServicoResponse[]> => {
    const response = await api.get(`/ordens/cliente/${clienteId}`);
    return response.data;
  },

  listarMinhas: async (): Promise<OrdemServicoResponse[]> => {
    const response = await api.get('/ordens/minhas');
    return response.data;
  },

  listar: async (params?: { page?: number; size?: number; sort?: string; dir?: 'ASC' | 'DESC'; q?: string; status?: string[] }) => {
    const response = await api.get('/ordens', { params });
    return response.data;
  },

  buscarPorId: async (id: number): Promise<OrdemServicoResponse> => {
    const response = await api.get(`/ordens/${id}`);
    return response.data;
  },

  atualizarOrdem: async (id: number, payload: OrdemServicoRequest): Promise<OrdemServicoResponse> => {
    const response = await api.put(`/ordens/${id}`, payload);
    return response.data;
  },

  criarOrcamento: async (id: number): Promise<OrdemServicoResponse> => {
    const response = await api.post(`/ordens/${id}/orcamento`);
    return response.data;
  },

  listarHistorico: async (id: number): Promise<OrdemHistorico[]> => {
    const response = await api.get(`/ordens/${id}/historico`);
    return response.data;
  },

  adicionarHistorico: async (id: number, detalhes?: string): Promise<any> => {
    const response = await api.post(`/ordens/${id}/historico`, detalhes || null, { headers: { 'Content-Type': 'text/plain' } });
    return response.data;
  },

  submeterOrdem: async (id: number) => {
    const response = await api.post(`/ordens/${id}/submeter`);
    return response.data;
  }
  ,
  cancelarOrdem: async (id: number) => {
    const response = await api.post(`/ordens/${id}/cancelar`);
    return response.data;
  },

  aprovarEIniciar: async (id: number) => {
    const response = await api.post(`/ordens/${id}/aprovar`);
    return response.data;
  },

  marcarFinalizando: async (id: number) => {
    const response = await api.post(`/ordens/${id}/finalizando`);
    return response.data;
  },

  concluirOrdem: async (id: number) => {
    const response = await api.post(`/ordens/${id}/concluir`);
    return response.data;
  }
};

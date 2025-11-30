import api from './api';

export interface AgendamentoResponse {
  id: number;
  clienteId?: number;
  clienteNome?: string;
  clienteEmail?: string;
  veiculoId?: number;
  veiculoPlaca?: string;
  veiculoMarca?: string;
  veiculoModelo?: string;
  tipoServico?: string;
  dataAgendada?: string; // ISO datetime
  status?: string;
}

export interface AgendamentoRequest {
  clienteId?: number;
  veiculoId?: number;
  tipoServico?: string;
  dataAgendada?: string;
}

export const agendamentoService = {
  listarParaGerente: async (params?: { date?: string; startDate?: string; endDate?: string; clienteId?: number; page?: number; size?: number; sortBy?: string; sortDir?: string }) => {
    const response = await api.get('/agendamentos', { params });
    return response.data as any; // Page<AgendamentoResponse>
  },

  minhas: async () => {
    const response = await api.get('/agendamentos/minhas');
    return response.data as AgendamentoResponse[];
  },

  criar: async (payload: AgendamentoRequest) => {
    const response = await api.post('/agendamentos', payload);
    return response.data as AgendamentoResponse;
  },

  criarPorGerente: async (payload: AgendamentoRequest) => {
    const response = await api.post('/agendamentos/manager', payload);
    return response.data as AgendamentoResponse;
  },

  cancelar: async (id: number) => {
    const response = await api.post(`/agendamentos/${id}/cancel`);
    return response.data as AgendamentoResponse;
  },

  finalizar: async (id: number) => {
    const response = await api.post(`/agendamentos/${id}/finalize`);
    return response.data as AgendamentoResponse;
  },

  buscarPorId: async (id: number) => {
    const response = await api.get(`/agendamentos/${id}`);
    return response.data as AgendamentoResponse;
  }
,
  availability: async (start: string, end: string) => {
    const response = await api.get('/agendamentos/availability', { params: { start, end } });
    return response.data as Array<{ date: string; count: number }>;
  }
};

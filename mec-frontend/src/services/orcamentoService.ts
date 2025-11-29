import api from './api';

export interface ItemOrcamentoRequest {
  id?: number;
  produtoId?: number | null;
  descricao?: string | null;
  valorUnitario?: number | null;
  quantidade?: number | null;
}

export interface ItemOrcamentoResponse {
  id: number;
  produtoId?: number | null;
  descricao?: string | null;
  valorUnitario?: number | null;
  quantidade?: number | null;
  subtotal?: number | null;
}

export interface OrcamentoResponse {
  id: number;
  clienteId?: number;
  veiculoId?: number;
  maoDeObra?: number | null;
  desconto?: number | null;
  impostos?: number | null;
  diagnostico?: string | null;
  valorTotal?: number | null;
  itens: ItemOrcamentoResponse[];
  submittedAt?: string | null;
  approvedAt?: string | null;
}

export const orcamentoService = {
  buscarPorId: async (id: number): Promise<OrcamentoResponse> => {
    const response = await api.get(`/orcamentos/${id}`);
    return response.data;
  },

  updateOrcamento: async (id: number, payload: { itens: ItemOrcamentoRequest[]; maoDeObra?: number | null; desconto?: number | null; impostos?: number | null; diagnostico?: string | null }) => {
    const response = await api.put(`/orcamentos/${id}`, payload);
    return response.data;
  },

  addItem: async (id: number, item: ItemOrcamentoRequest) => {
    const response = await api.post(`/orcamentos/${id}/items`, item);
    return response.data;
  },

  updateItem: async (itemId: number, item: ItemOrcamentoRequest) => {
    const response = await api.put(`/orcamentos/items/${itemId}`, item);
    return response.data;
  },

  removeItem: async (itemId: number) => {
    const response = await api.delete(`/orcamentos/items/${itemId}`);
    return response.data;
  },

  submitOrcamento: async (id: number, payload?: { itens?: ItemOrcamentoRequest[]; maoDeObra?: number | null; desconto?: number | null; impostos?: number | null; diagnostico?: string | null }) => {
    const response = await api.post(`/orcamentos/${id}/submit`, payload || null);
    return response.data;
  }
};

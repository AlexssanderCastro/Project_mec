import api from './api';
import type { AuthResponse } from './authService';

export interface UpdatePerfilRequest {
  nome: string;
  email: string;
  telefone?: string;
}

export interface AlterarSenhaRequest {
  senhaAtual: string;
  novaSenha: string;
}

export const usuarioService = {
  atualizarPerfil: async (data: UpdatePerfilRequest): Promise<AuthResponse> => {
    const response = await api.put('/perfil/atualizar', data);
    return response.data;
  },

  alterarSenha: async (data: AlterarSenhaRequest): Promise<void> => {
    await api.put('/perfil/alterar-senha', data);
  }
};

import { api } from "../lib/api";

export interface Projeto {
  id: string;
  nome: string;
  contatoId: string;
  contatoNome: string;
  dataInicio: string;
  dataFim: string;
  valorPrevisto: number;
  status: string;
  empresaId: string;
}

export interface CreateProjetoDto {
  nome: string;
  contatoId: string;
  dataInicio: string;
  dataFim: string;
  valorPrevisto: number;
  status: string;
}

export interface UpdateProjetoDto {
  nome?: string;
  contatoId?: string;
  dataInicio?: string;
  dataFim?: string;
  valorPrevisto?: number;
  status?: string;
}

export const projectsApi = {
  getAll: async () => {
    const response = await api.get<any>("/projetos");
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/projetos/${id}`);
    return response.data.data;
  },

  create: async (data: any) => {
    const response = await api.post<any>("/projetos", data);
    return response.data.data;
  },

  update: async (id: string, data: any) => {
    const response = await api.put<any>(`/projetos/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/projetos/${id}`);
  },
};

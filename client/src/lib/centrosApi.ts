import { api } from "./api";

export interface CentroCusto {
  id: string;
  nome: string;
  empresaId: string;
}

export interface CreateCentroCustoDto {
  nome: string;
}

export interface UpdateCentroCustoDto {
  nome: string;
}

export const centrosApi = {
  getAll: async () => {
    const response = await api.get<any>("/centroscusto");
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/centroscusto/${id}`);
    return response.data.data;
  },

  create: async (data: CreateCentroCustoDto) => {
    const response = await api.post<any>("/centroscusto", data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateCentroCustoDto) => {
    const response = await api.put<any>(`/centroscusto/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/centroscusto/${id}`);
  },
};

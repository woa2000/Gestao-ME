import { api } from "./api";

export interface Tag {
  id: string;
  nome: string;
  cor: string;
  empresaId: string;
}

export interface CreateTagDto {
  nome: string;
  cor: string;
}

export interface UpdateTagDto {
  nome?: string;
  cor?: string;
}

export const tagsApi = {
  getAll: async () => {
    const response = await api.get<any>("/tags");
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/tags/${id}`);
    return response.data.data;
  },

  create: async (data: CreateTagDto) => {
    const response = await api.post<any>("/tags", data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateTagDto) => {
    const response = await api.put<any>(`/tags/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/tags/${id}`);
  },
};

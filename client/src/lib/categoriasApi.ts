import { api } from "./api";

export interface Categoria {
  id: string;
  nome: string;
  tipo: "Receita" | "Despesa";
  empresaId: string;
}

export interface CreateCategoriaDto {
  nome: string;
  tipo: "Receita" | "Despesa";
}

export interface UpdateCategoriaDto {
  nome?: string;
  tipo?: "Receita" | "Despesa";
}

export const categoriasApi = {
  getAll: async () => {
    const response = await api.get<any>("/categorias");
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/categorias/${id}`);
    return response.data.data;
  },

  create: async (data: CreateCategoriaDto) => {
    const response = await api.post<any>("/categorias", data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateCategoriaDto) => {
    const response = await api.put<any>(`/categorias/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/categorias/${id}`);
  },
};

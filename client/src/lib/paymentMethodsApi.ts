import { api } from "./api";

export interface FormaPagamento {
  id: string;
  nome: string;
  tipo: string;
  taxa: number;
  prazoRecebimento: number;
  empresaId: string;
}

export interface CreateFormaPagamentoDto {
  nome: string;
  tipo: string;
  taxa: number;
  prazoRecebimento: number;
}

export interface UpdateFormaPagamentoDto {
  nome?: string;
  tipo?: string;
  taxa?: number;
  prazoRecebimento?: number;
}

export const paymentMethodsApi = {
  getAll: async () => {
    const response = await api.get<any>("/formaspagamento");
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/formaspagamento/${id}`);
    return response.data.data;
  },

  create: async (data: CreateFormaPagamentoDto) => {
    const response = await api.post<any>("/formaspagamento", data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateFormaPagamentoDto) => {
    const response = await api.put<any>(`/formaspagamento/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/formaspagamento/${id}`);
  },
};

import { api } from "./api";

export interface ContaBancaria {
  id: string;
  nome: string;
  banco: string;
  agencia: string;
  conta: string;
  saldoInicial: number;
  dataSaldoInicial: string;
  empresaId: string;
}

export interface CreateContaBancariaDto {
  nome: string;
  banco: string;
  agencia: string;
  conta: string;
  saldoInicial: number;
  dataSaldoInicial: string;
}

export interface UpdateContaBancariaDto {
  nome?: string;
  banco?: string;
  agencia?: string;
  conta?: string;
  saldoInicial?: number;
  dataSaldoInicial?: string;
}

export const contasApi = {
  getAll: async () => {
    const response = await api.get<any>("/contasbancarias");
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/contasbancarias/${id}`);
    return response.data.data;
  },

  create: async (data: CreateContaBancariaDto) => {
    const response = await api.post<any>("/contasbancarias", data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateContaBancariaDto) => {
    const response = await api.put<any>(`/contasbancarias/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/contasbancarias/${id}`);
  },
};

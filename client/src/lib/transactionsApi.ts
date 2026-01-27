import { api } from "./api";

export interface Transaction {
  id: string;
  contaBancariaId: string;
  contaBancariaNome: string;
  categoriaId: string;
  categoriaNome: string;
  centroCustoId?: string;
  centroCustoNome?: string;
  contatoId: string;
  contatoNome: string;
  formaPagamentoId?: string;
  formaPagamentoNome?: string;
  projetoId?: string;
  projetoNome?: string;
  descricao: string;
  valor: number;
  dataVencimento: string;
  dataPagamento?: string;
  status: string;
  tipo: string;
  conciliado: boolean;
  observacao?: string;
}

export interface CreateTransactionDto {
  contaBancariaId: string;
  categoriaId: string;
  centroCustoId?: string;
  contatoId: string;
  formaPagamentoId?: string;
  projetoId?: string;
  descricao: string;
  valor: number;
  dataVencimento: string;
  tipo: string;
  observacao?: string;
}

export interface UpdateTransactionDto {
  contaBancariaId: string;
  categoriaId: string;
  centroCustoId?: string;
  contatoId: string;
  formaPagamentoId?: string;
  projetoId?: string;
  descricao: string;
  valor: number;
  dataVencimento: string;
  tipo: string;
  observacao?: string;
}

export interface TransactionFilter {
  dataInicio?: string;
  dataFim?: string;
  contaBancariaId?: string;
  categoriaId?: string;
  status?: string;
  tipo?: string;
}

export interface LiquidarTransactionDto {
  dataPagamento: string;
}

export const transactionsApi = {
  getAll: async (filter?: TransactionFilter) => {
    const params = new URLSearchParams();
    if (filter?.dataInicio) params.append("DataInicio", filter.dataInicio);
    if (filter?.dataFim) params.append("DataFim", filter.dataFim);
    if (filter?.contaBancariaId) params.append("ContaBancariaId", filter.contaBancariaId);
    if (filter?.categoriaId) params.append("CategoriaId", filter.categoriaId);
    if (filter?.status) params.append("Status", filter.status);
    if (filter?.tipo) params.append("Tipo", filter.tipo);

    const response = await api.get<any>("/lancamentos", { params });
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/lancamentos/${id}`);
    return response.data.data;
  },

  create: async (data: CreateTransactionDto) => {
    const response = await api.post<any>("/lancamentos", data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateTransactionDto) => {
    const response = await api.put<any>(`/lancamentos/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/lancamentos/${id}`);
  },

  liquidar: async (id: string, data: LiquidarTransactionDto) => {
    const response = await api.post<any>(`/lancamentos/${id}/liquidar`, data);
    return response.data.data;
  },

  estornar: async (id: string) => {
    const response = await api.post<any>(`/lancamentos/${id}/estornar`);
    return response.data.data;
  },
};

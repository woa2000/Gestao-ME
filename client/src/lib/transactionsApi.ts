import { api } from "./api";

// ========== ENUMS DE RECORRÊNCIA ==========

export type PeriodicidadeTipo = "Unica" | "Diaria" | "Semanal" | "Mensal" | "Anual";
export type TipoRepeticao = "Unica" | "Parcelada" | "Fixa";

// ========== INTERFACES ==========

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
  // Campos de Recorrência
  competencia: string;
  periodicidade: PeriodicidadeTipo;
  tipoRepeticao: TipoRepeticao;
  numeroParcelas?: number;
  parcelaAtual?: number;
  dataFimRecorrencia?: string;
  numeroOcorrencias?: number;
  lancamentoRecorrenteId?: string;
  recorrenciaAtiva: boolean;
  // Cartão de Crédito
  cartaoCreditoId?: string;
  cartaoCreditoNome?: string;
  faturaId?: string;
  isFaturaCartao: boolean;
  faturaReferencia?: string;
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
  // Campos de Recorrência
  competencia: string;
  periodicidade: PeriodicidadeTipo;
  tipoRepeticao: TipoRepeticao;
  numeroParcelas?: number;
  dataFimRecorrencia?: string;
  numeroOcorrencias?: number;
  // Cartão de Crédito
  cartaoCreditoId?: string;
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
  // Campos de Recorrência
  competencia: string;
  periodicidade: PeriodicidadeTipo;
  tipoRepeticao: TipoRepeticao;
}

export interface TransactionFilter {
  dataInicio?: string;
  dataFim?: string;
  contaBancariaId?: string;
  categoriaId?: string;
  status?: string;
  tipo?: string;
  /** RF-012: filtra por estado de conciliação. */
  conciliado?: boolean;
}

export interface LiquidarTransactionDto {
  dataPagamento: string;
}

export interface EditarSerieDto {
  editarFuturas: boolean;
  dadosAtualizados: UpdateTransactionDto;
}

// ========== API CLIENT ==========

export const transactionsApi = {
  getAll: async (filter?: TransactionFilter) => {
    const params = new URLSearchParams();
    if (filter?.dataInicio) params.append("DataInicio", filter.dataInicio);
    if (filter?.dataFim) params.append("DataFim", filter.dataFim);
    if (filter?.contaBancariaId) params.append("ContaBancariaId", filter.contaBancariaId);
    if (filter?.categoriaId) params.append("CategoriaId", filter.categoriaId);
    if (filter?.status) params.append("Status", filter.status);
    if (filter?.tipo) params.append("Tipo", filter.tipo);
    if (filter?.conciliado !== undefined) params.append("Conciliado", String(filter.conciliado));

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
    const response = await api.put<any>(`/lancamentos/${id}/liquidar`, data);
    return response.data.data;
  },

  estornar: async (id: string) => {
    const response = await api.put<any>(`/lancamentos/${id}/estornar`);
    return response.data.data;
  },

  /** RF-012: marca/desmarca a conciliação manual do lançamento. */
  conciliar: async (id: string, conciliado: boolean) => {
    const response = await api.put<any>(`/lancamentos/${id}/conciliar`, { conciliado });
    return response.data.data;
  },

  // ========== ENDPOINTS DE RECORRÊNCIA ==========

  cancelarRecorrencia: async (id: string) => {
    const response = await api.post<any>(`/lancamentos/${id}/cancelar-recorrencia`);
    return response.data;
  },

  editarSerie: async (id: string, data: EditarSerieDto) => {
    const response = await api.put<any>(`/lancamentos/${id}/editar-serie`, data);
    return response.data;
  },

  excluirSerie: async (id: string, excluirFuturas: boolean) => {
    const response = await api.delete<any>(`/lancamentos/${id}/excluir-serie`, {
      params: { excluirFuturas }
    });
    return response.data;
  },
};


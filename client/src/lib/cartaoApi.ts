import { api } from "./api";

export type CartaoBandeira = "Visa" | "Mastercard" | "American Express" | "Elo" | "Hipercard" | "Outros";

export interface CartaoCredito {
  id: string;
  nome: string;
  bandeira?: string;
  limite: number;
  diaCorte: number;
  diaVencimento: number;
  contaBancariaId: string;
  contaBancariaNome: string;
  faturaAtualValor: number;
  faturaAtualReferencia?: string;
}

export interface FaturaCartao {
  id?: string;
  faturaReferencia: string;   // "YYYY-MM"
  valor: number;
  dataVencimento: string;     // ISO date
  status: string;             // "Pendente" | "Pago" | "Recebido"
  isAberta: boolean;
  numeroCompras: number;
}

export interface CreateCartaoCreditoDto {
  nome: string;
  bandeira?: string;
  limite: number;
  diaCorte: number;
  diaVencimento: number;
  contaBancariaId: string;
}

export interface UpdateCartaoCreditoDto {
  nome: string;
  bandeira?: string;
  limite: number;
  diaCorte: number;
  diaVencimento: number;
  contaBancariaId: string;
}

export const cartaoApi = {
  getAll: async (): Promise<CartaoCredito[]> => {
    const response = await api.get<any>("/cartaocredito");
    return response.data.data;
  },

  getById: async (id: string): Promise<CartaoCredito> => {
    const response = await api.get<any>(`/cartaocredito/${id}`);
    return response.data.data;
  },

  create: async (data: CreateCartaoCreditoDto): Promise<CartaoCredito> => {
    const response = await api.post<any>("/cartaocredito", data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateCartaoCreditoDto): Promise<CartaoCredito> => {
    const response = await api.put<any>(`/cartaocredito/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/cartaocredito/${id}`);
  },

  getCompras: async (id: string, faturaReferencia: string) => {
    const response = await api.get<any>(`/cartaocredito/${id}/compras/${faturaReferencia}`);
    return response.data.data;
  },

  getFaturas: async (id: string): Promise<FaturaCartao[]> => {
    const response = await api.get<any>(`/cartaocredito/${id}/faturas`);
    return response.data.data;
  },
};

export function calcularFaturaReferencia(diaCorte: number, data: Date): string {
  const day = data.getDate();
  if (day <= diaCorte) {
    return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
  }
  const next = new Date(data.getFullYear(), data.getMonth() + 1, 1);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
}

import { api } from "./api";

// ===== RF-070: Relatórios =====

export interface DreLinha {
  categoriaId: string;
  categoriaNome: string;
  valor: number;
}

export interface Dre {
  inicio: string;
  fim: string;
  receitas: DreLinha[];
  despesas: DreLinha[];
  totalReceitas: number;
  totalDespesas: number;
  resultado: number;
}

export interface VendaFechada {
  oportunidadeId: string;
  titulo: string;
  contatoNome: string;
  valor: number;
  status: string;
  dataFechamento: string;
}

export interface VendasPeriodo {
  inicio: string;
  fim: string;
  totalGanhas: number;
  totalPerdidas: number;
  valorTotalGanho: number;
  taxaConversao: number;
  vendas: VendaFechada[];
}

// ===== RF-020: Extrato =====

export interface ExtratoItem {
  lancamentoId: string;
  data: string;
  descricao: string;
  categoriaNome: string;
  contatoNome: string;
  tipo: string;
  valor: number;
  saldoAcumulado: number;
  conciliado: boolean;
}

export interface Extrato {
  contaBancariaId: string;
  contaBancariaNome: string;
  saldoInicial: number;
  saldoFinal: number;
  itens: ExtratoItem[];
}

/** Baixa um CSV autenticado (RF-073) disparando o download no navegador. */
async function downloadCsv(path: string, fileName: string, params?: Record<string, string>) {
  const response = await api.get(path, { params, responseType: "blob" });
  const url = URL.createObjectURL(response.data as Blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const relatoriosApi = {
  getDre: async (filtros?: {
    inicio?: string;
    fim?: string;
    categoriaId?: string;
    centroCustoId?: string;
  }): Promise<Dre> => {
    const response = await api.get<any>("/relatorios/dre", { params: filtros });
    return response.data.data;
  },

  getVendas: async (inicio?: string, fim?: string): Promise<VendasPeriodo> => {
    const response = await api.get<any>("/relatorios/vendas", { params: { inicio, fim } });
    return response.data.data;
  },

  getExtrato: async (contaId: string, inicio?: string, fim?: string): Promise<Extrato> => {
    const response = await api.get<any>(`/contasbancarias/${contaId}/extrato`, {
      params: { inicio, fim },
    });
    return response.data.data;
  },

  exportLancamentos: (filtros?: Record<string, string>) =>
    downloadCsv("/relatorios/export/lancamentos", "lancamentos.csv", filtros),

  exportOportunidades: () =>
    downloadCsv("/relatorios/export/oportunidades", "oportunidades.csv"),
};

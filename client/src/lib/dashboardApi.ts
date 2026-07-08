import { api } from "./api";

// Espelham os DTOs de Koonext.Modules.Financeiro (RF-061/062/072)

export interface FinancialSummary {
  totalBalance: number;
  receivablesToday: number;
  payablesToday: number;
  overdueBillsValue: number;
  overdueBillsCount: number;
  receivablesNext30: number;
  payablesNext30: number;
  pipelineWeightedNext30: number;
  /** RF-062: Saldo Hoje + pendentes até D+30 + pipeline ponderado. */
  projectionD30: number;
}

export interface CashFlowPoint {
  date: string;
  revenue: number;
  expense: number;
  forecastRevenue: number;
  forecastExpense: number;
  /** RF-061: oportunidades abertas × probabilidade no dia. */
  pipelineWeighted: number;
  /** Acumulado apenas do realizado (liquidados). */
  accumulatedReal: number;
  /** Acumulado projetado (realizado + pendente + pipeline). */
  accumulated: number;
}

export const dashboardApi = {
  getFinancialSummary: async (): Promise<FinancialSummary> => {
    const response = await api.get<any>("/dashboard/financial/summary");
    return response.data.data;
  },

  getCashFlow: async (start: Date, end: Date): Promise<CashFlowPoint[]> => {
    const response = await api.get<any>("/dashboard/financial/cash-flow", {
      params: {
        start: start.toISOString().slice(0, 10),
        end: end.toISOString().slice(0, 10),
      },
    });
    return response.data.data;
  },
};

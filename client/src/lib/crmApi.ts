import { api } from "./api";

// ===== Tipos (espelham os DTOs do módulo CRM) =====

export interface Funil {
  id: string;
  nome: string;
  descricao?: string | null;
  totalEtapas?: number;
}

export interface Oportunidade {
  id: string;
  contatoId: string;
  contatoNome: string;
  etapaFunilId: string;
  etapaFunilNome: string;
  titulo: string;
  valorEstimado: number | null;
  dataFechamentoPrevista: string | null; // "yyyy-MM-dd"
  probabilidade: number | null;
  status: "Aberta" | "Ganha" | "Perdida";
}

export interface KanbanColumn {
  etapaId: string;
  etapaNome: string;
  ordem: number;
  valorTotal: number;
  oportunidades: Oportunidade[];
}

/** RF-060: dados de conversão ao marcar a oportunidade como "Ganha". */
export interface GanharOportunidadeDto {
  contaBancariaId: string;
  categoriaId: string;
  valor?: number;
  dataVencimento?: string; // "yyyy-MM-dd"
  descricao?: string;
}

// ===== Clients =====

export const funisApi = {
  getAll: async (): Promise<Funil[]> => {
    const response = await api.get<any>("/funis");
    return response.data.data;
  },

  create: async (dados: { nome: string; descricao?: string }): Promise<Funil> => {
    const response = await api.post<any>("/funis", dados);
    return response.data.data;
  },
};

export const etapasApi = {
  create: async (dados: {
    funilId: string;
    nome: string;
    ordem: number;
    probabilidadePadrao: number;
  }): Promise<{ id: string }> => {
    const response = await api.post<any>("/etapasfunil", dados);
    return response.data.data;
  },
};

/** RF-054: interação (nota/chamada/e-mail/reunião) na timeline da oportunidade. */
export interface Interacao {
  id: string;
  oportunidadeId: string;
  usuarioId: string;
  usuarioNome: string;
  tipo: string;
  conteudo: string;
  criadoEm: string;
}

/** RF-053: proposta comercial associada a uma oportunidade. */
export interface Proposta {
  id: string;
  oportunidadeId: string;
  valor: number | null;
  status: "Rascunho" | "Enviada" | "Aceita" | "Recusada";
  conteudo: string | null;
  criadoEm: string;

  // Proposta estruturada por blocos (null/ausente nas legadas de texto).
  // Tipos completos em lib/propostasApi.ts (PropostaCompleta).
  titulo?: string | null;
  codigo?: string | null;
  blocos?: unknown[] | null;
  publicUrl?: string | null;
  dataAceite?: string | null;
  aceitePorNome?: string | null;
  valorFinal?: number | null;
}

export const interacoesApi = {
  getByOportunidade: async (oportunidadeId: string): Promise<Interacao[]> => {
    const response = await api.get<any>(`/interacoes/oportunidade/${oportunidadeId}`);
    return response.data.data;
  },

  create: async (dados: { oportunidadeId: string; tipo: string; conteudo: string }): Promise<Interacao> => {
    const response = await api.post<any>("/interacoes", dados);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/interacoes/${id}`);
  },
};

export const propostasApi = {
  getByOportunidade: async (oportunidadeId: string): Promise<Proposta[]> => {
    const response = await api.get<any>(`/propostas/oportunidade/${oportunidadeId}`);
    return response.data.data;
  },

  create: async (dados: { oportunidadeId: string; valor?: number; conteudo?: string }): Promise<Proposta> => {
    const response = await api.post<any>("/propostas", dados);
    return response.data.data;
  },

  update: async (
    id: string,
    dados: { valor?: number; conteudo?: string; status?: string },
  ): Promise<Proposta> => {
    const response = await api.put<any>(`/propostas/${id}`, dados);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/propostas/${id}`);
  },
};

export const oportunidadesApi = {
  getKanban: async (funilId: string): Promise<KanbanColumn[]> => {
    const response = await api.get<any>(`/oportunidades/kanban/${funilId}`);
    return response.data.data;
  },

  create: async (dados: {
    contatoId: string;
    etapaFunilId: string;
    titulo: string;
    valorEstimado?: number;
    dataFechamentoPrevista?: string;
    probabilidade?: number;
  }): Promise<Oportunidade> => {
    const response = await api.post<any>("/oportunidades", dados);
    return response.data.data;
  },

  mover: async (id: string, novaEtapaId: string): Promise<Oportunidade> => {
    const response = await api.patch<any>(`/oportunidades/${id}/mover`, { novaEtapaId });
    return response.data.data;
  },

  /** RF-060: converte a oportunidade em Lançamento a Receber. */
  ganhar: async (id: string, dados: GanharOportunidadeDto): Promise<Oportunidade> => {
    const response = await api.post<any>(`/oportunidades/${id}/ganhar`, dados);
    return response.data.data;
  },

  perder: async (id: string): Promise<Oportunidade> => {
    const response = await api.patch<any>(`/oportunidades/${id}/perder`);
    return response.data.data;
  },
};

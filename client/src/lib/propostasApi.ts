import { api } from "./api";
import type { Bloco, PropostaEstilo } from "./propostaBlocks";

// ===== Tipos (espelham os DTOs do módulo CRM) =====

export interface PropostaTemplate {
  id: string;
  nome: string;
  descricao: string | null;
  ativo: boolean;
  /** Fase 2 (IA): instruções gerais de preenchimento do template. */
  instrucoesIA: string | null;
  blocos: Bloco[] | null;
  estilo: PropostaEstilo | null;
  criadoEm: string;
  atualizadoEm: string | null;
}

/** Proposta completa (estende o tipo básico de crmApi.ts com os campos estruturados). */
export interface PropostaCompleta {
  id: string;
  oportunidadeId: string;
  oportunidadeTitulo: string | null;
  contatoNome: string | null;
  valor: number | null;
  status: "Rascunho" | "Enviada" | "Aceita" | "Recusada";
  conteudo: string | null;
  criadoEm: string;
  templateId: string | null;
  titulo: string | null;
  codigo: string | null;
  blocos: Bloco[] | null;
  opcionaisSelecionados: string[];
  estilo: PropostaEstilo | null;
  publicUrl: string | null;
  publicTokenExpiraEm: string | null;
  dataEnvio: string | null;
  dataAceite: string | null;
  dataRecusa: string | null;
  aceitePorNome: string | null;
  aceitePorEmail: string | null;
  aceiteObservacao: string | null;
  valorFinal: number | null;
}

// ===== Clients =====

export const propostaTemplatesApi = {
  getAll: async (somenteAtivos = false): Promise<PropostaTemplate[]> => {
    const response = await api.get<any>("/propostatemplates", { params: { somenteAtivos } });
    return response.data.data;
  },

  getById: async (id: string): Promise<PropostaTemplate> => {
    const response = await api.get<any>(`/propostatemplates/${id}`);
    return response.data.data;
  },

  create: async (dados: {
    nome: string;
    descricao?: string;
    instrucoesIA?: string;
    blocos?: Bloco[];
    estilo?: PropostaEstilo;
  }): Promise<PropostaTemplate> => {
    const response = await api.post<any>("/propostatemplates", dados);
    return response.data.data;
  },

  update: async (
    id: string,
    dados: {
      nome?: string;
      descricao?: string;
      ativo?: boolean;
      instrucoesIA?: string;
      blocos?: Bloco[];
      estilo?: PropostaEstilo;
    },
  ): Promise<PropostaTemplate> => {
    const response = await api.put<any>(`/propostatemplates/${id}`, dados);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/propostatemplates/${id}`);
  },

  /** Cria o template "Proposta padrão" com os 10 blocos de referência. */
  seedPadrao: async (): Promise<PropostaTemplate> => {
    const response = await api.post<any>("/propostatemplates/seed-padrao");
    return response.data.data;
  },
};

export const propostasCompletasApi = {
  getAll: async (status?: string): Promise<PropostaCompleta[]> => {
    const response = await api.get<any>("/propostas", { params: status ? { status } : {} });
    return response.data.data;
  },

  getById: async (id: string): Promise<PropostaCompleta> => {
    const response = await api.get<any>(`/propostas/${id}`);
    return response.data.data;
  },

  createFromTemplate: async (dados: {
    oportunidadeId: string;
    templateId: string;
    titulo?: string;
  }): Promise<PropostaCompleta> => {
    const response = await api.post<any>("/propostas/from-template", dados);
    return response.data.data;
  },

  updateBlocos: async (
    id: string,
    dados: {
      titulo?: string;
      blocos: Bloco[];
      opcionaisSelecionados?: string[];
      estilo?: PropostaEstilo;
    },
  ): Promise<PropostaCompleta> => {
    const response = await api.put<any>(`/propostas/${id}/blocos`, dados);
    return response.data.data;
  },

  /** Gera (ou regenera) o link público e marca como Enviada. */
  enviar: async (
    id: string,
    dados: { regenerarToken?: boolean; validadeDias?: number } = {},
  ): Promise<PropostaCompleta> => {
    const response = await api.post<any>(`/propostas/${id}/enviar`, dados);
    return response.data.data;
  },

  /** Reabre uma proposta recusada/enviada como rascunho (update de status legado). */
  atualizarStatus: async (id: string, status: string): Promise<PropostaCompleta> => {
    const response = await api.put<any>(`/propostas/${id}`, { status });
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/propostas/${id}`);
  },
};

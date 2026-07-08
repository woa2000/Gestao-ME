import axios from "axios";
import type { Bloco, PropostaEstilo } from "./propostaBlocks";

/**
 * Client dos endpoints públicos de proposta (link tokenizado, sem login).
 * Instância axios própria, SEM o interceptor de Bearer de api.ts — o cliente
 * final não tem credencial e não devemos vazar um accessToken que por acaso
 * exista no localStorage do navegador.
 */

const envUrl = import.meta.env.VITE_API_URL;
const baseURL = (typeof envUrl === "string" ? envUrl : "http://localhost:5001") + "/api";

const publicApi = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export interface EmpresaPublicaInfo {
  nome: string;
  nomeFantasia: string | null;
  logoUrl: string | null;
  cnpj: string | null;
  telefone: string | null;
  email: string | null;
  endereco: string | null;
}

export interface PropostaPublica {
  codigo: string | null;
  titulo: string | null;
  status: "Enviada" | "Aceita" | "Recusada";
  blocos: Bloco[] | null;
  opcionaisSelecionados: string[];
  estilo: PropostaEstilo | null;
  expirada: boolean;
  dataEnvio: string | null;
  dataAceite: string | null;
  expiraEm: string | null;
  aceitePorNome: string | null;
  clienteNome: string;
  empresa: EmpresaPublicaInfo;
}

export const publicPropostasApi = {
  get: async (token: string): Promise<PropostaPublica> => {
    const response = await publicApi.get<any>(`/public/propostas/${token}`);
    return response.data.data;
  },

  atualizarOpcionais: async (
    token: string,
    opcionaisSelecionados: string[],
  ): Promise<PropostaPublica> => {
    const response = await publicApi.put<any>(`/public/propostas/${token}/opcionais`, {
      opcionaisSelecionados,
    });
    return response.data.data;
  },

  aceitar: async (
    token: string,
    dados: { nome: string; email?: string; observacao?: string; opcionaisSelecionados?: string[] },
  ): Promise<PropostaPublica> => {
    const response = await publicApi.post<any>(`/public/propostas/${token}/aceitar`, dados);
    return response.data.data;
  },

  recusar: async (token: string, motivo?: string): Promise<PropostaPublica> => {
    const response = await publicApi.post<any>(`/public/propostas/${token}/recusar`, { motivo });
    return response.data.data;
  },
};

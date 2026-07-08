import { z } from "zod";

/**
 * Contrato dos blocos de proposta — espelha PropostaBlocoJson.cs no backend.
 * O template define ordem/config/defaults; a proposta guarda um snapshot
 * preenchido. Totais de investimento são sempre derivados (nunca persistidos);
 * o backend recalcula no aceite.
 */

// ===== Tipos =====

export const BLOCO_TIPOS_VALIDOS = [
  "capa",
  "sumario_executivo",
  "objetivos",
  "solucao",
  "cronograma",
  "investimento",
  "por_que_nos",
  "proximos_passos",
  "termos",
  "rodape",
] as const;

export type BlocoTipo = (typeof BLOCO_TIPOS_VALIDOS)[number];

interface BlocoBase<T extends BlocoTipo, C, D> {
  id: string;
  tipo: T;
  /** Título da seção exibido ao cliente. */
  titulo: string;
  /** Permite ocultar o bloco numa proposta específica sem removê-lo. */
  visivel: boolean;
  /** Fase 2 (IA): instrução de preenchimento deste bloco. */
  instrucoesIA: string | null;
  config: C;
  dados: D;
}

export type BlocoCapa = BlocoBase<
  "capa",
  { mostrarLogoEmpresa: boolean; mostrarLogoCliente: boolean },
  {
    subtitulo: string;
    clienteNome: string;
    clienteLogoUrl: string | null;
    data: string; // "yyyy-MM-dd"
    validadeDias: number | null;
    preparadoPor: string;
  }
>;

export type BlocoSumarioExecutivo = BlocoBase<
  "sumario_executivo",
  Record<string, never>,
  { texto: string } // parágrafos separados por linha em branco
>;

export type BlocoObjetivos = BlocoBase<
  "objetivos",
  Record<string, never>,
  { introducao: string; itens: string[] }
>;

export interface ComponenteSolucao {
  nome: string;
  descricao: string;
  beneficio: string;
}

export type BlocoSolucao = BlocoBase<
  "solucao",
  Record<string, never>,
  { introducao: string; componentes: ComponenteSolucao[] }
>;

export interface FaseCronograma {
  nome: string;
  duracao: string;
  descricao: string;
  entregas: string[];
}

export type BlocoCronograma = BlocoBase<
  "cronograma",
  Record<string, never>,
  { fases: FaseCronograma[] }
>;

export interface ItemInvestimento {
  descricao: string;
  valor: number;
}

export interface OpcionalInvestimento {
  id: string;
  nome: string;
  descricao: string;
  tipoCobranca: "mensal" | "unico";
  valor: number;
  selecionadoPorPadrao: boolean;
}

export type BlocoInvestimento = BlocoBase<
  "investimento",
  { moeda: "BRL" },
  {
    setup: { itens: ItemInvestimento[] };
    mensal: { itens: ItemInvestimento[] };
    opcionais: OpcionalInvestimento[];
    observacoes: string;
  }
>;

export type BlocoPorQueNos = BlocoBase<
  "por_que_nos",
  Record<string, never>,
  { texto: string; itens: string[] }
>;

export type BlocoProximosPassos = BlocoBase<
  "proximos_passos",
  { ctaTexto: string },
  { itens: string[] }
>;

export type BlocoTermos = BlocoBase<"termos", Record<string, never>, { texto: string }>;

export type BlocoRodape = BlocoBase<
  "rodape",
  { usarDadosEmpresa: boolean },
  {
    nomeEmpresa: string;
    cnpj: string;
    endereco: string;
    email: string;
    telefone: string;
    site: string;
  }
>;

export type Bloco =
  | BlocoCapa
  | BlocoSumarioExecutivo
  | BlocoObjetivos
  | BlocoSolucao
  | BlocoCronograma
  | BlocoInvestimento
  | BlocoPorQueNos
  | BlocoProximosPassos
  | BlocoTermos
  | BlocoRodape;

// ===== Schemas zod (validação profunda no cliente) =====

const baseShape = {
  id: z.string().min(1),
  titulo: z.string(),
  visivel: z.boolean(),
  instrucoesIA: z.string().nullable(),
};

const itemInvestimentoSchema = z.object({
  descricao: z.string(),
  valor: z.number().min(0),
});

export const blocoSchema = z.discriminatedUnion("tipo", [
  z.object({
    ...baseShape,
    tipo: z.literal("capa"),
    config: z.object({ mostrarLogoEmpresa: z.boolean(), mostrarLogoCliente: z.boolean() }),
    dados: z.object({
      subtitulo: z.string(),
      clienteNome: z.string(),
      clienteLogoUrl: z.string().nullable(),
      data: z.string(),
      validadeDias: z.number().nullable(),
      preparadoPor: z.string(),
    }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("sumario_executivo"),
    config: z.object({}),
    dados: z.object({ texto: z.string() }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("objetivos"),
    config: z.object({}),
    dados: z.object({ introducao: z.string(), itens: z.array(z.string()) }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("solucao"),
    config: z.object({}),
    dados: z.object({
      introducao: z.string(),
      componentes: z.array(
        z.object({ nome: z.string(), descricao: z.string(), beneficio: z.string() }),
      ),
    }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("cronograma"),
    config: z.object({}),
    dados: z.object({
      fases: z.array(
        z.object({
          nome: z.string(),
          duracao: z.string(),
          descricao: z.string(),
          entregas: z.array(z.string()),
        }),
      ),
    }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("investimento"),
    config: z.object({ moeda: z.literal("BRL") }),
    dados: z.object({
      setup: z.object({ itens: z.array(itemInvestimentoSchema) }),
      mensal: z.object({ itens: z.array(itemInvestimentoSchema) }),
      opcionais: z.array(
        z.object({
          id: z.string().min(1),
          nome: z.string(),
          descricao: z.string(),
          tipoCobranca: z.enum(["mensal", "unico"]),
          valor: z.number().min(0),
          selecionadoPorPadrao: z.boolean(),
        }),
      ),
      observacoes: z.string(),
    }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("por_que_nos"),
    config: z.object({}),
    dados: z.object({ texto: z.string(), itens: z.array(z.string()) }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("proximos_passos"),
    config: z.object({ ctaTexto: z.string() }),
    dados: z.object({ itens: z.array(z.string()) }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("termos"),
    config: z.object({}),
    dados: z.object({ texto: z.string() }),
  }),
  z.object({
    ...baseShape,
    tipo: z.literal("rodape"),
    config: z.object({ usarDadosEmpresa: z.boolean() }),
    dados: z.object({
      nomeEmpresa: z.string(),
      cnpj: z.string(),
      endereco: z.string(),
      email: z.string(),
      telefone: z.string(),
      site: z.string(),
    }),
  }),
]);

export const blocosSchema = z.array(blocoSchema);

// ===== Metadados por tipo (labels/descrições pt-BR) =====

export const BLOCO_TIPOS: Record<BlocoTipo, { label: string; descricao: string }> = {
  capa: { label: "Capa", descricao: "Título, cliente, data e logos" },
  sumario_executivo: { label: "Sumário Executivo", descricao: "Texto de abertura em parágrafos" },
  objetivos: { label: "Objetivos", descricao: "Lista de objetivos/metas do cliente" },
  solucao: { label: "Solução", descricao: "Tabela de componentes e benefícios" },
  cronograma: { label: "Cronograma", descricao: "Timeline de fases e entregas" },
  investimento: {
    label: "Investimento",
    descricao: "Setup, mensalidade e módulos opcionais com totais",
  },
  por_que_nos: { label: "Por que nós", descricao: "Diferenciais e credibilidade" },
  proximos_passos: { label: "Próximos Passos", descricao: "Passos para avançar + CTA" },
  termos: { label: "Termos e Condições", descricao: "Validade, pagamento, confidencialidade" },
  rodape: { label: "Rodapé", descricao: "Dados da empresa emissora" },
};

/** Bloco novo com defaults vazios para o editor de template. */
export function criarBlocoDefault(tipo: BlocoTipo): Bloco {
  const base = {
    id: crypto.randomUUID(),
    titulo: BLOCO_TIPOS[tipo].label,
    visivel: true,
    instrucoesIA: null,
  };

  switch (tipo) {
    case "capa":
      return {
        ...base,
        tipo,
        config: { mostrarLogoEmpresa: true, mostrarLogoCliente: false },
        dados: {
          subtitulo: "",
          clienteNome: "",
          clienteLogoUrl: null,
          data: "",
          validadeDias: 30,
          preparadoPor: "",
        },
      };
    case "sumario_executivo":
      return { ...base, tipo, config: {}, dados: { texto: "" } };
    case "objetivos":
      return { ...base, tipo, config: {}, dados: { introducao: "", itens: [] } };
    case "solucao":
      return { ...base, tipo, config: {}, dados: { introducao: "", componentes: [] } };
    case "cronograma":
      return { ...base, tipo, config: {}, dados: { fases: [] } };
    case "investimento":
      return {
        ...base,
        tipo,
        config: { moeda: "BRL" },
        dados: { setup: { itens: [] }, mensal: { itens: [] }, opcionais: [], observacoes: "" },
      };
    case "por_que_nos":
      return { ...base, tipo, config: {}, dados: { texto: "", itens: [] } };
    case "proximos_passos":
      return { ...base, tipo, config: { ctaTexto: "Aceitar proposta" }, dados: { itens: [] } };
    case "termos":
      return { ...base, tipo, config: {}, dados: { texto: "" } };
    case "rodape":
      return {
        ...base,
        tipo,
        config: { usarDadosEmpresa: true },
        dados: { nomeEmpresa: "", cnpj: "", endereco: "", email: "", telefone: "", site: "" },
      };
  }
}

// ===== Identidade visual =====

export const FONTES_TITULO = {
  jakarta: { label: "Plus Jakarta Sans (padrão)", css: "'Plus Jakarta Sans', sans-serif", googleFont: null },
  inter: { label: "Inter", css: "'Inter', sans-serif", googleFont: null },
  poppins: { label: "Poppins", css: "'Poppins', sans-serif", googleFont: "Poppins:wght@400;600;700" },
  serif: { label: "Serif clássica", css: "Georgia, 'Times New Roman', serif", googleFont: null },
} as const;

export type FonteTitulo = keyof typeof FONTES_TITULO;

/** Identidade visual da proposta (persistida como JSONB em template/proposta). */
export interface PropostaEstilo {
  corPrimaria: string; // header da capa, títulos, destaques
  corDestaque: string; // bordas/acentos (linha dos títulos, resumo)
  fonteTitulos: FonteTitulo;
}

export const ESTILO_PADRAO: PropostaEstilo = {
  corPrimaria: "#0F172A",
  corDestaque: "#BEFF00",
  fonteTitulos: "jakarta",
};

export const estiloSchema = z.object({
  corPrimaria: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  corDestaque: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  fonteTitulos: z.enum(["jakarta", "inter", "poppins", "serif"]),
});

/** Normaliza um estilo vindo da API (null/parcial → completo com defaults). */
export function normalizarEstilo(estilo: Partial<PropostaEstilo> | null | undefined): PropostaEstilo {
  const parsed = estiloSchema.safeParse({ ...ESTILO_PADRAO, ...estilo });
  return parsed.success ? parsed.data : ESTILO_PADRAO;
}

/** Branco ou navy conforme a luminância do fundo (texto sobre a cor primária). */
export function corTextoSobre(corHex: string): string {
  const hex = corHex.replace("#", "");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminancia > 0.6 ? "#0F172A" : "#FFFFFF";
}

// ===== Cálculo de totais (espelho de PropostaBlocoJson.CalcularTotais) =====

export interface TotaisInvestimento {
  totalSetup: number;
  totalMensal: number;
  totalPrimeiroAno: number;
}

export function calcularTotaisInvestimento(
  bloco: BlocoInvestimento,
  opcionaisSelecionados: string[],
): TotaisInvestimento {
  let totalSetup = bloco.dados.setup.itens.reduce((sum, i) => sum + (i.valor || 0), 0);
  let totalMensal = bloco.dados.mensal.itens.reduce((sum, i) => sum + (i.valor || 0), 0);

  for (const opcional of bloco.dados.opcionais) {
    if (!opcionaisSelecionados.includes(opcional.id)) continue;
    if (opcional.tipoCobranca === "mensal") totalMensal += opcional.valor || 0;
    else totalSetup += opcional.valor || 0;
  }

  return { totalSetup, totalMensal, totalPrimeiroAno: totalSetup + 12 * totalMensal };
}

/** Bloco de investimento da proposta (ou null). */
export function encontrarBlocoInvestimento(blocos: Bloco[]): BlocoInvestimento | null {
  return (blocos.find((b) => b.tipo === "investimento") as BlocoInvestimento) ?? null;
}

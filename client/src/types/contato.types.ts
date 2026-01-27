// Contato Types - Based on backend Contato entity

export interface Contato {
  id: string;
  
  // Classificação
  tipoPessoa: 'PF' | 'PJ';
  tipoContato: 'cliente' | 'fornecedor' | 'ambos';
  categoriaContatoId?: string;
  
  // Identificação
  documento?: string; // CPF ou CNPJ
  nomeFantasia?: string;
  razaoSocial: string;
  dataFundacao?: string; // ISO date string
  inscricaoMunicipal?: string;
  inscricaoEstadual?: string;
  
  // Contato
  pessoaContato?: string;
  email?: string;
  telefone1?: string;
  telefone2?: string;
  telefone3?: string;
  
  // Endereço
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  
  // Extra
  observacoes?: string;
}

export interface CreateContatoRequest {
  tipoPessoa: 'PF' | 'PJ';
  tipoContato: 'cliente' | 'fornecedor' | 'ambos';
  categoriaContatoId?: string;
  documento?: string;
  nomeFantasia?: string;
  razaoSocial: string;
  dataFundacao?: string;
  inscricaoMunicipal?: string;
  inscricaoEstadual?: string;
  pessoaContato?: string;
  email?: string;
  telefone1?: string;
  telefone2?: string;
  telefone3?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  observacoes?: string;
}

export type UpdateContatoRequest = CreateContatoRequest;

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  errors?: string[];
  message?: string;
}

// UF options for select
export const UF_OPTIONS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
] as const;

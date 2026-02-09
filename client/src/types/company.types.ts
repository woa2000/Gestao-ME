export interface CompanyDto {
  id: string;
  nome: string;
  nomeFantasia?: string;
  cnpj: string;
  telefone?: string;
  emailFinanceiro?: string;
  
  // Endereço
  cep?: string;
  rua?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  
  // Mídia
  logoUrl?: string;
}

export interface UpdateCompanyRequest {
  nome: string;
  nomeFantasia?: string;
  telefone?: string;
  emailFinanceiro?: string;
  
  // Endereço
  cep?: string;
  rua?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
}

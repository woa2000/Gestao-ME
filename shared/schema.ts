import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal, date, uuid, foreignKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// --- Core ---

export const empresas = pgTable("empresas", {
  id: uuid("id").defaultRandom().primaryKey(),
  nome: text("nome").notNull(),
  cnpj: text("cnpj").notNull(),
  endereco: text("endereco"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  nome: text("nome").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clientes = pgTable("clientes", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  nome: text("nome").notNull(),
  documento: text("documento"), // CPF/CNPJ
  email: text("email"),
  telefone: text("telefone"),
  tipo: text("tipo").notNull().default("cliente"), // Cliente/Fornecedor
  endereco: text("endereco"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  nome: text("nome").notNull(),
  cor: text("cor").default("#000000"),
});

// --- Financeiro ---

export const contasBancarias = pgTable("contas_bancarias", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  nome: text("nome").notNull(),
  banco: text("banco").notNull(),
  agencia: text("agencia"),
  conta: text("conta"),
  saldoInicial: decimal("saldo_inicial").notNull().default("0"),
  dataSaldoInicial: date("data_saldo_inicial").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categorias = pgTable("categorias", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  nome: text("nome").notNull(),
  tipo: text("tipo").notNull(), // Receita/Despesa
});

export const centrosCusto = pgTable("centros_custo", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  nome: text("nome").notNull(),
});

export const lancamentos = pgTable("lancamentos", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  contaBancariaId: uuid("conta_bancaria_id").notNull().references(() => contasBancarias.id),
  categoriaId: uuid("categoria_id").notNull().references(() => categorias.id),
  centroCustoId: uuid("centro_custo_id").references(() => centrosCusto.id),
  clienteId: uuid("cliente_id").notNull().references(() => clientes.id),
  
  lancamentoPaiId: uuid("lancamento_pai_id"), // Auto-relacionamento (parcelas)
  
  descricao: text("descricao").notNull(),
  valor: decimal("valor").notNull(),
  dataVencimento: date("data_vencimento").notNull(),
  dataPagamento: date("data_pagamento"),
  status: text("status").notNull().default("Pendente"), // Pendente/Liquidado/Cancelado
  tipo: text("tipo").notNull(), // Receita/Despesa
  conciliado: boolean("conciliado").default(false),
  observacao: text("observacao"),
  
  // Link com CRM
  oportunidadeId: uuid("oportunidade_id"), //.references(() => oportunidades.id), // Circular dep handle below or keep loose
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => {
  return {
    parentReference: foreignKey({
      columns: [table.lancamentoPaiId],
      foreignColumns: [table.id],
      name: "fk_lancamento_pai"
    })
  }
});

// --- CRM ---

export const funis = pgTable("funis", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  nome: text("nome").notNull(),
  descricao: text("descricao"),
});

export const etapasFunil = pgTable("etapas_funil", {
  id: uuid("id").defaultRandom().primaryKey(),
  funilId: uuid("funil_id").notNull().references(() => funis.id),
  nome: text("nome").notNull(),
  ordem: integer("ordem").notNull(),
  probabilidadePadrao: integer("probabilidade_padrao").default(0),
});

export const oportunidades = pgTable("oportunidades", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  clienteId: uuid("cliente_id").notNull().references(() => clientes.id),
  etapaFunilId: uuid("etapa_funil_id").notNull().references(() => etapasFunil.id),
  
  titulo: text("titulo").notNull(),
  valorEstimado: decimal("valor_estimado"),
  dataFechamentoPrevista: date("data_fechamento_prevista"),
  probabilidade: integer("probabilidade"),
  status: text("status").notNull().default("Aberta"), // Aberta/Ganha/Perdida
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const propostas = pgTable("propostas", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  oportunidadeId: uuid("oportunidade_id").notNull().references(() => oportunidades.id),
  
  valor: decimal("valor"),
  status: text("status").default("Rascunho"),
  conteudo: jsonb("conteudo"), // Estrutura da proposta
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const interacoes = pgTable("interacoes", {
  id: uuid("id").defaultRandom().primaryKey(),
  empresaId: uuid("empresa_id").notNull().references(() => empresas.id),
  oportunidadeId: uuid("oportunidade_id").notNull().references(() => oportunidades.id),
  usuarioId: uuid("usuario_id").notNull().references(() => users.id),
  
  tipo: text("tipo").notNull(), // Nota/Ligacao/Email/Reuniao
  conteudo: text("conteudo").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Zod Schemas ---

export const insertEmpresaSchema = createInsertSchema(empresas);
export const insertUserSchema = createInsertSchema(users);
export const insertClienteSchema = createInsertSchema(clientes);
export const insertContaBancariaSchema = createInsertSchema(contasBancarias);
export const insertCategoriaSchema = createInsertSchema(categorias);
export const insertCentroCustoSchema = createInsertSchema(centrosCusto);
export const insertLancamentoSchema = createInsertSchema(lancamentos);
export const insertFunilSchema = createInsertSchema(funis);
export const insertEtapaFunilSchema = createInsertSchema(etapasFunil);
export const insertOportunidadeSchema = createInsertSchema(oportunidades);
export const insertPropostaSchema = createInsertSchema(propostas);
export const insertInteracaoSchema = createInsertSchema(interacoes);

export type Empresa = typeof empresas.$inferSelect;
export type User = typeof users.$inferSelect;
export type Cliente = typeof clientes.$inferSelect;
export type ContaBancaria = typeof contasBancarias.$inferSelect;
export type Categoria = typeof categorias.$inferSelect;
export type CentroCusto = typeof centrosCusto.$inferSelect;
export type Lancamento = typeof lancamentos.$inferSelect;
export type Funil = typeof funis.$inferSelect;
export type EtapaFunil = typeof etapasFunil.$inferSelect;
export type Oportunidade = typeof oportunidades.$inferSelect;
export type Proposta = typeof propostas.$inferSelect;
export type Interacao = typeof interacoes.$inferSelect;

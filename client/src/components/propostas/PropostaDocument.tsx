import { useEffect } from "react";
import { Check, Rocket } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBRL, formatDateBR } from "@/lib/format";
import {
  FONTES_TITULO,
  calcularTotaisInvestimento,
  corTextoSobre,
  normalizarEstilo,
  type PropostaEstilo,
  type Bloco,
  type BlocoCapa,
  type BlocoCronograma,
  type BlocoInvestimento,
  type BlocoObjetivos,
  type BlocoPorQueNos,
  type BlocoProximosPassos,
  type BlocoRodape,
  type BlocoSolucao,
  type BlocoSumarioExecutivo,
  type BlocoTermos,
} from "@/lib/propostaBlocks";
import type { EmpresaPublicaInfo } from "@/lib/publicApi";

/**
 * Render "documento" da proposta — fonte única usada pelo preview interno,
 * pela página pública e pela impressão (?print=1 / Baixar PDF). Qualquer
 * bloco novo renderizado aqui já aparece nos três contextos.
 */

export interface PropostaDocumentContexto {
  empresa?: EmpresaPublicaInfo | null;
  /** Título da proposta — exibido como manchete da capa (fallback: título do bloco). */
  tituloProposta?: string | null;
  /** Identidade visual (cores/fonte). Null/parcial → padrão do design system. */
  estilo?: Partial<PropostaEstilo> | null;
  /** Habilita os checkboxes de opcionais (página pública com proposta Enviada). */
  interativo: boolean;
  opcionaisSelecionados: string[];
  onToggleOpcional?: (id: string) => void;
}

interface PropostaDocumentProps {
  blocos: Bloco[];
  contexto: PropostaDocumentContexto;
  className?: string;
}

export function PropostaDocument({ blocos, contexto, className }: PropostaDocumentProps) {
  const visiveis = blocos.filter((b) => b.visivel);
  const estilo = normalizarEstilo(contexto.estilo);
  const fonte = FONTES_TITULO[estilo.fonteTitulos];

  // Fontes fora do bundle (ex.: Poppins) são carregadas sob demanda do Google Fonts.
  useEffect(() => {
    if (!fonte.googleFont) return;
    const id = `pp-font-${estilo.fonteTitulos}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${fonte.googleFont}&display=swap`;
    document.head.appendChild(link);
  }, [fonte.googleFont, estilo.fonteTitulos]);

  return (
    <div
      style={
        {
          "--pp-primary": estilo.corPrimaria,
          "--pp-accent": estilo.corDestaque,
          "--pp-on-primary": corTextoSobre(estilo.corPrimaria),
          // Consumida pela regra .pp-document h1..h4 do index.css.
          "--pp-font": fonte.css,
        } as React.CSSProperties
      }
      className={cn(
        "pp-document bg-white text-slate-800 rounded-xl shadow-lg overflow-hidden print:shadow-none print:rounded-none",
        className,
      )}
    >
      {visiveis.map((bloco) => (
        <BlocoRender key={bloco.id} bloco={bloco} contexto={contexto} />
      ))}
    </div>
  );
}

function BlocoRender({ bloco, contexto }: { bloco: Bloco; contexto: PropostaDocumentContexto }) {
  switch (bloco.tipo) {
    case "capa":
      return <CapaRender bloco={bloco} contexto={contexto} />;
    case "sumario_executivo":
      return <SumarioRender bloco={bloco} />;
    case "objetivos":
      return <ObjetivosRender bloco={bloco} />;
    case "solucao":
      return <SolucaoRender bloco={bloco} />;
    case "cronograma":
      return <CronogramaRender bloco={bloco} />;
    case "investimento":
      return <InvestimentoRender bloco={bloco} contexto={contexto} />;
    case "por_que_nos":
      return <PorQueNosRender bloco={bloco} />;
    case "proximos_passos":
      return <ProximosPassosRender bloco={bloco} />;
    case "termos":
      return <TermosRender bloco={bloco} />;
    case "rodape":
      return <RodapeRender bloco={bloco} contexto={contexto} />;
  }
}

// ===== Elementos comuns =====

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="px-8 sm:px-12 py-8 border-b border-slate-200 last:border-b-0 break-inside-avoid">
      <h2 className="font-heading text-xl font-bold text-[var(--pp-primary)] border-b-[3px] border-[var(--pp-accent)] pb-2 mb-5">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Paragrafos({ texto }: { texto: string }) {
  const paragrafos = texto.split(/\n\s*\n/).filter((p) => p.trim());
  return (
    <div className="space-y-3">
      {paragrafos.map((p, i) => (
        <p key={i} className="text-sm leading-relaxed whitespace-pre-line">
          {p.trim()}
        </p>
      ))}
    </div>
  );
}

function ListaMarcada({ itens }: { itens: string[] }) {
  return (
    <ul className="space-y-2.5">
      {itens.map((item, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed">
          <Check className="h-4 w-4 mt-0.5 shrink-0 text-[var(--pp-primary)]" />
          <span className="whitespace-pre-line">{item}</span>
        </li>
      ))}
    </ul>
  );
}

// ===== Blocos =====

function CapaRender({ bloco, contexto }: { bloco: BlocoCapa; contexto: PropostaDocumentContexto }) {
  const { dados, config } = bloco;
  const logoEmpresa = config.mostrarLogoEmpresa ? contexto.empresa?.logoUrl : null;
  const logoCliente = config.mostrarLogoCliente ? dados.clienteLogoUrl : null;

  return (
    <header className="bg-[var(--pp-primary)] text-[var(--pp-on-primary)] px-8 sm:px-12 py-12 text-center break-inside-avoid [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
      {(logoEmpresa || logoCliente) && (
        <div className="flex justify-center items-center gap-8 mb-8 flex-wrap">
          {logoEmpresa && (
            <img
              src={logoEmpresa}
              alt={contexto.empresa?.nomeFantasia ?? contexto.empresa?.nome ?? "Logo"}
              className="max-h-14 bg-white/95 p-2 rounded-md"
            />
          )}
          {logoCliente && (
            <img
              src={logoCliente}
              alt={dados.clienteNome || "Logo do cliente"}
              className="max-h-14 bg-white/95 p-2 rounded-md"
            />
          )}
        </div>
      )}

      <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
        {contexto.tituloProposta || bloco.titulo}
      </h1>
      {dados.subtitulo && <p className="mt-3 text-base opacity-90">{dados.subtitulo}</p>}

      <div className="mt-6 space-y-1 text-sm opacity-90">
        {dados.clienteNome && (
          <p>
            Preparado para <strong className="font-semibold">{dados.clienteNome}</strong>
          </p>
        )}
        {dados.preparadoPor && <p>Por {dados.preparadoPor}</p>}
        {dados.data && <p>Data: {formatDateBR(dados.data)}</p>}
        {dados.validadeDias != null && dados.validadeDias > 0 && (
          <p className="text-xs opacity-75">Proposta válida por {dados.validadeDias} dias</p>
        )}
      </div>
    </header>
  );
}

function SumarioRender({ bloco }: { bloco: BlocoSumarioExecutivo }) {
  return (
    <Secao titulo={bloco.titulo}>
      <Paragrafos texto={bloco.dados.texto} />
    </Secao>
  );
}

function ObjetivosRender({ bloco }: { bloco: BlocoObjetivos }) {
  return (
    <Secao titulo={bloco.titulo}>
      {bloco.dados.introducao && (
        <p className="text-sm leading-relaxed mb-4 whitespace-pre-line">{bloco.dados.introducao}</p>
      )}
      <ListaMarcada itens={bloco.dados.itens} />
    </Secao>
  );
}

function SolucaoRender({ bloco }: { bloco: BlocoSolucao }) {
  return (
    <Secao titulo={bloco.titulo}>
      {bloco.dados.introducao && (
        <p className="text-sm leading-relaxed mb-4 whitespace-pre-line">{bloco.dados.introducao}</p>
      )}
      {bloco.dados.componentes.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-t-2 border-[var(--pp-accent)] bg-slate-50 [print-color-adjust:exact]">
                <th className="text-left font-semibold text-[var(--pp-primary)] px-4 py-3">Componente</th>
                <th className="text-left font-semibold text-[var(--pp-primary)] px-4 py-3">
                  Descrição e Benefício
                </th>
              </tr>
            </thead>
            <tbody>
              {bloco.dados.componentes.map((c, i) => (
                <tr key={i} className="border-b border-slate-200 even:bg-slate-50/60">
                  <td className="px-4 py-3 font-semibold align-top whitespace-nowrap">{c.nome}</td>
                  <td className="px-4 py-3 align-top">
                    {c.descricao}
                    {c.beneficio && (
                      <>
                        {" "}
                        <strong className="font-semibold">Benefício:</strong> {c.beneficio}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Secao>
  );
}

function CronogramaRender({ bloco }: { bloco: BlocoCronograma }) {
  const fases = bloco.dados.fases;
  return (
    <Secao titulo={bloco.titulo}>
      <div className="space-y-5">
        {fases.map((fase, i) => {
          const ultima = i === fases.length - 1;
          return (
            <div key={i} className="relative flex gap-4 break-inside-avoid">
              {!ultima && (
                <div className="absolute left-5 top-11 bottom-[-20px] w-0.5 bg-gradient-to-b from-[var(--pp-accent)] to-slate-200" />
              )}
              <div
                className={cn(
                  "h-10 w-10 rounded-full flex items-center justify-center shrink-0 font-bold text-sm z-10 [print-color-adjust:exact]",
                  ultima ? "bg-green-600 text-white" : "bg-[var(--pp-primary)] text-[var(--pp-on-primary)]",
                )}
              >
                {ultima ? <Rocket className="h-4 w-4" /> : i + 1}
              </div>
              <div
                className={cn(
                  "flex-1 border border-slate-200 border-l-4 rounded-lg p-4",
                  ultima ? "border-l-green-600" : "border-l-accent",
                )}
              >
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h4 className="font-heading font-semibold text-[var(--pp-primary)]">{fase.nome}</h4>
                  {fase.duracao && (
                    <span className="text-xs font-medium bg-amber-50 text-[var(--pp-primary)] px-3 py-1 rounded-full [print-color-adjust:exact]">
                      {fase.duracao}
                    </span>
                  )}
                </div>
                {fase.descricao && (
                  <p className="text-sm mt-2 leading-relaxed whitespace-pre-line">{fase.descricao}</p>
                )}
                {fase.entregas.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {fase.entregas.map((entrega, j) => (
                      <li key={j} className="text-xs text-slate-600 flex gap-1.5">
                        <Check className="h-3 w-3 mt-0.5 shrink-0 text-green-600" />
                        {entrega}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Secao>
  );
}

function TabelaValores({
  titulo,
  itens,
}: {
  titulo: string;
  itens: { descricao: string; valor: number }[];
}) {
  if (itens.length === 0) return null;
  return (
    <div className="mt-5 first:mt-0">
      <h3 className="font-heading text-sm font-semibold text-[var(--pp-primary)] mb-2">{titulo}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-t-2 border-[var(--pp-accent)] bg-slate-50 [print-color-adjust:exact]">
              <th className="text-left font-semibold text-[var(--pp-primary)] px-4 py-2.5">Item</th>
              <th className="text-right font-semibold text-[var(--pp-primary)] px-4 py-2.5 w-40">Valor</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item, i) => (
              <tr key={i} className="border-b border-slate-200 even:bg-slate-50/60">
                <td className="px-4 py-2.5">{item.descricao}</td>
                <td className="px-4 py-2.5 text-right font-semibold whitespace-nowrap">
                  {formatBRL(item.valor || 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InvestimentoRender({
  bloco,
  contexto,
}: {
  bloco: BlocoInvestimento;
  contexto: PropostaDocumentContexto;
}) {
  const { dados } = bloco;
  const selecionados = contexto.opcionaisSelecionados;
  const totais = calcularTotaisInvestimento(bloco, selecionados);
  const opcionaisSetup = dados.opcionais
    .filter((o) => o.tipoCobranca === "unico" && selecionados.includes(o.id))
    .reduce((sum, o) => sum + (o.valor || 0), 0);
  const opcionaisMensal = dados.opcionais
    .filter((o) => o.tipoCobranca === "mensal" && selecionados.includes(o.id))
    .reduce((sum, o) => sum + (o.valor || 0), 0);
  const baseSetup = dados.setup.itens.reduce((sum, i) => sum + (i.valor || 0), 0);
  const baseMensal = dados.mensal.itens.reduce((sum, i) => sum + (i.valor || 0), 0);

  return (
    <Secao titulo={bloco.titulo}>
      <TabelaValores titulo="Investimento Inicial (Setup)" itens={dados.setup.itens} />
      <TabelaValores titulo="Investimento Mensal Recorrente" itens={dados.mensal.itens} />

      {dados.opcionais.length > 0 && (
        <div className="mt-5">
          <h3 className="font-heading text-sm font-semibold text-[var(--pp-primary)] mb-1">
            Módulos Opcionais de Expansão
          </h3>
          {contexto.interativo && (
            <p className="text-xs text-slate-500 mb-2">
              Marque os módulos desejados — os totais são recalculados automaticamente.
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-t-2 border-[var(--pp-accent)] bg-slate-50 [print-color-adjust:exact]">
                  <th className="w-12 px-3 py-2.5" aria-label="Selecionar" />
                  <th className="text-left font-semibold text-[var(--pp-primary)] px-4 py-2.5">Módulo</th>
                  <th className="text-left font-semibold text-[var(--pp-primary)] px-4 py-2.5 w-24">Tipo</th>
                  <th className="text-right font-semibold text-[var(--pp-primary)] px-4 py-2.5 w-36">Valor</th>
                </tr>
              </thead>
              <tbody>
                {dados.opcionais.map((opcional) => {
                  const marcado = selecionados.includes(opcional.id);
                  return (
                    <tr
                      key={opcional.id}
                      className={cn(
                        "border-b border-slate-200",
                        contexto.interativo && "cursor-pointer hover:bg-slate-50",
                        !marcado && "opacity-60",
                      )}
                      onClick={
                        contexto.interativo
                          ? () => contexto.onToggleOpcional?.(opcional.id)
                          : undefined
                      }
                    >
                      <td className="px-3 py-3 text-center align-top">
                        {contexto.interativo ? (
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-[var(--pp-primary)] cursor-pointer"
                            checked={marcado}
                            onChange={() => contexto.onToggleOpcional?.(opcional.id)}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Selecionar ${opcional.nome}`}
                          />
                        ) : (
                          <span className="text-sm font-bold text-[var(--pp-primary)]">
                            {marcado ? "✓" : "–"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold">{opcional.nome}</span>
                        {opcional.descricao && (
                          <p className="text-xs text-slate-500 mt-0.5">{opcional.descricao}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span className="text-[10px] font-semibold uppercase tracking-wide bg-[var(--pp-primary)] text-[var(--pp-on-primary)] px-2 py-0.5 rounded-full [print-color-adjust:exact]">
                          {opcional.tipoCobranca === "mensal" ? "Mensal" : "Único"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold whitespace-nowrap align-top">
                        {formatBRL(opcional.valor || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Resumo */}
      <div className="mt-6 rounded-xl border-2 border-[var(--pp-accent)] p-5 break-inside-avoid">
        <h3 className="font-heading text-base font-bold text-[var(--pp-primary)] text-center mb-4">
          Resumo do Investimento
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 p-4">
            <h4 className="font-heading text-sm font-semibold text-[var(--pp-primary)] border-b-2 border-[var(--pp-accent)] pb-1.5 mb-3">
              Investimento Único (Setup)
            </h4>
            <div className="flex justify-between text-sm py-1">
              <span>Base:</span>
              <span className="font-semibold text-[var(--pp-primary)]">{formatBRL(baseSetup)}</span>
            </div>
            {opcionaisSetup > 0 && (
              <div className="flex justify-between text-sm py-1">
                <span>Módulos adicionais:</span>
                <span className="font-semibold text-[var(--pp-primary)]">{formatBRL(opcionaisSetup)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 mt-2 border-t border-slate-200">
              <span className="font-semibold text-sm">Total inicial:</span>
              <span className="font-bold text-green-700">{formatBRL(totais.totalSetup)}</span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <h4 className="font-heading text-sm font-semibold text-[var(--pp-primary)] border-b-2 border-[var(--pp-accent)] pb-1.5 mb-3">
              Investimento Mensal
            </h4>
            <div className="flex justify-between text-sm py-1">
              <span>Base:</span>
              <span className="font-semibold text-[var(--pp-primary)]">{formatBRL(baseMensal)}</span>
            </div>
            {opcionaisMensal > 0 && (
              <div className="flex justify-between text-sm py-1">
                <span>Módulos opcionais:</span>
                <span className="font-semibold text-[var(--pp-primary)]">{formatBRL(opcionaisMensal)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 mt-2 border-t border-slate-200">
              <span className="font-semibold text-sm">Total mensal:</span>
              <span className="font-bold text-green-700">{formatBRL(totais.totalMensal)}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 bg-[var(--pp-primary)] text-[var(--pp-on-primary)] rounded-lg p-4 text-center [print-color-adjust:exact]">
          <h4 className="font-heading text-sm font-semibold mb-2">
            Investimento Total do Primeiro Ano
          </h4>
          <p className="flex justify-center items-center gap-2 flex-wrap text-sm">
            <span className="bg-white/10 px-3 py-1 rounded-md">
              Único: {formatBRL(totais.totalSetup)}
            </span>
            <span className="font-bold">+</span>
            <span className="bg-white/10 px-3 py-1 rounded-md">
              Mensal × 12: {formatBRL(totais.totalMensal * 12)}
            </span>
            <span className="font-bold">=</span>
            <span className="bg-white/20 px-4 py-1.5 rounded-md font-bold text-base">
              {formatBRL(totais.totalPrimeiroAno)}
            </span>
          </p>
        </div>
      </div>

      {dados.observacoes && (
        <p className="text-xs text-slate-500 mt-3 whitespace-pre-line">{dados.observacoes}</p>
      )}
    </Secao>
  );
}

function PorQueNosRender({ bloco }: { bloco: BlocoPorQueNos }) {
  return (
    <Secao titulo={bloco.titulo}>
      {bloco.dados.texto && (
        <div className="mb-4">
          <Paragrafos texto={bloco.dados.texto} />
        </div>
      )}
      <ListaMarcada itens={bloco.dados.itens} />
    </Secao>
  );
}

function ProximosPassosRender({ bloco }: { bloco: BlocoProximosPassos }) {
  return (
    <Secao titulo={bloco.titulo}>
      <ol className="space-y-2.5 list-none counter-reset-none">
        {bloco.dados.itens.map((item, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed">
            <span className="h-6 w-6 rounded-full bg-[var(--pp-primary)] text-[var(--pp-on-primary)] flex items-center justify-center text-xs font-bold shrink-0 [print-color-adjust:exact]">
              {i + 1}
            </span>
            <span className="whitespace-pre-line pt-0.5">{item}</span>
          </li>
        ))}
      </ol>
    </Secao>
  );
}

function TermosRender({ bloco }: { bloco: BlocoTermos }) {
  return (
    <Secao titulo={bloco.titulo}>
      <Paragrafos texto={bloco.dados.texto} />
    </Secao>
  );
}

function RodapeRender({
  bloco,
  contexto,
}: {
  bloco: BlocoRodape;
  contexto: PropostaDocumentContexto;
}) {
  const { dados, config } = bloco;
  const empresa = contexto.empresa;
  const usarEmpresa = config.usarDadosEmpresa && empresa;

  const nome = usarEmpresa ? (empresa.nomeFantasia ?? empresa.nome) : dados.nomeEmpresa;
  const cnpj = usarEmpresa ? empresa.cnpj : dados.cnpj;
  const endereco = usarEmpresa ? empresa.endereco : dados.endereco;
  const email = usarEmpresa ? empresa.email : dados.email;
  const telefone = usarEmpresa ? empresa.telefone : dados.telefone;
  const site = dados.site;

  return (
    <footer className="bg-slate-800 text-slate-200 text-center px-8 py-6 text-sm space-y-1 [print-color-adjust:exact]">
      {nome && <p className="font-semibold">{nome}</p>}
      {cnpj && <p className="text-xs text-slate-400">CNPJ: {cnpj}</p>}
      {endereco && <p className="text-xs">{endereco}</p>}
      {(telefone || email || site) && (
        <p className="text-xs space-x-2">
          {telefone && <span>{telefone}</span>}
          {telefone && (email || site) && <span>|</span>}
          {email && <span>{email}</span>}
          {email && site && <span>|</span>}
          {site && <span>{site}</span>}
        </p>
      )}
    </footer>
  );
}

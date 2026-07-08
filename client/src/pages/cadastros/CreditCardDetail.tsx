import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { useQuery } from "@tanstack/react-query";
import { cartaoApi, CartaoCredito, FaturaCartao } from "@/lib/cartaoApi";
import { Transaction } from "@/lib/transactionsApi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  CreditCard,
  Calendar,
  ChevronDown,
  ChevronRight,
  Loader2,
  Receipt,
  TrendingDown,
  TrendingUp,
  LockOpen,
  Lock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function formatRef(ref: string): string {
  const [year, month] = ref.split("-");
  return `${monthNames[parseInt(month) - 1]}/${year}`;
}

function formatDate(iso: string): string {
  const d = new Date(iso + (iso.length === 10 ? "T12:00:00" : ""));
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

// ── Status derivation ─────────────────────────────────────────────────────────

type FaturaStatus = "aberta" | "fechada" | "paga" | "vencida";

function deriveFaturaStatus(fatura: FaturaCartao): FaturaStatus {
  if (fatura.isAberta) return "aberta";
  if (fatura.status === "Pago" || fatura.status === "Recebido") return "paga";
  const today = new Date().toISOString().split("T")[0];
  if (fatura.dataVencimento < today) return "vencida";
  return "fechada";
}

interface StatusCfg {
  label: string;
  badgeClass: string;
  icon: React.ReactNode;
}

function getStatusCfg(s: FaturaStatus): StatusCfg {
  switch (s) {
    case "aberta":   return { label: "Aberta",               badgeClass: "text-blue-700 bg-blue-50 border-blue-200",   icon: <LockOpen className="h-3 w-3" /> };
    case "fechada":  return { label: "Aguard. Pagamento",    badgeClass: "text-amber-700 bg-amber-50 border-amber-200", icon: <Lock className="h-3 w-3" /> };
    case "paga":     return { label: "Paga",                 badgeClass: "text-green-700 bg-green-50 border-green-200", icon: <CheckCircle2 className="h-3 w-3" /> };
    case "vencida":  return { label: "Vencida",              badgeClass: "text-red-700 bg-red-50 border-red-200",       icon: <AlertCircle className="h-3 w-3" /> };
  }
}

// ── Status filter tabs ────────────────────────────────────────────────────────

type FilterStatus = "" | "aberta" | "fechada" | "paga" | "vencida";

const statusFilters: { value: FilterStatus; label: string }[] = [
  { value: "",        label: "Todas"    },
  { value: "aberta",  label: "Aberta"   },
  { value: "fechada", label: "Fechadas" },
  { value: "paga",    label: "Pagas"    },
  { value: "vencida", label: "Vencidas" },
];

// ── Purchases table ───────────────────────────────────────────────────────────

function ComprasTable({ cartaoId, faturaRef }: { cartaoId: string; faturaRef: string }) {
  const { data: compras, isLoading } = useQuery<Transaction[]>({
    queryKey: ["compras", cartaoId, faturaRef],
    queryFn: () => cartaoApi.getCompras(cartaoId, faturaRef),
  });

  if (isLoading)
    return (
      <div className="flex items-center gap-2 px-5 py-6 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Carregando compras...
      </div>
    );

  if (!compras || compras.length === 0)
    return (
      <p className="px-5 py-6 text-sm text-muted-foreground italic">
        Nenhuma compra registrada nesta fatura.
      </p>
    );

  return (
    <Table>
      <TableHeader className="bg-secondary/50">
        <TableRow>
          <TableHead className="pl-14">Descrição</TableHead>
          <TableHead>Categoria</TableHead>
          <TableHead>Data</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right pr-5">Valor</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {compras.map((c) => (
          <TableRow key={c.id} className="hover:bg-secondary/30 transition-colors">
            <TableCell className="pl-14">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
                <span className="font-medium text-sm">{c.descricao}</span>
              </div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">{c.categoriaNome || "—"}</TableCell>
            <TableCell className="text-sm text-muted-foreground">{formatDate(c.dataVencimento)}</TableCell>
            <TableCell>
              <Badge
                variant="outline"
                className={cn(
                  "text-xs",
                  c.status === "Pago" || c.status === "Recebido"
                    ? "text-green-700 bg-green-50 border-green-200"
                    : "text-amber-700 bg-amber-50 border-amber-200"
                )}
              >
                {c.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right font-semibold text-red-600 pr-5">{fmt(c.valor)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// ── Fatura Row ────────────────────────────────────────────────────────────────

function FaturaRow({
  fatura,
  cartaoId,
  defaultExpanded = false,
}: {
  fatura: FaturaCartao;
  cartaoId: string;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const s = deriveFaturaStatus(fatura);
  const cfg = getStatusCfg(s);
  const isOverdue = s === "vencida";

  return (
    <>
      <TableRow
        className={cn(
          "hover:bg-secondary/30 transition-all duration-150 cursor-pointer group",
          expanded && "bg-secondary/20",
          isOverdue && "bg-red-50/40 hover:bg-red-50/60 dark:bg-red-950/20"
        )}
        onClick={() => setExpanded((v) => !v)}
      >
        <TableCell className="w-[48px] pl-4">
          <span className="text-muted-foreground group-hover:text-foreground transition-colors">
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </span>
        </TableCell>
        <TableCell className="font-medium">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "h-8 w-8 rounded-full flex items-center justify-center border shrink-0",
                s === "aberta"  ? "bg-blue-50 border-blue-100 text-blue-600"   :
                s === "paga"    ? "bg-green-50 border-green-100 text-green-600" :
                s === "vencida" ? "bg-red-50 border-red-100 text-red-600"       :
                                  "bg-amber-50 border-amber-100 text-amber-600"
              )}
            >
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold">{formatRef(fatura.faturaReferencia)}</p>
              {s === "aberta" && <p className="text-xs text-blue-600 font-medium">Período atual</p>}
            </div>
          </div>
        </TableCell>
        <TableCell>
          <Badge variant="outline" className={cn("flex items-center gap-1 text-xs w-fit", cfg.badgeClass)}>
            {cfg.icon}{cfg.label}
          </Badge>
        </TableCell>
        <TableCell className="text-muted-foreground text-sm">
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(fatura.dataVencimento)}
          </div>
        </TableCell>
        <TableCell className="text-muted-foreground text-sm">
          {fatura.numeroCompras} {fatura.numeroCompras === 1 ? "compra" : "compras"}
        </TableCell>
        <TableCell className="text-right font-bold text-lg tabular-nums pr-4">
          <span className={fatura.valor > 0 ? "text-red-600" : "text-muted-foreground"}>
            {fmt(fatura.valor)}
          </span>
        </TableCell>
      </TableRow>
      {expanded && (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={6} className="p-0 border-b border-border/40">
            <div className="bg-secondary/10 border-t border-border/40">
              <ComprasTable cartaoId={cartaoId} faturaRef={fatura.faturaReferencia} />
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function CreditCardDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("");

  const { data: cartao, isLoading: loadingCard } = useQuery<CartaoCredito>({
    queryKey: ["cartoes", id],
    queryFn: () => cartaoApi.getById(id!),
    enabled: !!id,
  });

  const { data: faturas = [], isLoading: loadingFaturas } = useQuery<FaturaCartao[]>({
    queryKey: ["faturas", id],
    queryFn: () => cartaoApi.getFaturas(id!),
    enabled: !!id,
  });

  if (loadingCard) {
    return (
      <MainLayout title="Faturas">
        <PageContainer>
          <div className="flex items-center justify-center py-32 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin mr-2" /> Carregando...
          </div>
        </PageContainer>
      </MainLayout>
    );
  }

  if (!cartao) {
    return (
      <MainLayout title="Faturas">
        <PageContainer>
          <p className="text-muted-foreground py-20 text-center">Cartão não encontrado.</p>
        </PageContainer>
      </MainLayout>
    );
  }

  const faturaAberta = faturas.find((f) => f.isAberta);
  const faturasFechadas = faturas.filter((f) => !f.isAberta);
  const totalHistorico = faturasFechadas.reduce((acc, f) => acc + f.valor, 0);
  const mediaFaturas = faturasFechadas.length > 0 ? totalHistorico / faturasFechadas.length : 0;
  const limiteUsadoPct =
    cartao.limite > 0 ? Math.min(100, ((faturaAberta?.valor ?? 0) / cartao.limite) * 100) : 0;

  const filteredFaturas = filterStatus
    ? faturas.filter((f) => deriveFaturaStatus(f) === filterStatus)
    : faturas;
  const filteredAberta = filteredFaturas.find((f) => f.isAberta);
  const filteredFechadas = filteredFaturas.filter((f) => !f.isAberta);

  return (
    <MainLayout title={`${cartao.nome} — Faturas`}>
      <PageContainer className="max-w-7xl">

        <PageHeader
          title={cartao.nome}
          description={[
            cartao.bandeira ?? "Outros",
            cartao.contaBancariaNome,
            `Corte dia ${cartao.diaCorte}`,
            `Venc. dia ${cartao.diaVencimento}`,
            `Limite ${fmt(cartao.limite)}`,
          ].join("  ·  ")}
        >
          <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate("/credit-cards")}>
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>
        </PageHeader>

        {/* ── Stats ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Fatura Aberta */}
          <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 shrink-0">
              <LockOpen className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-medium">Fatura Aberta</p>
              <p className="text-lg font-bold tabular-nums text-red-600">{fmt(faturaAberta?.valor ?? 0)}</p>
              <div className="mt-1.5 h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    limiteUsadoPct >= 90 ? "bg-red-500" : limiteUsadoPct >= 70 ? "bg-amber-400" : "bg-blue-500"
                  )}
                  style={{ width: `${limiteUsadoPct}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {limiteUsadoPct.toFixed(0)}% — {fmt(cartao.limite - (faturaAberta?.valor ?? 0))} disponível
              </p>
            </div>
          </div>

          {/* Total Histórico */}
          <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground shrink-0">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total Histórico</p>
              <p className="text-lg font-bold tabular-nums">{fmt(totalHistorico)}</p>
              <p className="text-xs text-muted-foreground">
                {faturasFechadas.length} fatura{faturasFechadas.length !== 1 ? "s" : ""} fechada{faturasFechadas.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {/* Média Mensal — featured */}
          <div
            className={cn(
              "p-4 rounded-xl border-2 flex items-center gap-4 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-default",
              mediaFaturas > cartao.limite * 0.7
                ? "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
                : "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800"
            )}
          >
            <div
              className={cn(
                "h-12 w-12 rounded-full flex items-center justify-center shrink-0",
                mediaFaturas > cartao.limite * 0.7 ? "bg-red-200 text-red-800" : "bg-green-200 text-green-800"
              )}
            >
              {mediaFaturas > cartao.limite * 0.7
                ? <TrendingUp className="h-6 w-6" />
                : <TrendingDown className="h-6 w-6" />}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Média Mensal</p>
              <p className={cn(
                "text-2xl font-bold tabular-nums mt-0.5",
                mediaFaturas > cartao.limite * 0.7 ? "text-red-700" : "text-green-700"
              )}>
                {fmt(mediaFaturas)}
              </p>
            </div>
          </div>
        </div>

        {/* ── Table container ── */}
        <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">

          {/* Filter bar */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Histórico de Faturas</p>
                <p className="text-xs text-muted-foreground">
                  {faturas.length} fatura{faturas.length !== 1 ? "s" : ""} no total
                </p>
              </div>
            </div>
            <div className="flex rounded-lg overflow-hidden border border-border/50 text-xs">
              {statusFilters.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilterStatus(value)}
                  className={cn(
                    "px-3 py-1.5 font-medium transition-colors",
                    filterStatus === value
                      ? value === "aberta"  ? "bg-blue-600 text-white"
                      : value === "paga"    ? "bg-green-600 text-white"
                      : value === "vencida" ? "bg-red-600 text-white"
                      : value === "fechada" ? "bg-amber-500 text-white"
                      :                       "bg-primary text-primary-foreground"
                      : "hover:bg-muted/50 text-muted-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          {loadingFaturas ? (
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="w-[48px] pl-4" />
                  <TableHead>Período</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Compras</TableHead>
                  <TableHead className="text-right pr-4">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="pl-4"><div className="h-4 w-4 rounded bg-muted animate-pulse" /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-muted animate-pulse shrink-0" />
                        <div className="h-3.5 rounded bg-muted animate-pulse w-20" />
                      </div>
                    </TableCell>
                    <TableCell><div className="h-5 rounded-full bg-muted animate-pulse w-16" /></TableCell>
                    <TableCell><div className="h-3.5 rounded bg-muted animate-pulse w-24" /></TableCell>
                    <TableCell><div className="h-3.5 rounded bg-muted animate-pulse w-16" /></TableCell>
                    <TableCell className="text-right pr-4"><div className="h-3.5 rounded bg-muted animate-pulse w-20 ml-auto" /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : filteredFaturas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
              <Receipt className="h-12 w-12 mb-4 opacity-25" />
              <p className="font-medium">Nenhuma fatura encontrada</p>
              <p className="text-sm mt-1">
                {filterStatus
                  ? "Tente remover o filtro de status."
                  : "As faturas aparecem assim que lançamentos forem registrados neste cartão."}
              </p>
              {filterStatus && (
                <button
                  type="button"
                  onClick={() => setFilterStatus("")}
                  className="mt-3 text-sm text-primary underline underline-offset-2 hover:opacity-80 transition-opacity"
                >
                  Ver todas as faturas
                </button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="w-[48px] pl-4" />
                  <TableHead>Período</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Compras</TableHead>
                  <TableHead className="text-right pr-4">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAberta && (
                  <>
                    <TableRow className="bg-blue-50/50 hover:bg-blue-50/50 dark:bg-blue-950/20 border-b border-border/30">
                      <TableCell colSpan={6} className="py-2 pl-4 pr-4">
                        <div className="flex items-center gap-2">
                          <LockOpen className="h-3.5 w-3.5 text-blue-600" />
                          <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Fatura Aberta</span>
                        </div>
                      </TableCell>
                    </TableRow>
                    <FaturaRow fatura={filteredAberta} cartaoId={id!} defaultExpanded />
                  </>
                )}
                {filteredFechadas.length > 0 && (
                  <>
                    <TableRow className="bg-muted/30 hover:bg-muted/30 border-b border-border/30">
                      <TableCell colSpan={6} className="py-2 pl-4 pr-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Histórico de Faturas</span>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            Total:{" "}
                            <span className="font-semibold text-foreground">
                              {fmt(filteredFechadas.reduce((s, f) => s + f.valor, 0))}
                            </span>
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                    {filteredFechadas.map((f) => (
                      <FaturaRow key={f.faturaReferencia} fatura={f} cartaoId={id!} />
                    ))}
                  </>
                )}
              </TableBody>
            </Table>
          )}
        </div>

      </PageContainer>
    </MainLayout>
  );
}


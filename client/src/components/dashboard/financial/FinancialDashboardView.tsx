import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { CashFlowChart } from "@/components/dashboard/CashFlowChart";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  Plus,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { dashboardApi } from "@/lib/dashboardApi";
import { formatBRL } from "@/lib/format";

/**
 * RF-072 — Dashboard Executivo: Saldo Hoje, A Receber, A Pagar e Projeção D+30
 * (real + pendente + pipeline ponderado), com gráfico Realizado vs Projetado.
 */
export function FinancialDashboardView() {
  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ["dashboard-financial-summary"],
    queryFn: dashboardApi.getFinancialSummary,
  });

  const { data: cashFlow = [], isLoading: loadingCashFlow } = useQuery({
    queryKey: ["dashboard-cash-flow"],
    queryFn: () => {
      const start = new Date();
      const end = new Date();
      end.setDate(end.getDate() + 30);
      return dashboardApi.getCashFlow(start, end);
    },
  });

  if (loadingSummary || !summary) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      {/* Cards executivos (RF-072) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Saldo Hoje"
          value={formatBRL(summary.totalBalance)}
          icon={Wallet}
          variant="dark"
        />
        <MetricCard
          title="A Receber (30d)"
          value={formatBRL(summary.receivablesNext30)}
          icon={ArrowDownLeft}
        />
        <MetricCard
          title="A Pagar (30d)"
          value={formatBRL(summary.payablesNext30)}
          icon={ArrowUpRight}
        />
        <MetricCard
          title="Projeção D+30"
          value={formatBRL(summary.projectionD30)}
          subtitle={
            summary.pipelineWeightedNext30 > 0
              ? `Inclui ${formatBRL(summary.pipelineWeightedNext30)} do pipeline`
              : undefined
          }
          icon={TrendingUp}
          trend={{
            value:
              summary.totalBalance !== 0
                ? Math.round(
                    ((summary.projectionD30 - summary.totalBalance) /
                      Math.abs(summary.totalBalance)) *
                      100,
                  )
                : 0,
            isPositive: summary.projectionD30 >= summary.totalBalance,
            label: "vs saldo",
          }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Gráfico de projeção */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-3xl p-8 border border-border/50 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold font-heading flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-accent" />
                  Projeção de Caixa — Próximos 30 dias
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Realizado vs Projetado (pendentes + pipeline ponderado)
                </p>
              </div>
            </div>

            {loadingCashFlow ? (
              <div className="h-[300px] flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : (
              <CashFlowChart data={cashFlow} />
            )}
          </div>

          {/* Alerta de contas vencidas */}
          {summary.overdueBillsCount > 0 && (
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-3xl p-6 flex items-start gap-4">
              <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl text-red-600 dark:text-red-400">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold font-heading text-red-900 dark:text-red-100">
                  Contas Vencidas ({summary.overdueBillsCount})
                </h4>
                <p className="text-red-700 dark:text-red-300/80 text-sm mt-1">
                  Total em atraso: <strong>{formatBRL(summary.overdueBillsValue)}</strong>
                </p>
                <Link href="/accounts-payable">
                  <Button
                    variant="link"
                    className="px-0 text-red-600 dark:text-red-400 font-semibold h-auto mt-2"
                  >
                    Resolver Agora &rarr;
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Últimas transações */}
        <div className="space-y-6">
          <div className="bg-card rounded-3xl p-6 border border-border/50 shadow-sm h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold font-heading">Últimas Transações</h3>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-secondary">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <RecentTransactions />

            <Link href="/extrato">
              <Button
                variant="outline"
                className="w-full mt-6 rounded-xl border-dashed border-2 hover:bg-secondary hover:border-secondary-foreground/20"
              >
                Ver Extrato Completo
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

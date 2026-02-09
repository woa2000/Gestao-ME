import { MetricCard } from "@/components/dashboard/MetricCard";
import { CashFlowChart } from "@/components/dashboard/CashFlowChart";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { Button } from "@/components/ui/button";
import { Wallet, ArrowUpRight, ArrowDownLeft, TrendingUp, Plus, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";

// Types matching backend DTO
interface FinancialSummary {
  totalBalance: number;
  receivablesToday: number;
  payablesToday: number;
  overdueBillsValue: number;
  overdueBillsCount: number;
}

export function FinancialDashboardView() {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);

  // Mock fetch for now until API is connected
  useEffect(() => {
    // In real implementation: fetch('/api/dashboard/financial/summary')...
    setSummary({
      totalBalance: 142350.00,
      receivablesToday: 45200.00,
      payablesToday: 22150.00,
      overdueBillsValue: 1500.00,
      overdueBillsCount: 2
    });
  }, []);

  if (!summary) return <div>Carregando...</div>;

  return (
    <>
      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard 
          title="Saldo Total" 
          value={`R$ ${summary.totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={Wallet}
          variant="dark"
          className="col-span-1 md:col-span-2"
          trend={{ value: 12, isPositive: true, label: "vs mês anterior" }}
        />
        <MetricCard 
          title="Entradas Hoje" 
          value={`R$ ${summary.receivablesToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={ArrowDownLeft}
          trend={{ value: 8, isPositive: true, label: "vs média diária" }}
        />
        <MetricCard 
          title="Saídas Hoje" 
          value={`R$ ${summary.payablesToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={ArrowUpRight}
          trend={{ value: 2, isPositive: false, label: "dentro do previsto" }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-3xl p-8 border border-border/50 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold font-heading flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-accent" />
                  Projeção de Caixa
                </h3>
                <p className="text-sm text-muted-foreground mt-1">Realizado vs Projetado</p>
              </div>
              <div className="flex gap-2">
                <select className="bg-secondary border-none text-sm rounded-lg px-3 py-2 outline-none cursor-pointer hover:bg-secondary/80 transition-colors">
                  <option>Este Mês</option>
                  <option>Próximos 30 dias</option>
                </select>
              </div>
            </div>
            
            <CashFlowChart />
          </div>
          
          {/* Quick Actions / Operational Lists */}
          <div className="grid grid-cols-1 gap-6">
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
                    Total em atraso: <strong>R$ {summary.overdueBillsValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                  </p>
                  <Button variant="link" className="px-0 text-red-600 dark:text-red-400 font-semibold h-auto mt-2">
                    Resolver Agora &rarr;
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Recent Transactions */}
        <div className="space-y-6">
          <div className="bg-card rounded-3xl p-6 border border-border/50 shadow-sm h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold font-heading">Últimas Transações</h3>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-secondary">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            <RecentTransactions />
            
            <Button variant="outline" className="w-full mt-6 rounded-xl border-dashed border-2 hover:bg-secondary hover:border-secondary-foreground/20">
              Ver Extrato Completo
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

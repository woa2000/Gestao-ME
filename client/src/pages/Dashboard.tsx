import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer } from "@/components/layout/PageLayout";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { CashFlowChart } from "@/components/dashboard/CashFlowChart";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { Button } from "@/components/ui/button";
import { Wallet, ArrowUpRight, ArrowDownLeft, TrendingUp, Plus } from "lucide-react";

export default function Dashboard() {
  return (
    <MainLayout title="Fluxo de Caixa">
      <PageContainer>
        {/* Top Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard 
            title="Saldo Total" 
            value="R$ 142.350,00" 
            icon={Wallet}
            variant="dark"
            className="col-span-1 md:col-span-2"
            trend={{ value: 12, isPositive: true, label: "vs mês anterior" }}
          />
          <MetricCard 
            title="Entradas Previstas" 
            value="R$ 45.200,00" 
            icon={ArrowDownLeft}
            trend={{ value: 8, isPositive: true, label: "vs mês anterior" }}
          />
          <MetricCard 
            title="Saídas Previstas" 
            value="R$ 22.150,00" 
            icon={ArrowUpRight}
            trend={{ value: 2, isPositive: false, label: "acima da média" }}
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
                    Projeção de Caixa (30 Dias)
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">Realizado vs Projetado (inclui pipeline)</p>
                </div>
                <div className="flex gap-2">
                  <select className="bg-secondary border-none text-sm rounded-lg px-3 py-2 outline-none cursor-pointer hover:bg-secondary/80 transition-colors">
                    <option>Últimos 30 dias</option>
                    <option>Este Mês</option>
                    <option>Próximos 30 dias</option>
                  </select>
                </div>
              </div>
              
              <CashFlowChart />
            </div>
            
            {/* Quick Actions / Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-primary to-primary/90 rounded-3xl p-8 text-primary-foreground relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-3xl group-hover:bg-accent/30 transition-all" />
                <h4 className="text-lg font-bold font-heading mb-2">Gap de Caixa Detectado</h4>
                <p className="text-primary-foreground/70 text-sm mb-6">
                  Projeção indica saldo negativo no dia 15/12. Considere antecipar recebíveis.
                </p>
                <Button variant="secondary" className="bg-white text-primary hover:bg-accent hover:text-primary-foreground border-none">
                  Ver Detalhes
                </Button>
              </div>

              <div className="bg-accent rounded-3xl p-8 text-accent-foreground relative overflow-hidden">
                 <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/20 rounded-full blur-xl" />
                 <h4 className="text-lg font-bold font-heading mb-2">Oportunidades Quentes</h4>
                 <p className="text-accent-foreground/80 text-sm mb-6">
                   3 propostas com 90% de chance de fechamento totalizando R$ 15k.
                 </p>
                 <Button className="bg-primary text-primary-foreground hover:bg-primary/90 border-none w-full">
                   Ver Pipeline
                 </Button>
              </div>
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
      </PageContainer>
    </MainLayout>
  );
}
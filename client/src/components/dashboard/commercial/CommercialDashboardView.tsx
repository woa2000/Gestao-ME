import { MetricCard } from "@/components/dashboard/MetricCard";
import { Button } from "@/components/ui/button";
import { CheckSquare, AlertOctagon, Flame, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

// Types matching backend DTO
interface CommercialSummary {
  tasksToday: number;
  stalledOpportunities: number;
  hotLeadsCount: number;
  hotLeadsValue: number;
  totalPipelineValue: number;
}

interface FunnelStage {
  stageName: string;
  count: number;
  value: number;
  conversionRate: number;
}

export function CommercialDashboardView() {
  const [summary, setSummary] = useState<CommercialSummary | null>(null);
  const [funnelData, setFunnelData] = useState<FunnelStage[]>([]);

  // Mock fetch
  useEffect(() => {
    setSummary({
      tasksToday: 5,
      stalledOpportunities: 3,
      hotLeadsCount: 4,
      hotLeadsValue: 45000.00,
      totalPipelineValue: 125000.00
    });

    setFunnelData([
      { stageName: "Prospecção", count: 12, value: 30000, conversionRate: 0 },
      { stageName: "Qualificação", count: 8, value: 40000, conversionRate: 0 },
      { stageName: "Proposta", count: 5, value: 55000, conversionRate: 0 },
      { stageName: "Negociação", count: 2, value: 20000, conversionRate: 0 },
    ]);
  }, []);

  if (!summary) return <div>Carregando...</div>;

  return (
    <>
      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard 
          title="Pipeline Total" 
          value={`R$ ${summary.totalPipelineValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={ArrowRight}
          variant="default"
          className="col-span-1 md:col-span-2"
        />
        <MetricCard 
          title="Tarefas Hoje" 
          value={summary.tasksToday.toString()} 
          icon={CheckSquare}
          trend={{ value: 0, isPositive: true, label: "pendentes" }}
        />
        <MetricCard 
          title="Oportunidades Estagnadas" 
          value={summary.stalledOpportunities.toString()} 
          icon={AlertOctagon}
          className="border-orange-200 dark:border-orange-900/30 bg-orange-50 dark:bg-orange-900/10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Funnel Chart Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-3xl p-8 border border-border/50 shadow-sm">
             <div className="mb-6">
                <h3 className="text-lg font-bold font-heading">Funil de Vendas</h3>
                <p className="text-sm text-muted-foreground">Volume e valor por etapa</p>
             </div>
             
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="stageName" type="category" width={100} tick={{ fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, 'Valor']}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#8884d8' : '#82ca9d'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* Hot Leads / Insights */}
        <div className="space-y-6">
           <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-3xl p-8 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-3xl" />
               <div className="flex items-center gap-2 mb-4">
                 <Flame className="h-6 w-6 text-yellow-200" />
                 <h4 className="text-lg font-bold font-heading">Hot Leads</h4>
               </div>
               
               <p className="text-white/90 text-sm mb-2">
                 {summary.hotLeadsCount} oportunidades com alta probabilidade.
               </p>
               <h3 className="text-3xl font-bold mb-6">
                  R$ {summary.hotLeadsValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
               </h3>
               
               <Button className="w-full bg-white text-orange-600 hover:bg-orange-50 border-none">
                 Ver Lista Prioritária
               </Button>
           </div>
        </div>
      </div>
    </>
  );
}

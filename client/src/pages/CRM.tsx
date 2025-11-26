import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal, Calendar, User, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { OpportunityDetails } from "@/components/crm/OpportunityDetails";

const columns = [
  { id: "lead", title: "Leads / Prospecção", color: "bg-blue-500" },
  { id: "qualification", title: "Qualificação", color: "bg-yellow-500" },
  { id: "proposal", title: "Proposta Enviada", color: "bg-orange-500" },
  { id: "negotiation", title: "Negociação", color: "bg-purple-500" },
  { id: "closed", title: "Fechado Ganho", color: "bg-green-500" },
];

const deals = [
  {
    id: 1,
    title: "Implantação ERP - Logística Sul",
    value: 15000,
    client: "Logística Sul Ltda",
    date: "12 Dez",
    stage: "proposal",
    prob: "60%"
  },
  {
    id: 2,
    title: "Consultoria Financeira",
    value: 4500,
    client: "Padaria Central",
    date: "15 Dez",
    stage: "qualification",
    prob: "30%"
  },
  {
    id: 3,
    title: "Licença Anual - Plano Pro",
    value: 2400,
    client: "Tech Start",
    date: "Hoje",
    stage: "lead",
    prob: "10%"
  },
  {
    id: 4,
    title: "Projeto Customização",
    value: 28000,
    client: "Indústria ABC",
    date: "20 Dez",
    stage: "negotiation",
    prob: "85%"
  },
  {
    id: 5,
    title: "Treinamento Equipe",
    value: 3000,
    client: "Escola Saber",
    date: "Ontem",
    stage: "lead",
    prob: "10%"
  },
];

export default function CRM() {
  const [selectedDeal, setSelectedDeal] = useState<any>(null);

  return (
    <MainLayout title="Pipeline de Vendas">
      <div className="flex justify-between items-center mb-8">
        <div className="flex gap-2">
           <Button variant="outline" className="rounded-full">Todos os Funis</Button>
           <Button variant="ghost" className="rounded-full">Meus Negócios</Button>
        </div>
        <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <Plus className="h-4 w-4" /> Nova Oportunidade
        </Button>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-8 min-h-[600px]">
        {columns.map((col) => (
          <div key={col.id} className="min-w-[280px] flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", col.color)} />
                <h3 className="font-bold text-sm text-foreground">{col.title}</h3>
                <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                  {deals.filter(d => d.stage === col.id).length}
                </span>
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <Plus className="h-3 w-3 text-muted-foreground" />
              </Button>
            </div>

            <div className="flex-1 bg-secondary/30 rounded-2xl p-2 space-y-3">
              {deals.filter(d => d.stage === col.id).map((deal) => (
                <div 
                  key={deal.id} 
                  className="bg-card p-4 rounded-xl shadow-sm border border-border/50 hover:shadow-md transition-all cursor-pointer group"
                  onClick={() => setSelectedDeal(deal)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-dashed">
                      {deal.prob}
                    </Badge>
                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity -mr-2 -mt-2">
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </div>
                  
                  <h4 className="font-bold text-sm text-foreground mb-1 leading-tight">{deal.title}</h4>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                    <User className="h-3 w-3" />
                    {deal.client}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border/50">
                    <div className="flex items-center gap-1 text-xs font-medium text-foreground">
                      <DollarSign className="h-3 w-3" />
                      {deal.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {deal.date}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Empty State Placeholder */}
              {deals.filter(d => d.stage === col.id).length === 0 && (
                <div className="h-24 border-2 border-dashed border-border/50 rounded-xl flex items-center justify-center text-muted-foreground text-xs">
                  Arraste para cá
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <OpportunityDetails 
        isOpen={!!selectedDeal} 
        onClose={() => setSelectedDeal(null)} 
        deal={selectedDeal} 
      />
    </MainLayout>
  );
}
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const transactions = [
  {
    id: 1,
    description: "Licença Software ERP",
    category: "Software",
    date: "Hoje, 10:23",
    amount: -250.00,
    status: "Pago",
    type: "expense"
  },
  {
    id: 2,
    description: "Venda Consultoria Tech",
    category: "Serviços",
    date: "Ontem, 14:30",
    amount: 12500.00,
    status: "Recebido",
    type: "income"
  },
  {
    id: 3,
    description: "Aluguel Escritório",
    category: "Infraestrutura",
    date: "24 Nov, 09:00",
    amount: -3200.00,
    status: "Agendado",
    type: "expense"
  },
  {
    id: 4,
    description: "Reembolso Cliente #402",
    category: "Estornos",
    date: "23 Nov, 16:45",
    amount: -150.00,
    status: "Pendente",
    type: "expense"
  }
];

export function RecentTransactions() {
  return (
    <div className="space-y-4">
      {transactions.map((t) => (
        <div key={t.id} className="flex items-center justify-between p-4 rounded-xl bg-background border border-border/50 hover:bg-secondary/50 transition-colors group cursor-pointer">
          <div className="flex items-center gap-4">
            <div className={cn(
              "h-10 w-10 rounded-full flex items-center justify-center border",
              t.type === "income" 
                ? "bg-green-100 border-green-200 text-green-700" 
                : "bg-red-50 border-red-100 text-red-600"
            )}>
              <span className="text-lg font-bold">{t.type === "income" ? "↓" : "↑"}</span>
            </div>
            <div>
              <p className="font-medium text-foreground group-hover:text-primary transition-colors">{t.description}</p>
              <p className="text-xs text-muted-foreground">{t.category} • {t.date}</p>
            </div>
          </div>
          
          <div className="text-right">
            <p className={cn(
              "font-bold",
              t.type === "income" ? "text-green-600" : "text-foreground"
            )}>
              {t.type === "income" ? "+" : ""} R$ {Math.abs(t.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <Badge variant={t.status === "Pago" || t.status === "Recebido" ? "default" : "secondary"} className="text-[10px] h-5 px-2">
              {t.status}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
}
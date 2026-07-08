import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateBR } from "@/lib/format";
import { transactionsApi, type Transaction } from "@/lib/transactionsApi";

/** Últimas transações reais do tenant (mais recentes por data de pagamento/vencimento). */
export function RecentTransactions() {
  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ["transactions", "recentes"],
    queryFn: () => transactionsApi.getAll(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  const recentes = [...transactions]
    .sort((a, b) =>
      (b.dataPagamento ?? b.dataVencimento).localeCompare(a.dataPagamento ?? a.dataVencimento),
    )
    .slice(0, 4);

  if (recentes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-10">
        Nenhuma transação ainda. Crie um lançamento para começar.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {recentes.map((t) => {
        const isReceita = t.tipo === "Receita";
        const pago = t.status === "Pago" || t.status === "Recebido";
        return (
          <div
            key={t.id}
            className="flex items-center gap-3 p-4 rounded-xl bg-background border border-border/50 hover:bg-secondary/50 transition-colors group cursor-pointer overflow-hidden"
          >
            <div
              className={cn(
                "h-10 w-10 rounded-full flex items-center justify-center border shrink-0",
                isReceita
                  ? "bg-green-100 border-green-200 text-green-700"
                  : "bg-red-50 border-red-100 text-red-600",
              )}
            >
              <span className="text-lg font-bold">{isReceita ? "↓" : "↑"}</span>
            </div>

            {/* flex-1 + min-w-0: descrição trunca em vez de empurrar o valor para fora do card */}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground group-hover:text-primary transition-colors truncate">
                {t.descricao}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {t.categoriaNome} • {formatDateBR(t.dataPagamento ?? t.dataVencimento)}
              </p>
            </div>

            <div className="text-right shrink-0">
              <p
                className={cn(
                  "font-bold text-sm whitespace-nowrap",
                  isReceita ? "text-green-600" : "text-foreground",
                )}
              >
                {isReceita ? "+" : "-"} R${" "}
                {t.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
              <Badge variant={pago ? "default" : "secondary"} className="text-[10px] h-5 px-2">
                {t.status}
              </Badge>
            </div>
          </div>
        );
      })}
    </div>
  );
}

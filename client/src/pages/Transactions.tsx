import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft,
  MoreHorizontal
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TransactionDetails } from "@/components/transactions/TransactionDetails";

const transactions = [
  {
    id: 1,
    description: "Licença Software ERP",
    category: "Software",
    date: "26 Nov 2025",
    amount: -250.00,
    status: "Pago",
    type: "expense",
    account: "Banco Inter"
  },
  {
    id: 2,
    description: "Venda Consultoria Tech",
    category: "Serviços",
    date: "25 Nov 2025",
    amount: 12500.00,
    status: "Recebido",
    type: "income",
    account: "Itaú Empresas"
  },
  {
    id: 3,
    description: "Aluguel Escritório",
    category: "Infraestrutura",
    date: "24 Nov 2025",
    amount: -3200.00,
    status: "Agendado",
    type: "expense",
    account: "Banco Inter"
  },
  {
    id: 4,
    description: "Reembolso Cliente #402",
    category: "Estornos",
    date: "23 Nov 2025",
    amount: -150.00,
    status: "Pendente",
    type: "expense",
    account: "Itaú Empresas"
  },
  {
    id: 5,
    description: "Marketing Google Ads",
    category: "Marketing",
    date: "22 Nov 2025",
    amount: -1200.00,
    status: "Pago",
    type: "expense",
    account: "Nubank PJ"
  },
  {
    id: 6,
    description: "Manutenção Servidores",
    category: "TI",
    date: "20 Nov 2025",
    amount: -850.00,
    status: "Pago",
    type: "expense",
    account: "Banco Inter"
  },
  {
    id: 7,
    description: "Projeto Web Design",
    category: "Serviços",
    date: "18 Nov 2025",
    amount: 5400.00,
    status: "Recebido",
    type: "income",
    account: "Itaú Empresas"
  }
];

export default function Transactions() {
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);

  return (
    <MainLayout title="Transações">
      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar transações..." className="pl-10 bg-card border-border/50" />
          </div>
          <Button variant="outline" size="icon" className="shrink-0">
            <Filter className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" /> Exportar
          </Button>
          <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Nova Transação
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Entradas (Mês)</p>
            <p className="text-lg font-bold text-foreground">R$ 17.900,00</p>
          </div>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-700">
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Saídas (Mês)</p>
            <p className="text-lg font-bold text-foreground">R$ 5.650,00</p>
          </div>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
            <Filter className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Resultado</p>
            <p className="text-lg font-bold text-green-600">+ R$ 12.250,00</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="w-[300px]">Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Conta</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((t) => (
              <TableRow 
                key={t.id} 
                className="hover:bg-secondary/30 transition-colors cursor-pointer"
                onClick={() => setSelectedTransaction(t)}
              >
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center border shrink-0",
                      t.type === "income" 
                        ? "bg-green-50 border-green-100 text-green-600" 
                        : "bg-red-50 border-red-100 text-red-600"
                    )}>
                      {t.type === "income" ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </div>
                    <span className="truncate">{t.description}</span>
                  </div>
                </TableCell>
                <TableCell>{t.category}</TableCell>
                <TableCell className="text-muted-foreground">{t.account}</TableCell>
                <TableCell>{t.date}</TableCell>
                <TableCell>
                  <Badge variant={t.status === "Pago" || t.status === "Recebido" ? "default" : "secondary"} className="font-medium">
                    {t.status}
                  </Badge>
                </TableCell>
                <TableCell className={cn(
                  "text-right font-bold",
                  t.type === "income" ? "text-green-600" : "text-foreground"
                )}>
                  {t.type === "income" ? "+" : ""} R$ {Math.abs(t.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <TransactionDetails 
        isOpen={!!selectedTransaction} 
        onClose={() => setSelectedTransaction(null)}
        transaction={selectedTransaction}
      />
    </MainLayout>
  );
}
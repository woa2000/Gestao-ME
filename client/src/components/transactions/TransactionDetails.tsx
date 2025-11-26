import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  CreditCard, 
  FileText, 
  Tag,
  Trash2,
  Download
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TransactionDetailsProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: any; // Replace with proper type
}

export function TransactionDetails({ isOpen, onClose, transaction }: TransactionDetailsProps) {
  if (!transaction) return null;

  const isExpense = transaction.type === 'expense';

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-md w-full overflow-y-auto">
        <SheetHeader className="space-y-4 mb-6">
          <div className="flex items-start justify-between">
            <Badge 
              variant={isExpense ? "destructive" : "default"} 
              className={cn(
                "px-3 py-1 text-sm",
                !isExpense && "bg-green-100 text-green-700 hover:bg-green-200"
              )}
            >
              {isExpense ? "Despesa" : "Receita"}
            </Badge>
            <div className="text-xs text-muted-foreground">
              ID: #{transaction.id.toString().padStart(6, '0')}
            </div>
          </div>
          
          <div>
            <SheetTitle className="text-xl font-heading leading-tight">{transaction.description}</SheetTitle>
            <SheetDescription className="mt-1 flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" /> {transaction.date}
            </SheetDescription>
          </div>

          <div className="bg-secondary/50 p-4 rounded-xl border border-border/50 flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Valor Total</span>
            <span className={cn(
              "text-2xl font-bold font-heading",
              isExpense ? "text-red-600" : "text-green-600"
            )}>
              R$ {Math.abs(transaction.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </SheetHeader>

        <div className="space-y-6">
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Detalhes</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Categoria</Label>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  {transaction.category}
                </div>
              </div>
              
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Conta Bancária</Label>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  {transaction.account}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Observações</Label>
              <textarea 
                className="w-full min-h-[80px] rounded-lg bg-card border border-border/50 p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Adicione observações sobre esta transação..."
                defaultValue="Pagamento referente à competência de Novembro/2025."
              />
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Anexos</h4>
            <div className="border-2 border-dashed border-border/50 rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-secondary/30 hover:border-primary/30 transition-all">
              <FileText className="h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">Arraste o comprovante aqui</p>
            </div>
          </div>
        </div>

        <SheetFooter className="mt-8 gap-2 sm:gap-0">
          <div className="flex w-full gap-2">
            <Button variant="destructive" size="icon" className="shrink-0">
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="flex-1 gap-2">
              <Download className="h-4 w-4" /> Recibo
            </Button>
            <Button className="flex-1">Salvar Edição</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
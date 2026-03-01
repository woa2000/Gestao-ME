import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  CreditCard, 
  Tag,
  Trash2,
  StopCircle,
  X,
  CheckCircle,
  RotateCcw,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Transaction } from "@/lib/transactionsApi";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { transactionsApi } from "@/lib/transactionsApi";
import { useToast } from "@/hooks/use-toast";

interface TransactionDetailsProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
}

export function TransactionDetails({ isOpen, onClose, transaction }: TransactionDetailsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLiquidarDialog, setShowLiquidarDialog] = useState(false);
  const [deleteAllFuture, setDeleteAllFuture] = useState(false);
  const [dataPagamento, setDataPagamento] = useState(new Date().toISOString().split('T')[0]);

  // Mutations
  const cancelRecorrenciaMutation = useMutation({
    mutationFn: transactionsApi.cancelarRecorrencia,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast({ title: "Sucesso", description: "Recorrência cancelada!" });
      setShowCancelDialog(false);
      onClose();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao cancelar recorrência.", variant: "destructive" });
    },
  });

  const liquidarMutation = useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) =>
      transactionsApi.liquidar(id, { dataPagamento: date }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast({ title: "Sucesso", description: "Lançamento baixado com sucesso!" });
      setShowLiquidarDialog(false);
      onClose();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao baixar lançamento.", variant: "destructive" });
    },
  });

  const estornarMutation = useMutation({
    mutationFn: transactionsApi.estornar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast({ title: "Sucesso", description: "Lançamento estornado!" });
      onClose();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao estornar lançamento.", variant: "destructive" });
    },
  });

  const excluirSerieMutation = useMutation({
    mutationFn: ({ id, excluirFuturas }: { id: string; excluirFuturas: boolean }) => 
      transactionsApi.excluirSerie(id, excluirFuturas),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast({ title: "Sucesso", description: "Lançamento(s) excluído(s)!" });
      setShowDeleteDialog(false);
      onClose();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao excluir lançamento.", variant: "destructive" });
    },
  });

  if (!transaction) return null;

  const isReceita = transaction.tipo === "Receita";
  const isParcelado = transaction.tipoRepeticao === "Parcelada";
  const isRecorrente = transaction.tipoRepeticao === "Fixa";
  const temRecorrenciaAtiva = transaction.recorrenciaAtiva && (isParcelado || isRecorrente);

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent className="sm:max-w-md w-full overflow-y-auto">
          <SheetHeader className="space-y-4 mb-6">
            <div className="flex items-start justify-between">
              <div className="flex gap-2 flex-wrap">
                <Badge 
                  variant={isReceita ? "default" : "destructive"} 
                  className={cn(
                    "px-3 py-1 text-sm",
                    isReceita && "bg-green-100 text-green-700 hover:bg-green-200"
                  )}
                >
                  {isReceita ? "Receita" : "Despesa"}
                </Badge>
                {isParcelado && transaction.parcelaAtual && transaction.numeroParcelas && (
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    📦 Parcela {transaction.parcelaAtual}/{transaction.numeroParcelas}
                  </Badge>
                )}
                {isRecorrente && transaction.recorrenciaAtiva && (
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                    🔄 Recorrente {transaction.periodicidade}
                  </Badge>
                )}
              </div>
            </div>
            
            <div>
              <SheetTitle className="text-xl font-heading leading-tight">{transaction.descricao}</SheetTitle>
              <SheetDescription className="mt-1 flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5" /> 
                Vencimento: {new Date(transaction.dataVencimento).toLocaleDateString('pt-BR')}
              </SheetDescription>
            </div>

            <div className="bg-secondary/50 p-4 rounded-xl border border-border/50 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Valor</span>
              <span className={cn(
                "text-2xl font-bold font-heading",
                isReceita ? "text-green-600" : "text-red-600"
              )}>
                {isReceita ? "+" : "-"} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(transaction.valor)}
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
                    {transaction.categoriaNome}
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Conta Bancária</Label>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                    {transaction.contaBancariaNome}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Competência</Label>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {new Date(transaction.competencia).toLocaleDateString('pt-BR', { month: '2-digit', year: 'numeric' })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div className="p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                    <Badge variant={transaction.status === "Pago" || transaction.status === "Recebido" ? "default" : "secondary"}>
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {transaction.contatoNome && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Contato</Label>
                  <div className="p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                    {transaction.contatoNome}
                  </div>
                </div>
              )}

              {transaction.projetoNome && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Projeto</Label>
                  <div className="p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                    {transaction.projetoNome}
                  </div>
                </div>
              )}

              {transaction.observacao && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Observação</Label>
                  <div className="p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                    {transaction.observacao}
                  </div>
                </div>
              )}
            </div>

            {/* Seção de Recorrência */}
            {(isParcelado || isRecorrente) && (
              <>
                <Separator />
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    🔄 Informações de Recorrência
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Tipo</Label>
                      <div className="p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                        {transaction.tipoRepeticao}
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Periodicidade</Label>
                      <div className="p-2.5 rounded-lg bg-card border border-border/50 text-sm">
                        {transaction.periodicidade}
                      </div>
                    </div>
                  </div>

                  {temRecorrenciaAtiva && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-900 font-medium">
                        ⚠️ Este lançamento faz parte de uma série
                      </p>
                      <p className="text-xs text-yellow-700 mt-1">
                        Você pode cancelar ou excluir esta série usando os botões abaixo
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <SheetFooter className="mt-8 gap-2">
            <div className="flex flex-col w-full gap-2">
              {/* Baixar button for pending transactions */}
              {transaction.status === "Pendente" && (
                <Button
                  className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => {
                    setDataPagamento(new Date().toISOString().split('T')[0]);
                    setShowLiquidarDialog(true);
                  }}
                >
                  <CheckCircle className="h-4 w-4" /> Baixar Lançamento
                </Button>
              )}

              {/* Estornar button for paid transactions */}
              {(transaction.status === "Pago" || transaction.status === "Recebido") && (
                <Button
                  variant="outline"
                  className="w-full gap-2 text-orange-600 border-orange-200 hover:bg-orange-50"
                  disabled={estornarMutation.isPending}
                  onClick={() => estornarMutation.mutate(transaction.id)}
                >
                  {estornarMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                  Estornar Pagamento
                </Button>
              )}

              {temRecorrenciaAtiva && (
                <Button 
                  variant="outline" 
                  className="w-full gap-2 text-orange-600 border-orange-200 hover:bg-orange-50"
                  onClick={() => setShowCancelDialog(true)}
                >
                  <StopCircle className="h-4 w-4" /> Cancelar Séries Futuras
                </Button>
              )}
              
              <div className="flex gap-2">
                <Button 
                  variant="destructive" 
                  size="icon" 
                  className="shrink-0"
                  onClick={() => {
                    if (temRecorrenciaAtiva) {
                      setShowDeleteDialog(true);
                    } else {
                      excluirSerieMutation.mutate({ id: transaction.id, excluirFuturas: false });
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Button variant="outline" className="flex-1" onClick={onClose}>
                  Fechar
                </Button>
              </div>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Dialog Baixar (Liquidar) */}
      <AlertDialog open={showLiquidarDialog} onOpenChange={setShowLiquidarDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Baixar Lançamento</AlertDialogTitle>
            <AlertDialogDescription>
              Confirme a data de pagamento para registrar a baixa deste lançamento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium mb-2 block">Data de Pagamento</label>
            <Input
              type="date"
              value={dataPagamento}
              onChange={(e) => setDataPagamento(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => liquidarMutation.mutate({ id: transaction.id, date: dataPagamento })}
              className="bg-green-600 hover:bg-green-700"
            >
              {liquidarMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Confirmar Baixa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog Cancelar Recorrência */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar Recorrência?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso irá desativar todas as parcelas/lançamentos <strong>futuros não pagos</strong> desta série. 
              Os lançamentos já pagos serão mantidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => cancelRecorrenciaMutation.mutate(transaction.id)}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Sim, Cancelar Série
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog Excluir */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Lançamento</AlertDialogTitle>
            <AlertDialogDescription>
              Este lançamento faz parte de uma série. O que você deseja fazer?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4 space-y-2">
            <Button
              variant={!deleteAllFuture ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setDeleteAllFuture(false)}
            >
              <X className="h-4 w-4 mr-2" />
              Excluir apenas este lançamento
            </Button>
            <Button
              variant={deleteAllFuture ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setDeleteAllFuture(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir este e todos os futuros
            </Button>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => excluirSerieMutation.mutate({ 
                id: transaction.id, 
                excluirFuturas: deleteAllFuture 
              })}
              className="bg-red-600 hover:bg-red-700"
            >
              Confirmar Exclusão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Landmark, Loader2, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBRL, formatDateBR } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { contasApi, type ContaBancaria } from "@/lib/contasApi";
import { relatoriosApi } from "@/lib/relatoriosApi";
import { transactionsApi } from "@/lib/transactionsApi";

/**
 * RF-020 — Extrato de Contas: movimentação cronológica (liquidados) por conta
 * bancária com saldo corrente, filtro por período e conciliação manual (RF-012).
 */
export default function Extrato() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [contaId, setContaId] = useState<string>("");
  const [inicio, setInicio] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [fim, setFim] = useState(format(endOfMonth(new Date()), "yyyy-MM-dd"));

  const { data: contas = [] } = useQuery<ContaBancaria[]>({
    queryKey: ["contas-bancarias"],
    queryFn: contasApi.getAll,
  });

  const contaAtiva = contaId || contas[0]?.id || "";

  const { data: extrato, isLoading } = useQuery({
    queryKey: ["extrato", contaAtiva, inicio, fim],
    queryFn: () => relatoriosApi.getExtrato(contaAtiva, inicio, fim),
    enabled: !!contaAtiva,
  });

  const conciliarMutation = useMutation({
    mutationFn: ({ id, conciliado }: { id: string; conciliado: boolean }) =>
      transactionsApi.conciliar(id, conciliado),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["extrato"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: () =>
      toast({ title: "Erro", description: "Falha ao conciliar lançamento.", variant: "destructive" }),
  });

  return (
    <MainLayout title="Extrato de Contas">
      <PageContainer className="max-w-6xl">
        <PageHeader title="Extrato" description="Movimentação por conta bancária com saldo corrente.">
          <div className="flex flex-wrap gap-2 items-center">
            <Select value={contaAtiva} onValueChange={setContaId}>
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Selecione a conta" />
              </SelectTrigger>
              <SelectContent>
                {contas.map((conta) => (
                  <SelectItem key={conta.id} value={conta.id}>
                    {conta.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className="w-[150px]" />
            <Input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className="w-[150px]" />
          </div>
        </PageHeader>

        {!contaAtiva ? (
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center">
            <Landmark className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">Cadastre uma conta bancária para ver o extrato.</p>
          </div>
        ) : isLoading || !extrato ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Resumo do período */}
            <div className="grid grid-cols-2 gap-4 mb-6 max-w-md">
              <div className="bg-card border border-border/50 rounded-2xl p-4">
                <p className="text-xs text-muted-foreground">Saldo inicial do período</p>
                <p className="text-xl font-bold">{formatBRL(extrato.saldoInicial)}</p>
              </div>
              <div className="bg-card border border-border/50 rounded-2xl p-4">
                <p className="text-xs text-muted-foreground">Saldo final do período</p>
                <p className={cn("text-xl font-bold", extrato.saldoFinal < 0 && "text-red-600")}>
                  {formatBRL(extrato.saldoFinal)}
                </p>
              </div>
            </div>

            <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Contato</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-right">Saldo</TableHead>
                    <TableHead className="text-center">Conciliado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {extrato.itens.map((item) => (
                    <TableRow key={item.lancamentoId}>
                      <TableCell className="whitespace-nowrap">{formatDateBR(item.data)}</TableCell>
                      <TableCell className="font-medium">{item.descricao}</TableCell>
                      <TableCell className="text-muted-foreground">{item.categoriaNome}</TableCell>
                      <TableCell className="text-muted-foreground">{item.contatoNome}</TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-bold whitespace-nowrap",
                          item.tipo === "Receita" ? "text-green-600" : "text-foreground",
                        )}
                      >
                        {item.tipo === "Receita" ? "+" : "-"} {formatBRL(item.valor)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right whitespace-nowrap",
                          item.saldoAcumulado < 0 && "text-red-600",
                        )}
                      >
                        {formatBRL(item.saldoAcumulado)}
                      </TableCell>
                      <TableCell className="text-center">
                        {/* RF-012: tick de conciliação manual */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-7 w-7",
                            item.conciliado ? "text-green-600" : "text-muted-foreground/40",
                          )}
                          title={item.conciliado ? "Desfazer conciliação" : "Conciliar"}
                          onClick={() =>
                            conciliarMutation.mutate({
                              id: item.lancamentoId,
                              conciliado: !item.conciliado,
                            })
                          }
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {extrato.itens.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">
                        Nenhuma movimentação liquidada no período.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {extrato.itens.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline" className="text-[10px]">
                  {extrato.itens.filter((i) => i.conciliado).length}/{extrato.itens.length} conciliados
                </Badge>
              </div>
            )}
          </>
        )}
      </PageContainer>
    </MainLayout>
  );
}

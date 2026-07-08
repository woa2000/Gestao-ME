import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Loader2, Trophy, XCircle, Percent, DollarSign, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBRL } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { relatoriosApi } from "@/lib/relatoriosApi";

/** RF-070 — Relatório de vendas por período (fechamentos reais + taxa de conversão). */
export default function SalesReport() {
  const { toast } = useToast();
  const [inicio, setInicio] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [fim, setFim] = useState(format(endOfMonth(new Date()), "yyyy-MM-dd"));

  const { data: vendas, isLoading } = useQuery({
    queryKey: ["relatorio-vendas", inicio, fim],
    queryFn: () => relatoriosApi.getVendas(inicio, fim),
  });

  // RF-073: exportação de oportunidades
  const handleExport = async () => {
    try {
      await relatoriosApi.exportOportunidades();
    } catch {
      toast({ title: "Erro", description: "Falha ao exportar CSV.", variant: "destructive" });
    }
  };

  return (
    <MainLayout title="Performance de Vendas">
      <PageContainer className="max-w-5xl">
        <PageHeader title="Vendas por Período" description="Oportunidades fechadas e taxa de conversão.">
          <div className="flex flex-wrap gap-2">
            <Input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className="w-[150px]" />
            <Input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className="w-[150px]" />
            <Button variant="outline" className="gap-2" onClick={handleExport}>
              <Download className="h-4 w-4" /> Exportar
            </Button>
          </div>
        </PageHeader>

        {isLoading || !vendas ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <MetricCard title="Vendas Ganhas" value={String(vendas.totalGanhas)} icon={Trophy} variant="dark" />
              <MetricCard title="Valor Total Ganho" value={formatBRL(vendas.valorTotalGanho)} icon={DollarSign} />
              <MetricCard title="Perdidas" value={String(vendas.totalPerdidas)} icon={XCircle} />
              <MetricCard title="Taxa de Conversão" value={`${vendas.taxaConversao}%`} icon={Percent} />
            </div>

            <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Oportunidade</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Fechamento</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendas.vendas.map((venda) => (
                    <TableRow key={venda.oportunidadeId}>
                      <TableCell className="font-medium">{venda.titulo}</TableCell>
                      <TableCell className="text-muted-foreground">{venda.contatoNome}</TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {new Date(venda.dataFechamento).toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={cn(
                            venda.status === "Ganha"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
                          )}
                        >
                          {venda.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-bold whitespace-nowrap">
                        {formatBRL(venda.valor)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {vendas.vendas.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">
                        Nenhuma oportunidade fechada no período.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </PageContainer>
    </MainLayout>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, addDays } from "date-fns";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Input } from "@/components/ui/input";
import { CashFlowChart } from "@/components/dashboard/CashFlowChart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBRL } from "@/lib/format";
import { dashboardApi } from "@/lib/dashboardApi";

/** RF-013/070 — Fluxo de caixa diário (real + projetado + pipeline) em gráfico e tabela. */
export default function CashFlowReport() {
  const [inicio, setInicio] = useState(format(new Date(), "yyyy-MM-dd"));
  const [fim, setFim] = useState(format(addDays(new Date(), 30), "yyyy-MM-dd"));

  const { data: serie = [], isLoading } = useQuery({
    queryKey: ["relatorio-cash-flow", inicio, fim],
    queryFn: () => dashboardApi.getCashFlow(new Date(`${inicio}T00:00:00`), new Date(`${fim}T00:00:00`)),
  });

  const comMovimento = serie.filter(
    (p) =>
      p.revenue !== 0 ||
      p.expense !== 0 ||
      p.forecastRevenue !== 0 ||
      p.forecastExpense !== 0 ||
      p.pipelineWeighted !== 0,
  );

  return (
    <MainLayout title="Fluxo de Caixa">
      <PageContainer className="max-w-6xl">
        <PageHeader title="Fluxo de Caixa" description="Saldo diário realizado vs projetado (pendentes + pipeline).">
          <div className="flex gap-2">
            <Input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className="w-[150px]" />
            <Input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className="w-[150px]" />
          </div>
        </PageHeader>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="bg-card rounded-3xl p-8 border border-border/50 shadow-sm mb-8">
              <h3 className="text-lg font-bold font-heading flex items-center gap-2 mb-6">
                <TrendingUp className="h-5 w-5 text-accent" /> Evolução do Saldo
              </h3>
              <CashFlowChart data={serie} />
            </div>

            <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Realizado (+/-)</TableHead>
                    <TableHead className="text-right">Pendente (+/-)</TableHead>
                    <TableHead className="text-right">Pipeline Pond.</TableHead>
                    <TableHead className="text-right">Saldo Real</TableHead>
                    <TableHead className="text-right">Saldo Projetado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comMovimento.map((p) => (
                    <TableRow key={p.date}>
                      <TableCell className="whitespace-nowrap">
                        {new Date(p.date).toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {formatBRL(p.revenue - p.expense)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap text-muted-foreground">
                        {formatBRL(p.forecastRevenue - p.forecastExpense)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap text-muted-foreground">
                        {formatBRL(p.pipelineWeighted)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap font-medium">
                        {formatBRL(p.accumulatedReal)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right whitespace-nowrap font-bold",
                          p.accumulated < 0 && "text-red-600",
                        )}
                      >
                        {formatBRL(p.accumulated)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {comMovimento.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                        Nenhum movimento no período.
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

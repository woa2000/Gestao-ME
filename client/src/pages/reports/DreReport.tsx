import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Input } from "@/components/ui/input";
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
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBRL } from "@/lib/format";
import { relatoriosApi, type DreLinha } from "@/lib/relatoriosApi";
import { categoriasApi, type Categoria } from "@/lib/categoriasApi";
import { centrosApi } from "@/lib/centrosApi";

const TODAS = "__todas__";

/** RF-070 — DRE Gerencial simples (regime de competência) com filtros. */
export default function DreReport() {
  const [inicio, setInicio] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [fim, setFim] = useState(format(endOfMonth(new Date()), "yyyy-MM-dd"));
  const [categoriaId, setCategoriaId] = useState<string>(TODAS);
  const [centroCustoId, setCentroCustoId] = useState<string>(TODAS);

  const { data: categorias = [] } = useQuery<Categoria[]>({
    queryKey: ["categorias"],
    queryFn: categoriasApi.getAll,
  });
  const { data: centros = [] } = useQuery<any[]>({
    queryKey: ["centros"],
    queryFn: centrosApi.getAll,
  });

  const { data: dre, isLoading } = useQuery({
    queryKey: ["dre", inicio, fim, categoriaId, centroCustoId],
    queryFn: () =>
      relatoriosApi.getDre({
        inicio,
        fim,
        categoriaId: categoriaId !== TODAS ? categoriaId : undefined,
        centroCustoId: centroCustoId !== TODAS ? centroCustoId : undefined,
      }),
  });

  const renderLinhas = (linhas: DreLinha[], total: number, positivo: boolean) => (
    <>
      {linhas.map((linha) => (
        <TableRow key={linha.categoriaId}>
          <TableCell className="pl-8 text-muted-foreground">{linha.categoriaNome}</TableCell>
          <TableCell className={cn("text-right", positivo ? "text-green-600" : "text-red-600")}>
            {positivo ? "" : "-"} {formatBRL(linha.valor)}
          </TableCell>
        </TableRow>
      ))}
      {linhas.length === 0 && (
        <TableRow>
          <TableCell className="pl-8 text-xs text-muted-foreground" colSpan={2}>
            Nenhum lançamento no período.
          </TableCell>
        </TableRow>
      )}
    </>
  );

  return (
    <MainLayout title="DRE Gerencial">
      <PageContainer className="max-w-4xl">
        <PageHeader title="DRE Gerencial" description="Resultado por competência, agrupado por categoria.">
          <div className="flex flex-wrap gap-2">
            <Input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className="w-[150px]" />
            <Input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className="w-[150px]" />
            <Select value={categoriaId} onValueChange={setCategoriaId}>
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODAS}>Todas as categorias</SelectItem>
                {categorias.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={centroCustoId} onValueChange={setCentroCustoId}>
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="Centro de custo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODAS}>Todos os centros</SelectItem>
                {centros.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </PageHeader>

        {isLoading || !dre ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="bg-secondary/30">
                  <TableCell className="font-bold">Receitas</TableCell>
                  <TableCell className="text-right font-bold text-green-600">
                    {formatBRL(dre.totalReceitas)}
                  </TableCell>
                </TableRow>
                {renderLinhas(dre.receitas, dre.totalReceitas, true)}

                <TableRow className="bg-secondary/30">
                  <TableCell className="font-bold">Despesas</TableCell>
                  <TableCell className="text-right font-bold text-red-600">
                    - {formatBRL(dre.totalDespesas)}
                  </TableCell>
                </TableRow>
                {renderLinhas(dre.despesas, dre.totalDespesas, false)}

                <TableRow className="bg-primary/5 border-t-2">
                  <TableCell className="font-bold text-base">Resultado do Período</TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-bold text-base",
                      dre.resultado >= 0 ? "text-green-600" : "text-red-600",
                    )}
                  >
                    {formatBRL(dre.resultado)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}
      </PageContainer>
    </MainLayout>
  );
}

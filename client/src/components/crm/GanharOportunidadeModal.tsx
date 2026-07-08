import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Loader2 } from "lucide-react";
import { oportunidadesApi, type Oportunidade } from "@/lib/crmApi";
import { contasApi, type ContaBancaria } from "@/lib/contasApi";
import { categoriasApi, type Categoria } from "@/lib/categoriasApi";

interface GanharOportunidadeModalProps {
  oportunidade: Oportunidade | null;
  isOpen: boolean;
  onClose: () => void;
  /** Chamado após conversão bem-sucedida (ex.: fechar o painel de detalhes). */
  onSuccess?: () => void;
}

/**
 * RF-060 — Modal de confirmação/edição da conversão Oportunidade Ganha → Lançamento a Receber.
 * O usuário revisa valor, data, conta bancária e categoria de receita antes de confirmar.
 */
export function GanharOportunidadeModal({
  oportunidade,
  isOpen,
  onClose,
  onSuccess,
}: GanharOportunidadeModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [valor, setValor] = useState("");
  const [dataVencimento, setDataVencimento] = useState("");
  const [contaBancariaId, setContaBancariaId] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [descricao, setDescricao] = useState("");

  // Pré-preencher com os dados da oportunidade ao abrir
  useEffect(() => {
    if (isOpen && oportunidade) {
      setValor(oportunidade.valorEstimado != null ? String(oportunidade.valorEstimado) : "");
      setDataVencimento(
        oportunidade.dataFechamentoPrevista ?? new Date().toISOString().slice(0, 10),
      );
      setDescricao(`Recebimento — ${oportunidade.titulo}`);
    }
  }, [isOpen, oportunidade]);

  const { data: contas = [] } = useQuery<ContaBancaria[]>({
    queryKey: ["contas-bancarias"],
    queryFn: contasApi.getAll,
    enabled: isOpen,
  });

  const { data: categorias = [] } = useQuery<Categoria[]>({
    queryKey: ["categorias"],
    queryFn: categoriasApi.getAll,
    enabled: isOpen,
  });

  const categoriasReceita = categorias.filter((c) => c.tipo === "Receita");

  const ganharMutation = useMutation({
    mutationFn: () =>
      oportunidadesApi.ganhar(oportunidade!.id, {
        contaBancariaId,
        categoriaId,
        valor: valor ? Number(valor) : undefined,
        dataVencimento: dataVencimento || undefined,
        descricao: descricao || undefined,
      }),
    onSuccess: () => {
      // A conversão afeta CRM, lançamentos e projeção do dashboard
      queryClient.invalidateQueries({ queryKey: ["kanban"] });
      queryClient.invalidateQueries({ queryKey: ["oportunidades"] });
      queryClient.invalidateQueries({ queryKey: ["lancamentos"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-financial-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-cash-flow"] });
      toast({
        title: "Oportunidade ganha! 🎉",
        description: "Lançamento a receber gerado e projeção de caixa atualizada.",
      });
      onClose();
      onSuccess?.();
    },
    onError: (error: any) => {
      const apiErrors = error?.response?.data?.errors;
      toast({
        title: "Não foi possível converter",
        description: Array.isArray(apiErrors) ? apiErrors.join(" ") : "Verifique os dados e tente novamente.",
        variant: "destructive",
      });
    },
  });

  if (!oportunidade) return null;

  const podeConfirmar =
    contaBancariaId && categoriaId && valor && Number(valor) > 0 && !ganharMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            Marcar como Ganha
          </DialogTitle>
          <DialogDescription>
            Confirme os dados do recebimento. Um lançamento a receber será criado e a
            projeção de caixa será atualizada.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="ganhar-valor">Valor (R$)</Label>
            <Input
              id="ganhar-valor"
              type="number"
              min="0.01"
              step="0.01"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ganhar-data">Data do recebimento</Label>
            <Input
              id="ganhar-data"
              type="date"
              value={dataVencimento}
              onChange={(e) => setDataVencimento(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Conta bancária</Label>
            <Select value={contaBancariaId} onValueChange={setContaBancariaId}>
              <SelectTrigger>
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
          </div>

          <div className="space-y-2">
            <Label>Categoria de receita</Label>
            <Select value={categoriaId} onValueChange={setCategoriaId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                {categoriasReceita.map((categoria) => (
                  <SelectItem key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ganhar-descricao">Descrição</Label>
            <Input
              id="ganhar-descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={ganharMutation.isPending}>
            Cancelar
          </Button>
          <Button
            className="bg-green-600 hover:bg-green-700 text-white"
            disabled={!podeConfirmar}
            onClick={() => ganharMutation.mutate()}
          >
            {ganharMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="mr-2 h-4 w-4" />
            )}
            Confirmar e gerar lançamento
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

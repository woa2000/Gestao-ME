import { useState } from "react";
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
import { Briefcase, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { oportunidadesApi, type KanbanColumn } from "@/lib/crmApi";
import { contatosApi } from "@/services/contatosApi";

interface NovaOportunidadeModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Etapas do funil ativo (colunas do kanban) para escolher onde a oportunidade entra. */
  etapas: KanbanColumn[];
}

/** RF-052: criação de oportunidade direto do pipeline. */
export function NovaOportunidadeModal({ isOpen, onClose, etapas }: NovaOportunidadeModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [titulo, setTitulo] = useState("");
  const [valor, setValor] = useState("");
  const [probabilidade, setProbabilidade] = useState("50");
  const [dataPrevista, setDataPrevista] = useState("");
  const [contatoId, setContatoId] = useState("");
  const [etapaId, setEtapaId] = useState("");

  const { data: contatos = [] } = useQuery({
    queryKey: ["contatos"],
    queryFn: () => contatosApi.getAll(),
    enabled: isOpen,
  });

  const resetForm = () => {
    setTitulo("");
    setValor("");
    setProbabilidade("50");
    setDataPrevista("");
    setContatoId("");
    setEtapaId("");
  };

  const criarMutation = useMutation({
    mutationFn: () =>
      oportunidadesApi.create({
        contatoId,
        etapaFunilId: etapaId || etapas[0]?.etapaId,
        titulo,
        valorEstimado: valor ? Number(valor) : undefined,
        probabilidade: probabilidade ? Number(probabilidade) : undefined,
        dataFechamentoPrevista: dataPrevista || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-financial-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-cash-flow"] });
      toast({ title: "Oportunidade criada" });
      resetForm();
      onClose();
    },
    onError: () =>
      toast({
        title: "Não foi possível criar a oportunidade",
        description: "Verifique os dados e tente novamente.",
        variant: "destructive",
      }),
  });

  const podeSalvar =
    titulo.trim() && contatoId && (etapaId || etapas.length > 0) && !criarMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Nova Oportunidade
          </DialogTitle>
          <DialogDescription>
            Oportunidades abertas entram ponderadas na projeção de caixa.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="op-titulo">Título</Label>
            <Input
              id="op-titulo"
              placeholder="Ex: Implantação ERP - Cliente X"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Contato</Label>
            <Select value={contatoId} onValueChange={setContatoId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o cliente" />
              </SelectTrigger>
              <SelectContent>
                {contatos.map((contato: any) => (
                  <SelectItem key={contato.id} value={contato.id}>
                    {contato.nomeFantasia || contato.razaoSocial}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {contatos.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Nenhum contato cadastrado — crie um em Contatos primeiro.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Etapa</Label>
            <Select value={etapaId || etapas[0]?.etapaId} onValueChange={setEtapaId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a etapa" />
              </SelectTrigger>
              <SelectContent>
                {etapas.map((etapa) => (
                  <SelectItem key={etapa.etapaId} value={etapa.etapaId}>
                    {etapa.etapaNome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="op-valor">Valor estimado (R$)</Label>
              <Input
                id="op-valor"
                type="number"
                min="0"
                step="0.01"
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="op-prob">Probabilidade (%)</Label>
              <Input
                id="op-prob"
                type="number"
                min="0"
                max="100"
                value={probabilidade}
                onChange={(e) => setProbabilidade(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="op-data">Fechamento previsto</Label>
            <Input
              id="op-data"
              type="date"
              value={dataPrevista}
              onChange={(e) => setDataPrevista(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={criarMutation.isPending}>
            Cancelar
          </Button>
          <Button disabled={!podeSalvar} onClick={() => criarMutation.mutate()}>
            {criarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Criar Oportunidade
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

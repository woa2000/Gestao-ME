import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Copy, FileStack, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDateTimeBR } from "@/lib/format";
import { propostaTemplatesApi, type PropostaTemplate } from "@/lib/propostasApi";

export default function PropostaTemplates() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [dialogAberto, setDialogAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [comecarDoPadrao, setComecarDoPadrao] = useState(true);
  const [excluindo, setExcluindo] = useState<PropostaTemplate | null>(null);

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["proposta-templates"],
    queryFn: () => propostaTemplatesApi.getAll(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["proposta-templates"] });

  const criarMutation = useMutation({
    mutationFn: async () => {
      if (comecarDoPadrao) {
        const seed = await propostaTemplatesApi.seedPadrao();
        return propostaTemplatesApi.update(seed.id, {
          nome: nome.trim() || seed.nome,
          descricao: descricao || undefined,
        });
      }
      return propostaTemplatesApi.create({ nome: nome.trim(), descricao: descricao || undefined, blocos: [] });
    },
    onSuccess: (template) => {
      invalidate();
      setDialogAberto(false);
      setNome("");
      setDescricao("");
      navigate(`/propostas/templates/${template.id}`);
    },
    onError: () => toast({ title: "Não foi possível criar o template", variant: "destructive" }),
  });

  const duplicarMutation = useMutation({
    mutationFn: (template: PropostaTemplate) =>
      propostaTemplatesApi.create({
        nome: `${template.nome} (cópia)`,
        descricao: template.descricao ?? undefined,
        instrucoesIA: template.instrucoesIA ?? undefined,
        blocos: template.blocos ?? [],
        estilo: template.estilo ?? undefined,
      }),
    onSuccess: () => {
      invalidate();
      toast({ title: "Template duplicado" });
    },
    onError: () => toast({ title: "Não foi possível duplicar o template", variant: "destructive" }),
  });

  const ativoMutation = useMutation({
    mutationFn: (template: PropostaTemplate) =>
      propostaTemplatesApi.update(template.id, { ativo: !template.ativo }),
    onSuccess: invalidate,
    onError: () => toast({ title: "Não foi possível atualizar o template", variant: "destructive" }),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => propostaTemplatesApi.delete(id),
    onSuccess: () => {
      invalidate();
      setExcluindo(null);
      toast({ title: "Template excluído" });
    },
    onError: () => toast({ title: "Não foi possível excluir o template", variant: "destructive" }),
  });

  return (
    <MainLayout title="Templates de Proposta">
      <PageContainer>
        <PageHeader
          title="Templates de Proposta"
          description="Configure os blocos que compõem suas propostas comerciais."
        >
          <Button variant="outline" onClick={() => navigate("/propostas")}>
            Propostas
          </Button>
          <Button className="gap-2" onClick={() => setDialogAberto(true)}>
            <Plus className="h-4 w-4" /> Novo template
          </Button>
        </PageHeader>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-16 space-y-3 bg-card border border-border/50 rounded-xl">
            <FileStack className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Nenhum template ainda. Crie o primeiro a partir do modelo padrão.
            </p>
            <Button className="gap-2" onClick={() => setDialogAberto(true)}>
              <Plus className="h-4 w-4" /> Novo template
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {templates.map((template) => (
              <div
                key={template.id}
                className="bg-card border border-border/50 rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-sm">{template.nome}</h3>
                    <Badge variant={template.ativo ? "default" : "secondary"} className="text-[10px]">
                      {template.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {template.blocos?.length ?? 0} blocos
                    </span>
                  </div>
                  {template.descricao && (
                    <p className="text-xs text-muted-foreground mt-1 truncate">{template.descricao}</p>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-1">
                    Criado em {formatDateTimeBR(template.criadoEm)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1 text-xs"
                    onClick={() => navigate(`/propostas/templates/${template.id}`)}
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    title="Duplicar"
                    onClick={() => duplicarMutation.mutate(template)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={() => ativoMutation.mutate(template)}
                  >
                    {template.ativo ? "Desativar" : "Ativar"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    title="Excluir"
                    onClick={() => setExcluindo(template)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Novo template */}
        <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo template de proposta</DialogTitle>
              <DialogDescription>
                Defina o nome e escolha como começar. Você configura os blocos em seguida.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Nome</Label>
                <Input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Proposta de implantação"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Descrição (opcional)</Label>
                <Textarea rows={2} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="comecar-padrao"
                  checked={comecarDoPadrao}
                  onCheckedChange={(v) => setComecarDoPadrao(v === true)}
                />
                <Label htmlFor="comecar-padrao" className="text-sm font-normal">
                  Começar do modelo padrão (10 blocos prontos)
                </Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogAberto(false)}>
                Cancelar
              </Button>
              <Button
                disabled={(!comecarDoPadrao && !nome.trim()) || criarMutation.isPending}
                onClick={() => criarMutation.mutate()}
              >
                {criarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Confirmação de exclusão */}
        <AlertDialog open={!!excluindo} onOpenChange={(open) => !open && setExcluindo(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir template "{excluindo?.nome}"?</AlertDialogTitle>
              <AlertDialogDescription>
                Propostas já criadas a partir dele não são afetadas (guardam uma cópia dos blocos).
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => excluindo && excluirMutation.mutate(excluindo.id)}
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PageContainer>
    </MainLayout>
  );
}

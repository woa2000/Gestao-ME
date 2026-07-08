import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Link2, Loader2, Plus, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { formatBRL, formatDateTimeBR } from "@/lib/format";
import { api } from "@/lib/api";
import { propostaTemplatesApi, propostasCompletasApi } from "@/lib/propostasApi";

const STATUS_FILTROS = ["Todas", "Rascunho", "Enviada", "Aceita", "Recusada"] as const;

const STATUS_STYLE: Record<string, string> = {
  Rascunho: "bg-secondary text-secondary-foreground",
  Enviada: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Aceita: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Recusada: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

interface OportunidadeResumo {
  id: string;
  titulo: string;
  contatoNome?: string | null;
  status: string;
}

export default function Propostas() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [filtro, setFiltro] = useState<(typeof STATUS_FILTROS)[number]>("Todas");
  const [dialogAberto, setDialogAberto] = useState(false);
  const [oportunidadeId, setOportunidadeId] = useState("");
  const [templateId, setTemplateId] = useState("");

  const { data: propostas = [], isLoading } = useQuery({
    queryKey: ["propostas-todas", filtro],
    queryFn: () => propostasCompletasApi.getAll(filtro === "Todas" ? undefined : filtro),
  });

  const { data: templates = [] } = useQuery({
    queryKey: ["proposta-templates", "ativos"],
    queryFn: () => propostaTemplatesApi.getAll(true),
    enabled: dialogAberto,
  });

  const { data: oportunidades = [] } = useQuery({
    queryKey: ["oportunidades-todas"],
    queryFn: async (): Promise<OportunidadeResumo[]> => {
      const response = await api.get<any>("/oportunidades");
      return response.data.data;
    },
    enabled: dialogAberto,
  });

  const criarMutation = useMutation({
    mutationFn: () => propostasCompletasApi.createFromTemplate({ oportunidadeId, templateId }),
    onSuccess: (proposta) => {
      queryClient.invalidateQueries({ queryKey: ["propostas-todas"] });
      setDialogAberto(false);
      navigate(`/propostas/${proposta.id}`);
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível criar a proposta",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  const abertas = oportunidades.filter((o) => o.status === "Aberta");

  return (
    <MainLayout title="Propostas">
      <PageContainer>
        <PageHeader
          title="Propostas Comerciais"
          description="Crie, envie e acompanhe as propostas geradas a partir dos seus templates."
        >
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => navigate("/propostas/templates")}
          >
            <Settings2 className="h-4 w-4" /> Templates
          </Button>
          <Button className="gap-2" onClick={() => setDialogAberto(true)}>
            <Plus className="h-4 w-4" /> Nova proposta
          </Button>
        </PageHeader>

        {/* Filtro por status */}
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTROS.map((status) => (
            <Button
              key={status}
              variant={filtro === status ? "default" : "outline"}
              size="sm"
              className="rounded-full text-xs"
              onClick={() => setFiltro(status)}
            >
              {status}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : propostas.length === 0 ? (
          <div className="text-center py-16 space-y-3 bg-card border border-border/50 rounded-xl">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {filtro === "Todas"
                ? "Nenhuma proposta ainda. Crie a primeira a partir de uma oportunidade."
                : `Nenhuma proposta com status "${filtro}".`}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {propostas.map((proposta) => (
              <div
                key={proposta.id}
                className="bg-card border border-border/50 rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/propostas/${proposta.id}`)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {proposta.codigo && (
                      <span className="text-xs font-mono text-muted-foreground">{proposta.codigo}</span>
                    )}
                    <h3 className="font-semibold text-sm truncate">
                      {proposta.titulo ?? proposta.oportunidadeTitulo ?? "Proposta"}
                    </h3>
                    <Badge className={cn("text-[10px]", STATUS_STYLE[proposta.status])}>
                      {proposta.status}
                    </Badge>
                    {!proposta.blocos && (
                      <Badge variant="outline" className="text-[10px]">
                        Texto livre
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {proposta.contatoNome && <span>{proposta.contatoNome} · </span>}
                    {formatDateTimeBR(proposta.criadoEm)}
                    {proposta.dataAceite && (
                      <span> · Aceita em {formatDateTimeBR(proposta.dataAceite)}</span>
                    )}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-sm">
                    {formatBRL(proposta.valorFinal ?? proposta.valor ?? 0)}
                  </p>
                  {proposta.publicUrl && proposta.status === "Enviada" && (
                    <button
                      className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigator.clipboard.writeText(proposta.publicUrl!);
                        toast({ title: "Link copiado" });
                      }}
                    >
                      <Link2 className="h-3 w-3" /> Copiar link
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Nova proposta */}
        <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova proposta</DialogTitle>
              <DialogDescription>
                Escolha a oportunidade do CRM e o template. Os dados do cliente são preenchidos
                automaticamente.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Oportunidade</Label>
                <Select value={oportunidadeId} onValueChange={setOportunidadeId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a oportunidade..." />
                  </SelectTrigger>
                  <SelectContent>
                    {abertas.length === 0 && (
                      <p className="p-3 text-xs text-muted-foreground">
                        Nenhuma oportunidade aberta no pipeline.
                      </p>
                    )}
                    {abertas.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.titulo}
                        {o.contatoNome ? ` — ${o.contatoNome}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Template</Label>
                <Select value={templateId} onValueChange={setTemplateId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o template..." />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.length === 0 && (
                      <p className="p-3 text-xs text-muted-foreground">
                        Nenhum template ativo. Crie um em Templates.
                      </p>
                    )}
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogAberto(false)}>
                Cancelar
              </Button>
              <Button
                disabled={!oportunidadeId || !templateId || criarMutation.isPending}
                onClick={() => criarMutation.mutate()}
              >
                {criarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar proposta
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageContainer>
    </MainLayout>
  );
}

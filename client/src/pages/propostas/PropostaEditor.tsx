import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  EyeOff,
  Loader2,
  Printer,
  Save,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { formatBRL, formatDateTimeBR } from "@/lib/format";
import { companyApi } from "@/services/companyApi";
import {
  BLOCO_TIPOS,
  normalizarEstilo,
  type Bloco,
  type PropostaEstilo,
} from "@/lib/propostaBlocks";
import { propostasCompletasApi } from "@/lib/propostasApi";
import type { EmpresaPublicaInfo } from "@/lib/publicApi";
import { BlocoForm } from "@/components/propostas/BlocoForm";
import { IdentidadeVisualForm } from "@/components/propostas/IdentidadeVisualForm";
import { PropostaDocument } from "@/components/propostas/PropostaDocument";

const STATUS_STYLE: Record<string, string> = {
  Rascunho: "bg-secondary text-secondary-foreground",
  Enviada: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Aceita: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Recusada: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

export default function PropostaEditor() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: proposta, isLoading } = useQuery({
    queryKey: ["proposta", id],
    queryFn: () => propostasCompletasApi.getById(id),
    enabled: !!id,
  });

  const { data: empresa } = useQuery({
    queryKey: ["company"],
    queryFn: () => companyApi.getCompany(),
    staleTime: 5 * 60 * 1000,
  });

  const [titulo, setTitulo] = useState("");
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [estilo, setEstilo] = useState<PropostaEstilo>(normalizarEstilo(null));
  const [opcionaisSelecionados, setOpcionaisSelecionados] = useState<string[]>([]);
  const [blocoAtivoId, setBlocoAtivoId] = useState<string | null>(null);
  const [alterado, setAlterado] = useState(false);
  const [dialogEnviar, setDialogEnviar] = useState(false);

  useEffect(() => {
    if (!proposta) return;
    setTitulo(proposta.titulo ?? "");
    setBlocos(proposta.blocos ?? []);
    setEstilo(normalizarEstilo(proposta.estilo));
    setOpcionaisSelecionados(proposta.opcionaisSelecionados ?? []);
    setBlocoAtivoId((proposta.blocos ?? [])[0]?.id ?? null);
    setAlterado(false);
  }, [proposta]);

  // Contexto de render do preview — mesmo shape servido pelo endpoint público.
  const empresaInfo: EmpresaPublicaInfo | null = useMemo(() => {
    if (!empresa) return null;
    const endereco = [
      [empresa.rua, empresa.numero].filter(Boolean).join(", "),
      empresa.bairro,
      [empresa.cidade, empresa.estado].filter(Boolean).join(" - "),
    ]
      .filter(Boolean)
      .join(" - ");
    return {
      nome: empresa.nome,
      nomeFantasia: empresa.nomeFantasia ?? null,
      logoUrl: empresa.logoUrl ?? null,
      cnpj: empresa.cnpj ?? null,
      telefone: empresa.telefone ?? null,
      email: empresa.emailFinanceiro ?? null,
      endereco: endereco || null,
    };
  }, [empresa]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["proposta", id] });
    queryClient.invalidateQueries({ queryKey: ["propostas-todas"] });
    if (proposta) queryClient.invalidateQueries({ queryKey: ["propostas", proposta.oportunidadeId] });
  };

  const salvarMutation = useMutation({
    mutationFn: () =>
      propostasCompletasApi.updateBlocos(id, { titulo, blocos, opcionaisSelecionados, estilo }),
    onSuccess: () => {
      invalidate();
      setAlterado(false);
      toast({ title: "Proposta salva" });
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível salvar",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  const enviarMutation = useMutation({
    mutationFn: async () => {
      if (alterado)
        await propostasCompletasApi.updateBlocos(id, {
          titulo,
          blocos,
          opcionaisSelecionados,
          estilo,
        });
      return propostasCompletasApi.enviar(id);
    },
    onSuccess: () => {
      invalidate();
      setAlterado(false);
      setDialogEnviar(true);
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível enviar",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  const reabrirMutation = useMutation({
    mutationFn: () => propostasCompletasApi.atualizarStatus(id, "Rascunho"),
    onSuccess: () => {
      invalidate();
      toast({ title: "Proposta reaberta como rascunho" });
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível reabrir",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  const atualizarBloco = (novo: Bloco) => {
    setBlocos((prev) => prev.map((b) => (b.id === novo.id ? novo : b)));
    setAlterado(true);
  };

  const copiarLink = () => {
    if (!proposta?.publicUrl) return;
    navigator.clipboard.writeText(proposta.publicUrl);
    toast({ title: "Link copiado" });
  };

  if (isLoading || !proposta) {
    return (
      <MainLayout title="Proposta">
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </MainLayout>
    );
  }

  // Proposta legada (texto livre): sem editor de blocos.
  if (!proposta.blocos) {
    return (
      <MainLayout title="Proposta">
        <div className="max-w-2xl space-y-4">
          <Button variant="ghost" className="gap-2" onClick={() => navigate("/propostas")}>
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>
          <div className="bg-card border border-border/50 rounded-xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Badge className={cn("text-xs", STATUS_STYLE[proposta.status])}>{proposta.status}</Badge>
              <span className="text-sm font-bold">{formatBRL(proposta.valor ?? 0)}</span>
            </div>
            <p className="text-sm whitespace-pre-line">{proposta.conteudo ?? "Sem conteúdo."}</p>
            <p className="text-xs text-muted-foreground">
              Proposta de texto livre (formato antigo) — gerencie pela oportunidade no CRM.
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  const editavel = proposta.status === "Rascunho" || proposta.status === "Enviada";
  const blocoAtivo = blocos.find((b) => b.id === blocoAtivoId) ?? null;

  return (
    <MainLayout title={proposta.codigo ?? "Proposta"}>
      <div className="space-y-6">
        {/* Header de ações */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" size="icon" onClick={() => navigate("/propostas")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {proposta.codigo && (
                  <span className="text-xs font-mono text-muted-foreground">{proposta.codigo}</span>
                )}
                <Badge className={cn("text-xs", STATUS_STYLE[proposta.status])}>
                  {proposta.status}
                </Badge>
              </div>
              <h2 className="text-lg font-medium font-heading truncate">{titulo || "Proposta"}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {proposta.publicUrl && (
              <>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={copiarLink}>
                  <Copy className="h-3.5 w-3.5" /> Copiar link
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => window.open(proposta.publicUrl!, "_blank")}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Abrir
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => window.open(`${proposta.publicUrl}?print=1`, "_blank")}
                >
                  <Printer className="h-3.5 w-3.5" /> Baixar PDF
                </Button>
              </>
            )}
            {editavel && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  disabled={!alterado || salvarMutation.isPending}
                  onClick={() => salvarMutation.mutate()}
                >
                  {salvarMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Salvar
                </Button>
                <Button
                  size="sm"
                  className="gap-1.5"
                  disabled={enviarMutation.isPending}
                  onClick={() => enviarMutation.mutate()}
                >
                  {enviarMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {proposta.status === "Enviada" ? "Reenviar" : "Enviar / Gerar link"}
                </Button>
              </>
            )}
            {proposta.status === "Recusada" && (
              <Button
                variant="outline"
                size="sm"
                disabled={reabrirMutation.isPending}
                onClick={() => reabrirMutation.mutate()}
              >
                Reabrir como rascunho
              </Button>
            )}
          </div>
        </div>

        {/* Resumo do aceite */}
        {proposta.status === "Aceita" && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-semibold text-green-800 dark:text-green-300">
                Proposta aceita{proposta.aceitePorNome && ` por ${proposta.aceitePorNome}`}
                {proposta.dataAceite && ` em ${formatDateTimeBR(proposta.dataAceite)}`}
              </p>
              <p className="text-green-700 dark:text-green-400">
                Valor do 1º ano: <strong>{formatBRL(proposta.valorFinal ?? 0)}</strong>
                {proposta.aceitePorEmail && ` · ${proposta.aceitePorEmail}`}
              </p>
              {proposta.aceiteObservacao && (
                <p className="text-green-700 dark:text-green-400 mt-1">
                  "{proposta.aceiteObservacao}"
                </p>
              )}
            </div>
          </div>
        )}

        <div className="grid xl:grid-cols-[380px_1fr] gap-6 items-start">
          {/* Edição por bloco */}
          <div className="space-y-3">
            {editavel && (
              <div className="space-y-4 bg-card border border-border/50 rounded-xl p-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Título da proposta</Label>
                  <Input
                    value={titulo}
                    onChange={(e) => {
                      setTitulo(e.target.value);
                      setAlterado(true);
                    }}
                  />
                </div>
                <div className="border-t border-border/50 pt-3">
                  <IdentidadeVisualForm
                    estilo={estilo}
                    onChange={(novo) => {
                      setEstilo(novo);
                      setAlterado(true);
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-1.5 flex-wrap">
              {blocos.map((bloco) => (
                <button
                  key={bloco.id}
                  className={cn(
                    "text-xs px-3 py-1.5 rounded-full border transition-colors inline-flex items-center gap-1",
                    bloco.id === blocoAtivoId
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card border-border hover:border-primary/50",
                    !bloco.visivel && "opacity-50",
                  )}
                  onClick={() => setBlocoAtivoId(bloco.id)}
                >
                  {!bloco.visivel && <EyeOff className="h-3 w-3" />}
                  {bloco.titulo || BLOCO_TIPOS[bloco.tipo].label}
                </button>
              ))}
            </div>

            <div className="bg-card border border-border/50 rounded-xl p-4">
              {blocoAtivo ? (
                editavel ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                        {BLOCO_TIPOS[blocoAtivo.tipo].label}
                      </Badge>
                      <button
                        className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                        onClick={() =>
                          atualizarBloco({ ...blocoAtivo, visivel: !blocoAtivo.visivel } as Bloco)
                        }
                      >
                        {blocoAtivo.visivel ? (
                          <>
                            <EyeOff className="h-3 w-3" /> Ocultar bloco
                          </>
                        ) : (
                          <>
                            <Check className="h-3 w-3" /> Mostrar bloco
                          </>
                        )}
                      </button>
                    </div>
                    <BlocoForm bloco={blocoAtivo} onChange={atualizarBloco} />
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    Proposta {proposta.status.toLowerCase()} — edição bloqueada.
                  </p>
                )
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  Selecione um bloco acima.
                </p>
              )}
            </div>
          </div>

          {/* Preview em tempo real */}
          <div className="bg-secondary/30 rounded-xl p-4 xl:p-6 overflow-x-auto">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
              Pré-visualização
            </p>
            <PropostaDocument
              blocos={blocos}
              contexto={{
                empresa: empresaInfo,
                tituloProposta: titulo,
                estilo,
                interativo: false,
                opcionaisSelecionados,
              }}
              className="max-w-[840px] mx-auto"
            />
          </div>
        </div>

        {/* Dialog pós-envio com link */}
        <Dialog open={dialogEnviar} onOpenChange={setDialogEnviar}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Link público gerado</DialogTitle>
              <DialogDescription>
                Envie este link ao cliente. Ele poderá revisar a proposta, ajustar os módulos
                opcionais e aceitar online.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-2">
              <Input readOnly value={proposta.publicUrl ?? ""} className="font-mono text-xs" />
              <Button variant="outline" size="icon" className="shrink-0" onClick={copiarLink}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            {proposta.publicTokenExpiraEm && (
              <p className="text-xs text-muted-foreground">
                Válido até {formatDateTimeBR(proposta.publicTokenExpiraEm)}.
              </p>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogEnviar(false)}>
                Fechar
              </Button>
              <Button onClick={() => window.open(proposta.publicUrl ?? "", "_blank")}>
                Abrir link
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}

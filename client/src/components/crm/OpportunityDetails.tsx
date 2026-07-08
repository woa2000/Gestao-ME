import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Building2,
  Calendar,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  Link2,
  MessageSquare,
  Pencil,
  Plus,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateBR, formatDateTimeBR } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import {
  interacoesApi,
  propostasApi,
  type Oportunidade,
  type Proposta,
} from "@/lib/crmApi";
import { propostaTemplatesApi, propostasCompletasApi } from "@/lib/propostasApi";

interface OpportunityDetailsProps {
  isOpen: boolean;
  onClose: () => void;
  deal: Oportunidade | null;
  /** RF-060: abre o modal de conversão (Ganha → Lançamento a Receber). */
  onGanhar?: () => void;
  onPerder?: () => void;
  isPerdendo?: boolean;
}

const PROPOSTA_STATUS: Proposta["status"][] = ["Rascunho", "Enviada", "Aceita", "Recusada"];

const PROPOSTA_STATUS_STYLE: Record<Proposta["status"], string> = {
  Rascunho: "bg-secondary text-secondary-foreground",
  Enviada: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Aceita: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Recusada: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

export function OpportunityDetails({
  isOpen,
  onClose,
  deal,
  onGanhar,
  onPerder,
  isPerdendo = false,
}: OpportunityDetailsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [novaNota, setNovaNota] = useState("");
  const [novaPropostaValor, setNovaPropostaValor] = useState("");
  const [novaPropostaConteudo, setNovaPropostaConteudo] = useState("");
  const [mostrarFormProposta, setMostrarFormProposta] = useState(false);
  const [mostrarTemplates, setMostrarTemplates] = useState(false);

  const dealId = deal?.id ?? "";

  // RF-054: timeline de interações
  const { data: interacoes = [] } = useQuery({
    queryKey: ["interacoes", dealId],
    queryFn: () => interacoesApi.getByOportunidade(dealId),
    enabled: isOpen && !!dealId,
  });

  // RF-053: propostas da oportunidade
  const { data: propostas = [] } = useQuery({
    queryKey: ["propostas", dealId],
    queryFn: () => propostasApi.getByOportunidade(dealId),
    enabled: isOpen && !!dealId,
  });

  const criarNotaMutation = useMutation({
    mutationFn: () =>
      interacoesApi.create({ oportunidadeId: dealId, tipo: "Nota", conteudo: novaNota }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interacoes", dealId] });
      setNovaNota("");
    },
    onError: () => toast({ title: "Não foi possível adicionar a nota", variant: "destructive" }),
  });

  const criarPropostaMutation = useMutation({
    mutationFn: () =>
      propostasApi.create({
        oportunidadeId: dealId,
        valor: novaPropostaValor ? Number(novaPropostaValor) : undefined,
        conteudo: novaPropostaConteudo || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["propostas", dealId] });
      setNovaPropostaValor("");
      setNovaPropostaConteudo("");
      setMostrarFormProposta(false);
      toast({ title: "Proposta criada" });
    },
    onError: () => toast({ title: "Não foi possível criar a proposta", variant: "destructive" }),
  });

  const atualizarStatusPropostaMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      propostasApi.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["propostas", dealId] }),
    onError: () => toast({ title: "Não foi possível atualizar a proposta", variant: "destructive" }),
  });

  // Proposta estruturada: escolhe template e navega para o editor.
  const { data: templates = [] } = useQuery({
    queryKey: ["proposta-templates", "ativos"],
    queryFn: () => propostaTemplatesApi.getAll(true),
    enabled: isOpen && mostrarTemplates,
  });

  const gerarPropostaMutation = useMutation({
    mutationFn: (templateId: string) =>
      propostasCompletasApi.createFromTemplate({ oportunidadeId: dealId, templateId }),
    onSuccess: (proposta) => {
      queryClient.invalidateQueries({ queryKey: ["propostas", dealId] });
      navigate(`/propostas/${proposta.id}`);
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível gerar a proposta",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  const propostaAceita = propostas.find((p) => p.status === "Aceita");

  if (!deal) return null;

  const probability = deal.probabilidade ?? 0;
  const aberta = deal.status === "Aberta";

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-lg w-full overflow-y-auto">
        <SheetHeader className="space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <Badge
              variant="outline"
              className={cn(
                "px-3 py-1",
                deal.status === "Ganha"
                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                  : deal.status === "Perdida"
                    ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                    : "bg-secondary/50",
              )}
            >
              {aberta ? deal.etapaFunilNome : deal.status}
            </Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDateBR(deal.dataFechamentoPrevista, "Sem data prevista")}
            </div>
          </div>

          <div>
            <SheetTitle className="text-xl font-heading leading-tight">{deal.titulo}</SheetTitle>
            <SheetDescription className="mt-2 flex items-center gap-2">
              <span className="font-bold text-foreground text-lg">
                R$ {(deal.valorEstimado ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </span>
            </SheetDescription>
          </div>

          {/* Probabilidade — alimenta a projeção ponderada do caixa (RF-061) */}
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-muted-foreground">Probabilidade de Fechamento</span>
              <span
                className={cn(
                  probability > 70
                    ? "text-green-600"
                    : probability > 30
                      ? "text-yellow-600"
                      : "text-red-600",
                )}
              >
                {probability}%
              </span>
            </div>
            <Progress value={probability} className="h-2" />
          </div>
        </SheetHeader>

        <div className="space-y-8">
          {/* Cliente */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Cliente
            </h4>

            <div className="bg-card border border-border/50 rounded-xl p-4 flex items-center gap-4">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {(deal.contatoNome || "??").substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h5 className="font-bold text-sm">{deal.contatoNome || "Sem contato"}</h5>
              </div>
            </div>
          </div>

          {/* RF-053: Propostas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <FileText className="h-4 w-4" /> Propostas ({propostas.length})
              </h4>
              {aberta && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    onClick={() => setMostrarTemplates((v) => !v)}
                  >
                    <Sparkles className="h-3 w-3" /> Gerar proposta
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    onClick={() => setMostrarFormProposta((v) => !v)}
                  >
                    <Plus className="h-3 w-3" /> Nova
                  </Button>
                </div>
              )}
            </div>

            {/* Proposta estruturada a partir de template */}
            {mostrarTemplates && (
              <div className="bg-secondary/30 rounded-xl p-3 space-y-2">
                <p className="text-xs text-muted-foreground">
                  Escolha o template — os dados do cliente entram automaticamente.
                </p>
                {templates.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Nenhum template ativo.{" "}
                    <button
                      className="text-primary underline"
                      onClick={() => navigate("/propostas/templates")}
                    >
                      Criar template
                    </button>
                  </p>
                ) : (
                  templates.map((template) => (
                    <Button
                      key={template.id}
                      variant="outline"
                      size="sm"
                      className="w-full justify-start text-xs"
                      disabled={gerarPropostaMutation.isPending}
                      onClick={() => gerarPropostaMutation.mutate(template.id)}
                    >
                      {gerarPropostaMutation.isPending ? (
                        <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      ) : (
                        <FileText className="mr-2 h-3 w-3" />
                      )}
                      {template.nome}
                    </Button>
                  ))
                )}
              </div>
            )}

            {/* Proposta aceita → sugerir Ganhar (reusa o fluxo RF-060 existente) */}
            {propostaAceita && aberta && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 space-y-2">
                <p className="text-xs text-green-800 dark:text-green-300">
                  <CheckCircle2 className="h-3.5 w-3.5 inline mr-1" />
                  Proposta {propostaAceita.codigo ?? ""} aceita
                  {propostaAceita.aceitePorNome && ` por ${propostaAceita.aceitePorNome}`}
                  {propostaAceita.dataAceite &&
                    ` em ${formatDateTimeBR(propostaAceita.dataAceite)}`}
                  .
                </p>
                <Button
                  size="sm"
                  className="w-full bg-green-600 hover:bg-green-700 text-white text-xs"
                  onClick={onGanhar}
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Marcar oportunidade como Ganha
                </Button>
              </div>
            )}

            {mostrarFormProposta && (
              <div className="bg-secondary/30 rounded-xl p-3 space-y-2">
                <Input
                  type="number"
                  placeholder={`Valor (padrão: ${(deal.valorEstimado ?? 0).toLocaleString("pt-BR")})`}
                  value={novaPropostaValor}
                  onChange={(e) => setNovaPropostaValor(e.target.value)}
                />
                <Textarea
                  placeholder="Descrição da proposta..."
                  value={novaPropostaConteudo}
                  onChange={(e) => setNovaPropostaConteudo(e.target.value)}
                  rows={2}
                />
                <Button
                  size="sm"
                  className="w-full"
                  disabled={criarPropostaMutation.isPending}
                  onClick={() => criarPropostaMutation.mutate()}
                >
                  {criarPropostaMutation.isPending && (
                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                  )}
                  Criar Proposta
                </Button>
              </div>
            )}

            {propostas.length === 0 && !mostrarFormProposta ? (
              <p className="text-xs text-muted-foreground">Nenhuma proposta registrada.</p>
            ) : (
              <div className="space-y-2">
                {propostas.map((proposta) => (
                  <div
                    key={proposta.id}
                    className="bg-card border border-border/50 rounded-xl p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm">
                        R$ {(proposta.valor ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                      {aberta ? (
                        <Select
                          value={proposta.status}
                          onValueChange={(status) =>
                            atualizarStatusPropostaMutation.mutate({ id: proposta.id, status })
                          }
                        >
                          <SelectTrigger
                            className={cn("h-7 w-[110px] text-xs border-0", PROPOSTA_STATUS_STYLE[proposta.status])}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PROPOSTA_STATUS.map((status) => (
                              <SelectItem key={status} value={status} className="text-xs">
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge className={cn("text-xs", PROPOSTA_STATUS_STYLE[proposta.status])}>
                          {proposta.status}
                        </Badge>
                      )}
                    </div>
                    {proposta.conteudo && (
                      <p className="text-xs text-muted-foreground">{proposta.conteudo}</p>
                    )}
                    {proposta.blocos != null && (
                      <div className="flex items-center gap-3 flex-wrap">
                        {proposta.codigo && (
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {proposta.codigo}
                          </span>
                        )}
                        <button
                          className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                          onClick={() => navigate(`/propostas/${proposta.id}`)}
                        >
                          <Pencil className="h-3 w-3" /> Editar / Ver
                        </button>
                        {proposta.publicUrl && proposta.status === "Enviada" && (
                          <button
                            className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                            onClick={() => {
                              navigator.clipboard.writeText(proposta.publicUrl!);
                              toast({ title: "Link copiado" });
                            }}
                          >
                            <Link2 className="h-3 w-3" /> Copiar link público
                          </button>
                        )}
                      </div>
                    )}
                    <p className="text-[10px] text-muted-foreground">
                      {formatDateTimeBR(proposta.criadoEm)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RF-054: Histórico de interações */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> Histórico
            </h4>

            <div className="flex gap-2">
              <Input
                placeholder="Adicionar nota..."
                value={novaNota}
                onChange={(e) => setNovaNota(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && novaNota.trim()) criarNotaMutation.mutate();
                }}
                className="flex-1"
              />
              <Button
                size="sm"
                disabled={!novaNota.trim() || criarNotaMutation.isPending}
                onClick={() => criarNotaMutation.mutate()}
              >
                {criarNotaMutation.isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  "Enviar"
                )}
              </Button>
            </div>

            {interacoes.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nenhuma interação registrada.</p>
            ) : (
              <div className="relative pl-4 border-l-2 border-border/50 space-y-6">
                {interacoes.map((interacao, index) => (
                  <div key={interacao.id} className="relative">
                    <div
                      className={cn(
                        "absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-background",
                        index === 0 ? "bg-primary" : "bg-border",
                      )}
                    />
                    <p className="text-sm font-medium">
                      {interacao.tipo}
                      {interacao.usuarioNome && (
                        <span className="text-muted-foreground font-normal">
                          {" "}
                          por {interacao.usuarioNome}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTimeBR(interacao.criadoEm)}
                    </p>
                    <div className="mt-2 p-2 bg-secondary/50 rounded text-xs text-muted-foreground">
                      {interacao.conteudo}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />
        </div>

        {aberta && (
          <SheetFooter className="mt-8 flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              className="w-full sm:w-auto text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
              onClick={onPerder}
              disabled={isPerdendo}
            >
              {isPerdendo ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="mr-2 h-4 w-4" />
              )}
              Perda
            </Button>
            <Button
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white flex-1"
              onClick={onGanhar}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> Marcar como Ganho
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

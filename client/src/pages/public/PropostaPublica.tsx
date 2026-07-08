import { useEffect, useRef, useState } from "react";
import { useParams, useSearch } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Clock, FileQuestion, Loader2, Printer, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatBRL, formatDateBR, formatDateTimeBR } from "@/lib/format";
import { calcularTotaisInvestimento, encontrarBlocoInvestimento } from "@/lib/propostaBlocks";
import { publicPropostasApi, type PropostaPublica as PropostaPublicaDto } from "@/lib/publicApi";
import { PropostaDocument } from "@/components/propostas/PropostaDocument";

/**
 * Página pública da proposta (/p/:token) — o cliente final abre sem login,
 * revisa, ajusta módulos opcionais (recalculo em tempo real) e aceita/recusa.
 * ?print=1 dispara o diálogo de impressão (Baixar PDF).
 */
export default function PropostaPublica() {
  const { token } = useParams<{ token: string }>();
  const search = useSearch();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [dialogAceitar, setDialogAceitar] = useState(false);
  const [dialogRecusar, setDialogRecusar] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [observacao, setObservacao] = useState("");
  const [motivo, setMotivo] = useState("");

  const { data: proposta, isLoading, isError } = useQuery({
    queryKey: ["proposta-publica", token],
    queryFn: () => publicPropostasApi.get(token),
    enabled: !!token,
    retry: false,
  });

  // Sincroniza a seleção local quando a proposta chega.
  useEffect(() => {
    if (proposta) setSelecionados(proposta.opcionaisSelecionados);
  }, [proposta]);

  // ?print=1 → abre o diálogo de impressão após o render.
  const printDisparado = useRef(false);
  useEffect(() => {
    if (!proposta || printDisparado.current) return;
    if (new URLSearchParams(search).get("print") === "1") {
      printDisparado.current = true;
      setTimeout(() => window.print(), 600);
    }
  }, [proposta, search]);

  const atualizarCache = (nova: PropostaPublicaDto) =>
    queryClient.setQueryData(["proposta-publica", token], nova);

  // Persistência debounced da seleção de opcionais (o recálculo local é imediato).
  const persistTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const persistirOpcionais = (ids: string[]) => {
    if (persistTimer.current) clearTimeout(persistTimer.current);
    persistTimer.current = setTimeout(() => {
      publicPropostasApi.atualizarOpcionais(token, ids).catch(() => {
        toast({ title: "Não foi possível salvar a seleção", variant: "destructive" });
      });
    }, 600);
  };

  const interativo = proposta?.status === "Enviada" && !proposta.expirada;

  const toggleOpcional = (id: string) => {
    if (!interativo) return;
    setSelecionados((prev) => {
      const novos = prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id];
      persistirOpcionais(novos);
      return novos;
    });
  };

  const aceitarMutation = useMutation({
    mutationFn: () =>
      publicPropostasApi.aceitar(token, {
        nome: nome.trim(),
        email: email.trim() || undefined,
        observacao: observacao.trim() || undefined,
        opcionaisSelecionados: selecionados,
      }),
    onSuccess: (nova) => {
      atualizarCache(nova);
      setDialogAceitar(false);
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível registrar o aceite",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  const recusarMutation = useMutation({
    mutationFn: () => publicPropostasApi.recusar(token, motivo.trim() || undefined),
    onSuccess: (nova) => {
      atualizarCache(nova);
      setDialogRecusar(false);
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível registrar a resposta",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  if (isLoading) {
    return (
      <PublicShell>
        <div className="flex flex-col items-center gap-3 py-24 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm">Carregando proposta...</p>
        </div>
      </PublicShell>
    );
  }

  if (isError || !proposta) {
    return (
      <PublicShell>
        <div className="flex flex-col items-center gap-3 py-24 text-center text-slate-500 px-6">
          <FileQuestion className="h-10 w-10" />
          <h1 className="text-lg font-semibold text-slate-700">Proposta não encontrada</h1>
          <p className="text-sm max-w-md">
            Este link não existe ou não está mais disponível. Confira o endereço com quem enviou a
            proposta.
          </p>
        </div>
      </PublicShell>
    );
  }

  const blocos = proposta.blocos ?? [];
  const blocoInvestimento = encontrarBlocoInvestimento(blocos);
  const totais = blocoInvestimento
    ? calcularTotaisInvestimento(blocoInvestimento, selecionados)
    : null;
  const nomeEmpresa = proposta.empresa.nomeFantasia ?? proposta.empresa.nome;

  return (
    <PublicShell>
      {/* Cabeçalho da página (fora do documento) */}
      <header className="max-w-[840px] mx-auto px-4 pt-8 pb-4 flex items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3 min-w-0">
          {proposta.empresa.logoUrl && (
            <img
              src={proposta.empresa.logoUrl}
              alt={nomeEmpresa}
              className="h-9 w-9 rounded-lg object-contain bg-white border border-slate-200 p-1"
            />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{nomeEmpresa}</p>
            <p className="text-xs text-slate-500">
              {proposta.codigo && <span className="font-mono">{proposta.codigo} · </span>}
              {proposta.dataEnvio && <>Enviada em {formatDateBR(proposta.dataEnvio)}</>}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 shrink-0"
          onClick={() => window.print()}
        >
          <Printer className="h-3.5 w-3.5" /> Baixar PDF
        </Button>
      </header>

      {/* Banners de estado */}
      <div className="max-w-[840px] mx-auto px-4 space-y-3 print:hidden">
        {proposta.status === "Aceita" && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
            <div className="text-sm text-green-800">
              <p className="font-semibold">Proposta aceita</p>
              <p>
                {proposta.aceitePorNome && <>Por {proposta.aceitePorNome}</>}
                {proposta.dataAceite && <> em {formatDateTimeBR(proposta.dataAceite)}</>}. Obrigado!
                Entraremos em contato para os próximos passos.
              </p>
            </div>
          </div>
        )}
        {proposta.status === "Recusada" && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <XCircle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
            <p className="text-sm text-red-800">
              Esta proposta foi recusada. Se mudou de ideia, fale com {nomeEmpresa}.
            </p>
          </div>
        )}
        {proposta.expirada && proposta.status === "Enviada" && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-sm text-amber-800">
              Este link expirou{proposta.expiraEm && <> em {formatDateBR(proposta.expiraEm)}</>}.
              Solicite um novo link a {nomeEmpresa}.
            </p>
          </div>
        )}
      </div>

      {/* Documento */}
      <main className="max-w-[840px] mx-auto px-4 py-4 pb-32 print:p-0 print:pb-0 print:max-w-none">
        <PropostaDocument
          blocos={blocos}
          contexto={{
            empresa: proposta.empresa,
            tituloProposta: proposta.titulo,
            estilo: proposta.estilo,
            interativo: !!interativo,
            opcionaisSelecionados: selecionados,
            onToggleOpcional: toggleOpcional,
          }}
        />
      </main>

      {/* Barra fixa de ação */}
      {interativo && (
        <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] print:hidden">
          <div className="max-w-[840px] mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
            <div>
              {totais && (
                <>
                  <p className="text-[11px] uppercase tracking-wide text-slate-500">
                    Investimento total do 1º ano
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    {formatBRL(totais.totalPrimeiroAno)}
                  </p>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                onClick={() => setDialogRecusar(true)}
              >
                Recusar
              </Button>
              <Button
                className="gap-2 bg-green-600 hover:bg-green-700 text-white"
                onClick={() => setDialogAceitar(true)}
              >
                <CheckCircle2 className="h-4 w-4" /> Aceitar proposta
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Dialog de aceite */}
      <Dialog open={dialogAceitar} onOpenChange={setDialogAceitar}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aceitar proposta</DialogTitle>
            <DialogDescription>
              {totais && (
                <>
                  Você está aceitando o investimento de{" "}
                  <strong>{formatBRL(totais.totalPrimeiroAno)}</strong> no primeiro ano (
                  {formatBRL(totais.totalSetup)} de setup + {formatBRL(totais.totalMensal)}
                  /mês), conforme os módulos selecionados.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Seu nome *</Label>
              <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" />
            </div>
            <div className="space-y-1.5">
              <Label>E-mail</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@empresa.com.br"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Observação (opcional)</Label>
              <Textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogAceitar(false)}>
              Cancelar
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              disabled={!nome.trim() || aceitarMutation.isPending}
              onClick={() => aceitarMutation.mutate()}
            >
              {aceitarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar aceite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de recusa */}
      <Dialog open={dialogRecusar} onOpenChange={setDialogRecusar}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recusar proposta</DialogTitle>
            <DialogDescription>
              Se quiser, conte o motivo — isso ajuda {nomeEmpresa} a ajustar a proposta.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={3}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Motivo (opcional)"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogRecusar(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={recusarMutation.isPending}
              onClick={() => recusarMutation.mutate()}
            >
              {recusarMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Recusar proposta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PublicShell>
  );
}

/** Casca da página pública: fundo neutro claro, sem sidebar/header internos. */
function PublicShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-100 print:bg-white">{children}</div>;
}

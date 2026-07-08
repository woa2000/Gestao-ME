import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { MainLayout } from "@/components/layout/MainLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  EyeOff,
  GripVertical,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  BLOCO_TIPOS,
  BLOCO_TIPOS_VALIDOS,
  criarBlocoDefault,
  normalizarEstilo,
  type Bloco,
  type BlocoTipo,
  type PropostaEstilo,
} from "@/lib/propostaBlocks";
import { propostaTemplatesApi } from "@/lib/propostasApi";
import { IdentidadeVisualForm } from "@/components/propostas/IdentidadeVisualForm";
import { TemplateBlockConfig } from "@/components/propostas/TemplateBlockConfig";

export default function PropostaTemplateEditor() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: template, isLoading } = useQuery({
    queryKey: ["proposta-template", id],
    queryFn: () => propostaTemplatesApi.getById(id),
    enabled: !!id,
  });

  // Estado local do editor; carregado quando o template chega.
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [instrucoesIA, setInstrucoesIA] = useState("");
  const [estilo, setEstilo] = useState<PropostaEstilo>(normalizarEstilo(null));
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [blocoAtivoId, setBlocoAtivoId] = useState<string | null>(null);
  const [alterado, setAlterado] = useState(false);

  useEffect(() => {
    if (!template) return;
    setNome(template.nome);
    setDescricao(template.descricao ?? "");
    setInstrucoesIA(template.instrucoesIA ?? "");
    setEstilo(normalizarEstilo(template.estilo));
    setBlocos(template.blocos ?? []);
    setBlocoAtivoId((template.blocos ?? [])[0]?.id ?? null);
    setAlterado(false);
  }, [template]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const salvarMutation = useMutation({
    mutationFn: () =>
      propostaTemplatesApi.update(id, {
        nome: nome.trim() || undefined,
        descricao,
        instrucoesIA,
        blocos,
        estilo,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposta-templates"] });
      queryClient.invalidateQueries({ queryKey: ["proposta-template", id] });
      setAlterado(false);
      toast({ title: "Template salvo" });
    },
    onError: (e: any) =>
      toast({
        title: "Não foi possível salvar",
        description: e?.response?.data?.errors?.[0],
        variant: "destructive",
      }),
  });

  const marcarAlterado = () => setAlterado(true);

  const atualizarBloco = (novo: Bloco) => {
    setBlocos((prev) => prev.map((b) => (b.id === novo.id ? novo : b)));
    marcarAlterado();
  };

  const adicionarBloco = (tipo: BlocoTipo) => {
    const bloco = criarBlocoDefault(tipo);
    setBlocos((prev) => [...prev, bloco]);
    setBlocoAtivoId(bloco.id);
    marcarAlterado();
  };

  const removerBloco = (blocoId: string) => {
    setBlocos((prev) => prev.filter((b) => b.id !== blocoId));
    if (blocoAtivoId === blocoId) setBlocoAtivoId(null);
    marcarAlterado();
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setBlocos((prev) => {
      const de = prev.findIndex((b) => b.id === active.id);
      const para = prev.findIndex((b) => b.id === over.id);
      return arrayMove(prev, de, para);
    });
    marcarAlterado();
  };

  const blocoAtivo = blocos.find((b) => b.id === blocoAtivoId) ?? null;

  if (isLoading) {
    return (
      <MainLayout title="Editor de Template">
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Editor de Template">
      <div className="max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/propostas/templates")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-lg font-medium font-heading">{nome || "Template"}</h2>
              <p className="text-sm text-muted-foreground">
                Monte e ordene os blocos da proposta.
              </p>
            </div>
          </div>
          <Button
            className="gap-2"
            disabled={!alterado || salvarMutation.isPending}
            onClick={() => salvarMutation.mutate()}
          >
            {salvarMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Salvar
          </Button>
        </div>

        {/* Dados do template */}
        <div className="bg-card border border-border/50 rounded-xl p-4 grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Nome</Label>
            <Input
              value={nome}
              onChange={(e) => {
                setNome(e.target.value);
                marcarAlterado();
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Descrição</Label>
            <Input
              value={descricao}
              onChange={(e) => {
                setDescricao(e.target.value);
                marcarAlterado();
              }}
            />
          </div>
          <div className="sm:col-span-2 border-t border-border/50 pt-4">
            <IdentidadeVisualForm
              estilo={estilo}
              onChange={(novo) => {
                setEstilo(novo);
                marcarAlterado();
              }}
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label className="text-xs flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-primary" /> Instruções gerais para IA (fase 2)
            </Label>
            <Textarea
              rows={2}
              placeholder="Contexto e tom que o agente de IA deve usar ao gerar propostas com este template..."
              value={instrucoesIA}
              onChange={(e) => {
                setInstrucoesIA(e.target.value);
                marcarAlterado();
              }}
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
          {/* Lista ordenável de blocos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Blocos ({blocos.length})
              </h3>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1 text-xs">
                    <Plus className="h-3 w-3" /> Adicionar
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  {BLOCO_TIPOS_VALIDOS.map((tipo) => (
                    <DropdownMenuItem key={tipo} onClick={() => adicionarBloco(tipo)}>
                      <div>
                        <p className="text-sm font-medium">{BLOCO_TIPOS[tipo].label}</p>
                        <p className="text-xs text-muted-foreground">{BLOCO_TIPOS[tipo].descricao}</p>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {blocos.length === 0 ? (
              <p className="text-xs text-muted-foreground bg-card border border-border/50 rounded-xl p-4">
                Nenhum bloco. Use "Adicionar" para montar o template.
              </p>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={blocos.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2">
                    {blocos.map((bloco) => (
                      <BlocoItem
                        key={bloco.id}
                        bloco={bloco}
                        ativo={bloco.id === blocoAtivoId}
                        onClick={() => setBlocoAtivoId(bloco.id)}
                        onRemover={() => removerBloco(bloco.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>

          {/* Configuração do bloco selecionado */}
          <div className="bg-card border border-border/50 rounded-xl p-5">
            {blocoAtivo ? (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                    {BLOCO_TIPOS[blocoAtivo.tipo].label}
                  </Badge>
                  {!blocoAtivo.visivel && (
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <EyeOff className="h-3 w-3" /> Oculto
                    </Badge>
                  )}
                </div>
                <TemplateBlockConfig bloco={blocoAtivo} onChange={atualizarBloco} />
              </>
            ) : (
              <p className="text-sm text-muted-foreground py-8 text-center">
                Selecione um bloco à esquerda para configurá-lo.
              </p>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

function BlocoItem({
  bloco,
  ativo,
  onClick,
  onRemover,
}: {
  bloco: Bloco;
  ativo: boolean;
  onClick: () => void;
  onRemover: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: bloco.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "bg-card border rounded-xl p-3 flex items-center gap-2 cursor-pointer transition-colors",
        ativo ? "border-primary ring-1 ring-primary" : "border-border/50 hover:border-border",
        isDragging && "opacity-60 shadow-lg z-10 relative",
        !bloco.visivel && "opacity-60",
      )}
      onClick={onClick}
    >
      <button
        className="touch-none text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
        aria-label="Arrastar para reordenar"
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{bloco.titulo}</p>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
          {BLOCO_TIPOS[bloco.tipo].label}
        </p>
      </div>
      {!bloco.visivel && <EyeOff className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0 text-destructive"
        onClick={(e) => {
          e.stopPropagation();
          onRemover();
        }}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

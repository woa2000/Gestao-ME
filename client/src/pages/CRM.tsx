import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Calendar, User, DollarSign, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateBR } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { OpportunityDetails } from "@/components/crm/OpportunityDetails";
import { GanharOportunidadeModal } from "@/components/crm/GanharOportunidadeModal";
import { NovaOportunidadeModal } from "@/components/crm/NovaOportunidadeModal";
import { useToast } from "@/hooks/use-toast";
import {
  funisApi,
  etapasApi,
  oportunidadesApi,
  type KanbanColumn as KanbanColumnDto,
  type Oportunidade,
} from "@/lib/crmApi";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  SortableContext,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const COLUMN_COLORS = [
  "bg-blue-500",
  "bg-yellow-500",
  "bg-orange-500",
  "bg-purple-500",
  "bg-green-500",
  "bg-pink-500",
];

function DealCard({
  deal,
  onClick,
  isOverlay = false,
}: {
  deal: Oportunidade;
  onClick?: () => void;
  isOverlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: deal.id,
    data: { type: "Deal", deal },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "bg-card p-4 rounded-xl shadow-sm border border-border/50 transition-all cursor-grab group touch-none",
        isOverlay ? "shadow-xl rotate-2 scale-105 cursor-grabbing z-50" : "hover:shadow-md",
      )}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-2">
        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-dashed">
          {deal.probabilidade != null ? `${deal.probabilidade}%` : "—"}
        </Badge>
      </div>

      <h4 className="font-bold text-sm text-foreground mb-1 leading-tight">{deal.titulo}</h4>
      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
        <User className="h-3 w-3" />
        {deal.contatoNome || "Sem contato"}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-1 text-xs font-medium text-foreground">
          <DollarSign className="h-3 w-3" />
          {(deal.valorEstimado ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {formatDateBR(deal.dataFechamentoPrevista)}
        </div>
      </div>
    </div>
  );
}

function Column({
  col,
  color,
  onCardClick,
}: {
  col: KanbanColumnDto;
  color: string;
  onCardClick: (deal: Oportunidade) => void;
}) {
  const { setNodeRef } = useSortable({
    id: col.etapaId,
    data: { type: "Column", col },
  });

  const deals = col.oportunidades;

  return (
    <div ref={setNodeRef} className="min-w-[280px] flex-1 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", color)} />
          <h3 className="font-bold text-sm text-foreground">{col.etapaNome}</h3>
          <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
            {deals.length}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          R$ {col.valorTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div className="flex-1 bg-secondary/30 rounded-2xl p-2 space-y-3 min-h-[100px]">
        <SortableContext items={deals.map((d) => d.id)} strategy={rectSortingStrategy}>
          {deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} onClick={() => onCardClick(deal)} />
          ))}
        </SortableContext>

        {deals.length === 0 && (
          <div className="h-24 border-2 border-dashed border-border/50 rounded-xl flex items-center justify-center text-muted-foreground text-xs">
            Arraste para cá
          </div>
        )}
      </div>
    </div>
  );
}

export default function CRM() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [funilId, setFunilId] = useState<string>("");
  const [selectedDeal, setSelectedDeal] = useState<Oportunidade | null>(null);
  const [dealParaGanhar, setDealParaGanhar] = useState<Oportunidade | null>(null);
  const [showNovaOportunidade, setShowNovaOportunidade] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const { data: funis = [], isLoading: loadingFunis } = useQuery({
    queryKey: ["funis"],
    queryFn: funisApi.getAll,
  });

  const funilAtivo = funilId || funis[0]?.id || "";

  const { data: columns = [], isLoading: loadingKanban } = useQuery({
    queryKey: ["kanban", funilAtivo],
    queryFn: () => oportunidadesApi.getKanban(funilAtivo),
    enabled: !!funilAtivo,
  });

  const moverMutation = useMutation({
    mutationFn: ({ id, novaEtapaId }: { id: string; novaEtapaId: string }) =>
      oportunidadesApi.mover(id, novaEtapaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban"] });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban"] });
      toast({
        title: "Não foi possível mover",
        description: "A oportunidade voltou para a etapa original.",
        variant: "destructive",
      });
    },
  });

  // QW4: cria um funil pronto para uso quando o tenant ainda não tem nenhum
  const criarFunilPadraoMutation = useMutation({
    mutationFn: async () => {
      const funil = await funisApi.create({
        nome: "Funil de Vendas",
        descricao: "Criado automaticamente",
      });
      const etapasPadrao = [
        { nome: "Prospecção", probabilidade: 10 },
        { nome: "Qualificação", probabilidade: 30 },
        { nome: "Proposta", probabilidade: 60 },
        { nome: "Negociação", probabilidade: 80 },
      ];
      for (let index = 0; index < etapasPadrao.length; index++) {
        await etapasApi.create({
          funilId: funil.id,
          nome: etapasPadrao[index].nome,
          ordem: index + 1,
          probabilidadePadrao: etapasPadrao[index].probabilidade,
        });
      }
      return funil;
    },
    onSuccess: (funil) => {
      queryClient.invalidateQueries({ queryKey: ["funis"] });
      queryClient.invalidateQueries({ queryKey: ["kanban"] });
      setFunilId(funil.id);
      toast({ title: "Funil criado!", description: "Prospecção → Qualificação → Proposta → Negociação." });
    },
    onError: () =>
      toast({ title: "Não foi possível criar o funil", variant: "destructive" }),
  });

  const perderMutation = useMutation({
    mutationFn: (id: string) => oportunidadesApi.perder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-financial-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-cash-flow"] });
      toast({ title: "Oportunidade marcada como perdida" });
      setSelectedDeal(null);
    },
  });

  const allDeals = useMemo(() => columns.flatMap((c) => c.oportunidades), [columns]);
  const activeDeal = activeId ? allDeals.find((d) => d.id === activeId) : null;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const dealId = String(active.id);
    const deal = allDeals.find((d) => d.id === dealId);
    if (!deal) return;

    // Alvo pode ser uma coluna (etapa) ou outro card (usa a etapa do card alvo)
    const overType = over.data.current?.type;
    const novaEtapaId =
      overType === "Column"
        ? String(over.id)
        : (over.data.current?.deal as Oportunidade | undefined)?.etapaFunilId;

    if (novaEtapaId && novaEtapaId !== deal.etapaFunilId) {
      moverMutation.mutate({ id: dealId, novaEtapaId });
    }
  };

  const isLoading = loadingFunis || (loadingKanban && !!funilAtivo);

  return (
    <MainLayout title="Pipeline de Vendas">
      <PageContainer>
        <PageHeader title="Pipeline" description="Gerencie suas oportunidades de negócio.">
          {funis.length > 0 && (
            <Select value={funilAtivo} onValueChange={setFunilId}>
              <SelectTrigger className="w-[220px] rounded-full">
                <SelectValue placeholder="Selecione o funil" />
              </SelectTrigger>
              <SelectContent>
                {funis.map((funil) => (
                  <SelectItem key={funil.id} value={funil.id}>
                    {funil.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            disabled={columns.length === 0}
            onClick={() => setShowNovaOportunidade(true)}
          >
            <Plus className="h-4 w-4" /> Nova Oportunidade
          </Button>
        </PageHeader>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : funis.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <h3 className="font-bold text-lg mb-2">Nenhum funil cadastrado</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Crie um funil de vendas com etapas para começar a gerenciar oportunidades —
              elas alimentam a projeção de caixa do dashboard.
            </p>
            <Button
              className="rounded-full gap-2"
              disabled={criarFunilPadraoMutation.isPending}
              onClick={() => criarFunilPadraoMutation.mutate()}
            >
              {criarFunilPadraoMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Criar funil padrão
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              Prospecção (10%) → Qualificação (30%) → Proposta (60%) → Negociação (80%)
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-6 overflow-x-auto pb-8 min-h-[600px]">
              {columns.map((col, index) => (
                <Column
                  key={col.etapaId}
                  col={col}
                  color={COLUMN_COLORS[index % COLUMN_COLORS.length]}
                  onCardClick={setSelectedDeal}
                />
              ))}
            </div>

            <DragOverlay>
              {activeDeal ? <DealCard deal={activeDeal} isOverlay /> : null}
            </DragOverlay>
          </DndContext>
        )}

        <OpportunityDetails
          isOpen={!!selectedDeal}
          onClose={() => setSelectedDeal(null)}
          deal={selectedDeal}
          onGanhar={() => selectedDeal && setDealParaGanhar(selectedDeal)}
          onPerder={() => selectedDeal && perderMutation.mutate(selectedDeal.id)}
          isPerdendo={perderMutation.isPending}
        />

        {/* RF-060: modal de confirmação/edição antes de gerar o lançamento */}
        <GanharOportunidadeModal
          oportunidade={dealParaGanhar}
          isOpen={!!dealParaGanhar}
          onClose={() => setDealParaGanhar(null)}
          onSuccess={() => setSelectedDeal(null)}
        />

        {/* RF-052: criação de oportunidade */}
        <NovaOportunidadeModal
          isOpen={showNovaOportunidade}
          onClose={() => setShowNovaOportunidade(false)}
          etapas={columns}
        />
      </PageContainer>
    </MainLayout>
  );
}

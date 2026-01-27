import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal, Calendar, User, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { OpportunityDetails } from "@/components/crm/OpportunityDetails";
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent
} from "@dnd-kit/core";
import { 
  sortableKeyboardCoordinates, 
  rectSortingStrategy, 
  SortableContext,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const columns = [
  { id: "lead", title: "Leads / Prospecção", color: "bg-blue-500" },
  { id: "qualification", title: "Qualificação", color: "bg-yellow-500" },
  { id: "proposal", title: "Proposta Enviada", color: "bg-orange-500" },
  { id: "negotiation", title: "Negociação", color: "bg-purple-500" },
  { id: "closed", title: "Fechado Ganho", color: "bg-green-500" },
];

const initialDeals = [
  {
    id: 1,
    title: "Implantação ERP - Logística Sul",
    value: 15000,
    client: "Logística Sul Ltda",
    date: "12 Dez",
    stage: "proposal",
    prob: "60%"
  },
  {
    id: 2,
    title: "Consultoria Financeira",
    value: 4500,
    client: "Padaria Central",
    date: "15 Dez",
    stage: "qualification",
    prob: "30%"
  },
  {
    id: 3,
    title: "Licença Anual - Plano Pro",
    value: 2400,
    client: "Tech Start",
    date: "Hoje",
    stage: "lead",
    prob: "10%"
  },
  {
    id: 4,
    title: "Projeto Customização",
    value: 28000,
    client: "Indústria ABC",
    date: "20 Dez",
    stage: "negotiation",
    prob: "85%"
  },
  {
    id: 5,
    title: "Treinamento Equipe",
    value: 3000,
    client: "Escola Saber",
    date: "Ontem",
    stage: "lead",
    prob: "10%"
  },
];

function DealCard({ deal, onClick, isOverlay = false }: { deal: any, onClick?: () => void, isOverlay?: boolean }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: deal.id,
    data: {
      type: 'Deal',
      deal,
    }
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
        isOverlay ? "shadow-xl rotate-2 scale-105 cursor-grabbing z-50" : "hover:shadow-md"
      )}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-2">
        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-dashed">
          {deal.prob}
        </Badge>
        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity -mr-2 -mt-2">
          <MoreHorizontal className="h-3 w-3" />
        </Button>
      </div>
      
      <h4 className="font-bold text-sm text-foreground mb-1 leading-tight">{deal.title}</h4>
      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
        <User className="h-3 w-3" />
        {deal.client}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-1 text-xs font-medium text-foreground">
          <DollarSign className="h-3 w-3" />
          {deal.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {deal.date}
        </div>
      </div>
    </div>
  );
}

function Column({ col, deals, onCardClick }: { col: any, deals: any[], onCardClick: (deal: any) => void }) {
  const { setNodeRef } = useSortable({
    id: col.id,
    data: {
      type: 'Column',
      col,
    }
  });

  return (
    <div ref={setNodeRef} className="min-w-[280px] flex-1 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", col.color)} />
          <h3 className="font-bold text-sm text-foreground">{col.title}</h3>
          <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
            {deals.length}
          </span>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6">
          <Plus className="h-3 w-3 text-muted-foreground" />
        </Button>
      </div>

      <div className="flex-1 bg-secondary/30 rounded-2xl p-2 space-y-3 min-h-[100px]">
        <SortableContext items={deals.map(d => d.id)} strategy={rectSortingStrategy}>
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
  const [deals, setDeals] = useState(initialDeals);
  const [selectedDeal, setSelectedDeal] = useState<any>(null);
  const [activeId, setActiveId] = useState<string | number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Require a small drag distance to prevent accidental drags when clicking
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveADeal = active.data.current?.type === 'Deal';
    const isOverADeal = over.data.current?.type === 'Deal';
    const isOverAColumn = over.data.current?.type === 'Column';

    if (!isActiveADeal) return;

    // Dropping over another deal
    if (isActiveADeal && isOverADeal) {
      setDeals((deals) => {
        const activeIndex = deals.findIndex((d) => d.id === activeId);
        const overIndex = deals.findIndex((d) => d.id === overId);
        
        if (deals[activeIndex].stage !== deals[overIndex].stage) {
          const newDeals = [...deals];
          newDeals[activeIndex] = { ...newDeals[activeIndex], stage: deals[overIndex].stage };
          return newDeals;
        }
        return deals;
      });
    }

    // Dropping over a column
    if (isActiveADeal && isOverAColumn) {
      setDeals((deals) => {
        const activeIndex = deals.findIndex((d) => d.id === activeId);
        if (deals[activeIndex].stage !== overId) {
          const newDeals = [...deals];
          newDeals[activeIndex] = { ...newDeals[activeIndex], stage: overId as string };
          return newDeals;
        }
        return deals;
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeDeal = deals.find(d => d.id === activeId);
    const overColumnId = columns.find(c => c.id === overId)?.id;

    // If dropped on a column directly
    if (activeDeal && overColumnId && activeDeal.stage !== overColumnId) {
       setDeals(prev => prev.map(d => d.id === activeId ? { ...d, stage: overColumnId } : d));
    }
  };

  return (
    <MainLayout title="Pipeline de Vendas">
      <PageContainer>
        <PageHeader 
          title="Pipeline" 
          description="Gerencie suas oportunidades de negócio."
        >
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-full">Todos os Funis</Button>
            <Button variant="ghost" className="rounded-full">Meus Negócios</Button>
          </div>
          <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
            <Plus className="h-4 w-4" /> Nova Oportunidade
          </Button>
        </PageHeader>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-8 min-h-[600px]">
          {columns.map((col) => (
            <Column 
              key={col.id} 
              col={col} 
              deals={deals.filter(d => d.stage === col.id)} 
              onCardClick={setSelectedDeal}
            />
          ))}
        </div>

        <DragOverlay>
          {activeId ? (
            <DealCard 
              deal={deals.find(d => d.id === activeId)} 
              isOverlay 
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      <OpportunityDetails 
        isOpen={!!selectedDeal} 
        onClose={() => setSelectedDeal(null)} 
        deal={selectedDeal} 
      />
      </PageContainer>
    </MainLayout>
  );
}
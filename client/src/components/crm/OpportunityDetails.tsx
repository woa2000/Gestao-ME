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
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  XCircle,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface OpportunityDetailsProps {
  isOpen: boolean;
  onClose: () => void;
  deal: any; // Replace with proper type
}

export function OpportunityDetails({ isOpen, onClose, deal }: OpportunityDetailsProps) {
  if (!deal) return null;

  // Mock probability calculation
  const probability = parseInt(deal.prob.replace('%', ''));

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-lg w-full overflow-y-auto">
        <SheetHeader className="space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="bg-secondary/50 px-3 py-1">
              {deal.stage === 'proposal' ? 'Proposta Enviada' : 
               deal.stage === 'negotiation' ? 'Em Negociação' : 
               deal.stage === 'qualification' ? 'Qualificação' : 'Lead'}
            </Badge>
            <div className="text-xs text-muted-foreground">
              Criado em {deal.date}
            </div>
          </div>
          
          <div>
            <SheetTitle className="text-xl font-heading leading-tight">{deal.title}</SheetTitle>
            <SheetDescription className="mt-2 flex items-center gap-2">
              <span className="font-bold text-foreground text-lg">
                R$ {deal.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </SheetDescription>
          </div>

          {/* Probability Bar */}
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-muted-foreground">Probabilidade de Fechamento</span>
              <span className={cn(
                probability > 70 ? "text-green-600" : probability > 30 ? "text-yellow-600" : "text-red-600"
              )}>{probability}%</span>
            </div>
            <Progress value={probability} className="h-2" />
          </div>
        </SheetHeader>

        <div className="space-y-8">
          {/* Client Info */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Cliente
            </h4>
            
            <div className="bg-card border border-border/50 rounded-xl p-4 flex items-start gap-4">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {deal.client.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h5 className="font-bold text-sm">{deal.client}</h5>
                <div className="space-y-1 mt-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <User className="h-3.5 w-3.5" /> Ana Souza (Contato Principal)
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" /> ana@cliente.com.br
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" /> (11) 99999-8888
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="h-8">Ver Perfil</Button>
            </div>
          </div>

          {/* Timeline / Activity */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Histórico
            </h4>
            
            <div className="relative pl-4 border-l-2 border-border/50 space-y-6">
              <div className="relative">
                <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-primary border-2 border-background" />
                <p className="text-sm font-medium">Proposta enviada</p>
                <p className="text-xs text-muted-foreground">Hoje, 14:30 por Você</p>
              </div>
              <div className="relative">
                <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-border border-2 border-background" />
                <p className="text-sm font-medium">Reunião de Qualificação</p>
                <p className="text-xs text-muted-foreground">Ontem, 10:00 com Ana Souza</p>
                <div className="mt-2 p-2 bg-secondary/50 rounded text-xs text-muted-foreground italic">
                  "Cliente demonstrou interesse no módulo financeiro..."
                </div>
              </div>
              <div className="relative">
                <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-border border-2 border-background" />
                <p className="text-sm font-medium">Oportunidade Criada</p>
                <p className="text-xs text-muted-foreground">20 Nov, 09:15</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <Label>Adicionar Nota</Label>
            <div className="flex gap-2">
              <Input placeholder="Digite uma observação..." className="flex-1" />
              <Button size="sm">Enviar</Button>
            </div>
          </div>
        </div>

        <SheetFooter className="mt-8 flex-col sm:flex-row gap-2">
          <Button variant="outline" className="w-full sm:w-auto text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20">
            <XCircle className="mr-2 h-4 w-4" /> Perda
          </Button>
          <Button className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white flex-1">
            <CheckCircle2 className="mr-2 h-4 w-4" /> Marcar como Ganho
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
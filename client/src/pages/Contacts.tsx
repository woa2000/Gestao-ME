import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  MapPin, 
  MoreHorizontal,
  Building2,
  User
} from "lucide-react";
import { cn } from "@/lib/utils";

const contacts = [
  {
    id: 1,
    name: "Ana Souza",
    role: "Diretora Financeira",
    company: "Logística Sul Ltda",
    email: "ana.souza@logsul.com.br",
    phone: "(11) 99999-1234",
    location: "São Paulo, SP",
    type: "client",
    status: "active",
    avatar: "AS",
    tags: ["VIP", "Recorrente"]
  },
  {
    id: 2,
    name: "Carlos Mendes",
    role: "Gerente de Compras",
    company: "Indústria ABC",
    email: "carlos@abc.ind.br",
    phone: "(41) 98888-5678",
    location: "Curitiba, PR",
    type: "prospect",
    status: "negotiation",
    avatar: "CM",
    tags: ["Indústria", "Novo"]
  },
  {
    id: 3,
    name: "Tech Start",
    role: "Empresa Parceira",
    company: "Tech Start Soluções",
    email: "contato@techstart.com",
    phone: "(21) 3333-4444",
    location: "Rio de Janeiro, RJ",
    type: "partner",
    status: "active",
    avatar: "TS",
    tags: ["Tecnologia", "Parceiro"]
  },
  {
    id: 4,
    name: "Fernanda Lima",
    role: "CEO",
    company: "Consultoria FL",
    email: "fernanda@flconsult.com",
    phone: "(31) 97777-2222",
    location: "Belo Horizonte, MG",
    type: "client",
    status: "inactive",
    avatar: "FL",
    tags: ["Serviços"]
  },
  {
    id: 5,
    name: "Grupo Varejo",
    role: "Holding",
    company: "Grupo Varejo Brasil",
    email: "financeiro@grupovarejo.com.br",
    phone: "(11) 3000-1000",
    location: "São Paulo, SP",
    type: "prospect",
    status: "new",
    avatar: "GV",
    tags: ["Varejo", "Enterprise"]
  },
  {
    id: 6,
    name: "Roberto Almeida",
    role: "CTO",
    company: "SoftHouse Dev",
    email: "roberto@softhouse.dev",
    phone: "(48) 99111-2233",
    location: "Florianópolis, SC",
    type: "partner",
    status: "active",
    avatar: "RA",
    tags: ["Dev", "Integração"]
  }
];

export default function Contacts() {
  return (
    <MainLayout title="Contatos">
      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nome, empresa ou email..." 
            className="pl-10 bg-card border-border/50 h-10" 
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="gap-2">
            <FilterIcon className="h-4 w-4" /> Filtros
          </Button>
          <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Novo Contato
          </Button>
        </div>
      </div>

      {/* Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {contacts.map((contact) => (
          <div 
            key={contact.id} 
            className="group bg-card rounded-2xl p-6 border border-border/50 shadow-sm hover:shadow-md hover:border-primary/20 transition-all cursor-pointer relative overflow-hidden"
          >
            {/* Top Actions */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-start gap-4 mb-4">
              <Avatar className="h-14 w-14 border-2 border-background ring-1 ring-border/50">
                <AvatarFallback className={cn(
                  "font-bold text-lg",
                  contact.type === 'client' ? "bg-blue-100 text-blue-700" :
                  contact.type === 'prospect' ? "bg-yellow-100 text-yellow-700" :
                  "bg-purple-100 text-purple-700"
                )}>
                  {contact.avatar}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-bold font-heading text-lg leading-tight group-hover:text-primary transition-colors">
                  {contact.name}
                </h3>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                  {contact.company.includes("Grupo") || contact.company.includes("Tech") ? (
                    <Building2 className="h-3 w-3" />
                  ) : (
                    <User className="h-3 w-3" />
                  )}
                  {contact.role}
                </div>
                <p className="text-xs font-medium text-foreground/70">{contact.company}</p>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Mail className="h-3.5 w-3.5" />
                <span className="truncate">{contact.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Phone className="h-3.5 w-3.5" />
                <span>{contact.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <MapPin className="h-3.5 w-3.5" />
                <span>{contact.location}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-4 border-t border-border/50">
              {contact.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-2 h-5 bg-secondary/50">
                  {tag}
                </Badge>
              ))}
              <Badge variant="outline" className={cn(
                "text-[10px] px-2 h-5 ml-auto border-0",
                contact.status === 'active' ? "bg-green-100 text-green-700" :
                contact.status === 'negotiation' ? "bg-orange-100 text-orange-700" :
                contact.status === 'new' ? "bg-blue-100 text-blue-700" :
                "bg-gray-100 text-gray-600"
              )}>
                {contact.status === 'active' ? 'Ativo' :
                 contact.status === 'negotiation' ? 'Em Negociação' :
                 contact.status === 'new' ? 'Novo' : 'Inativo'}
              </Badge>
            </div>
          </div>
        ))}
        
        {/* Add New Placeholder */}
        <div className="group border-2 border-dashed border-border/50 rounded-2xl p-6 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-secondary/30 hover:border-primary/30 transition-all min-h-[280px]">
          <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus className="h-8 w-8 text-muted-foreground group-hover:text-primary" />
          </div>
          <div className="text-center">
            <h3 className="font-bold text-lg text-muted-foreground group-hover:text-foreground">Adicionar Contato</h3>
            <p className="text-sm text-muted-foreground/70">Cadastre um novo cliente ou parceiro</p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

function FilterIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  )
}
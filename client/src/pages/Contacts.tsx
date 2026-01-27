import { useEffect, useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  MapPin, 
  MoreHorizontal,
  Building2,
  User,
  Loader2,
  Trash2,
  Pencil
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { cn } from "@/lib/utils";
import { useContatos } from "@/hooks/useContatos";
import { ContatoForm } from "@/components/contatos/ContatoForm";
import type { Contato, CreateContatoRequest } from "@/types/contato.types";

export default function Contacts() {
  const { contatos, loading, error, fetchContatos, createContato, updateContato, deleteContato } = useContatos();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedContato, setSelectedContato] = useState<Contato | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [contatoToDelete, setContatoToDelete] = useState<Contato | null>(null);

  useEffect(() => {
    fetchContatos();
  }, [fetchContatos]);

  const filteredContatos = contatos.filter(c => {
    const term = search.toLowerCase();
    return (
      c.razaoSocial.toLowerCase().includes(term) ||
      c.nomeFantasia?.toLowerCase().includes(term) ||
      c.email?.toLowerCase().includes(term) ||
      c.documento?.includes(term)
    );
  });

  const handleNewContato = () => {
    setSelectedContato(null);
    setFormOpen(true);
  };

  const handleEditContato = (contato: Contato) => {
    setSelectedContato(contato);
    setFormOpen(true);
  };

  const handleSave = async (data: CreateContatoRequest) => {
    if (selectedContato) {
      await updateContato(selectedContato.id, data);
    } else {
      await createContato(data);
    }
    setFormOpen(false);
  };

  const handleDeleteClick = (contato: Contato) => {
    setContatoToDelete(contato);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (contatoToDelete) {
      await deleteContato(contatoToDelete.id);
      setDeleteDialogOpen(false);
      setContatoToDelete(null);
    }
  };

  const getInitials = (contato: Contato) => {
    const name = contato.nomeFantasia || contato.razaoSocial;
    return name.substring(0, 2).toUpperCase();
  };

  const getTypeColor = (tipo: string) => {
    switch (tipo) {
      case 'cliente': return "bg-blue-100 text-blue-700";
      case 'fornecedor': return "bg-purple-100 text-purple-700";
      case 'ambos': return "bg-green-100 text-green-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getTypeLabel = (tipo: string) => {
    switch (tipo) {
      case 'cliente': return 'Cliente';
      case 'fornecedor': return 'Fornecedor';
      case 'ambos': return 'Cliente/Fornecedor';
      default: return tipo;
    }
  };

  return (
    <MainLayout title="Contatos">
      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nome, empresa ou email..." 
            className="pl-10 bg-card border-border/50 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button 
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleNewContato}
          >
            <Plus className="h-4 w-4" /> Novo Contato
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {loading && contatos.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && contatos.length === 0 && !error && (
        <div className="text-center py-12">
          <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum contato cadastrado</h3>
          <p className="text-muted-foreground mb-4">Comece cadastrando seu primeiro contato</p>
          <Button onClick={handleNewContato}>
            <Plus className="h-4 w-4 mr-2" /> Novo Contato
          </Button>
        </div>
      )}

      {/* Contacts Grid */}
      {filteredContatos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredContatos.map((contato) => (
            <div 
              key={contato.id} 
              className="group bg-card rounded-2xl p-6 border border-border/50 shadow-sm hover:shadow-md hover:border-primary/20 transition-all cursor-pointer relative overflow-hidden"
              onClick={() => handleEditContato(contato)}
            >
              {/* Top Actions */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditContato(contato); }}>
                      <Pencil className="h-4 w-4 mr-2" /> Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-destructive"
                      onClick={(e) => { e.stopPropagation(); handleDeleteClick(contato); }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex items-start gap-4 mb-4">
                <Avatar className="h-14 w-14 border-2 border-background ring-1 ring-border/50">
                  <AvatarFallback className={cn(
                    "font-bold text-lg",
                    getTypeColor(contato.tipoContato)
                  )}>
                    {getInitials(contato)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold font-heading text-lg leading-tight group-hover:text-primary transition-colors truncate">
                    {contato.nomeFantasia || contato.razaoSocial}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                    {contato.tipoPessoa === 'PJ' ? (
                      <Building2 className="h-3 w-3 flex-shrink-0" />
                    ) : (
                      <User className="h-3 w-3 flex-shrink-0" />
                    )}
                    <span className="truncate">{contato.razaoSocial}</span>
                  </div>
                  {contato.pessoaContato && (
                    <p className="text-xs font-medium text-foreground/70 truncate">{contato.pessoaContato}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {contato.email && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate">{contato.email}</span>
                  </div>
                )}
                {contato.telefone1 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                    <span>{contato.telefone1}</span>
                  </div>
                )}
                {(contato.cidade || contato.uf) && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                    <span>{[contato.cidade, contato.uf].filter(Boolean).join(', ')}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-border/50">
                <Badge variant="secondary" className="text-[10px] px-2 h-5 bg-secondary/50">
                  {contato.tipoPessoa}
                </Badge>
                <Badge variant="outline" className={cn(
                  "text-[10px] px-2 h-5 ml-auto border-0",
                  getTypeColor(contato.tipoContato)
                )}>
                  {getTypeLabel(contato.tipoContato)}
                </Badge>
              </div>
            </div>
          ))}
          
          {/* Add New Placeholder */}
          <div 
            className="group border-2 border-dashed border-border/50 rounded-2xl p-6 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-secondary/30 hover:border-primary/30 transition-all min-h-[280px]"
            onClick={handleNewContato}
          >
            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus className="h-8 w-8 text-muted-foreground group-hover:text-primary" />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-lg text-muted-foreground group-hover:text-foreground">Adicionar Contato</h3>
              <p className="text-sm text-muted-foreground/70">Cadastre um novo cliente ou fornecedor</p>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <ContatoForm 
        open={formOpen}
        onOpenChange={setFormOpen}
        contato={selectedContato}
        onSave={handleSave}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir contato?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o contato "{contatoToDelete?.nomeFantasia || contatoToDelete?.razaoSocial}"? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
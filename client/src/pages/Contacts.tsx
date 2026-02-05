import { useEffect, useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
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
  Building2,
  User,
  Loader2,
  Trash2,
  Pencil
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      case 'cliente': return "bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200";
      case 'fornecedor': return "bg-purple-100 text-purple-800 hover:bg-purple-200 border-purple-200";
      case 'ambos': return "bg-green-100 text-green-800 hover:bg-green-200 border-green-200";
      default: return "bg-gray-100 text-gray-800 hover:bg-gray-200 border-gray-200";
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
      <PageContainer>
        <PageHeader 
          title="Contatos" 
          description="Gerencie seus clientes e fornecedores."
        >
          <Button 
            className="gap-2"
            onClick={handleNewContato}
          >
            <Plus className="h-4 w-4" /> Novo Contato
          </Button>
        </PageHeader>

        {/* Search Bar */}
        <div className="flex mb-6 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nome, empresa ou email..." 
            className="pl-10 h-10 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Listagem de Contatos</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && contatos.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : error ? (
              <div className="bg-destructive/10 text-destructive p-4 rounded-lg mb-6">
                {error}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Contato</TableHead>
                    <TableHead>Localização</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="w-[100px] text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContatos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                        <Building2 className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                        <p>Nenhum contato encontrado.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredContatos.map((contato) => (
                      <TableRow key={contato.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleEditContato(contato)}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-border/50">
                              <AvatarFallback className={cn(
                                "text-xs font-medium",
                                getTypeColor(contato.tipoContato).split(' ')[0] // use only bg color
                              )}>
                                {getInitials(contato)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="font-medium text-sm text-foreground">
                                {contato.nomeFantasia || contato.razaoSocial}
                              </span>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                {contato.tipoPessoa === 'PJ' ? (
                                  <Building2 className="h-3 w-3" />
                                ) : (
                                  <User className="h-3 w-3" />
                                )}
                                <span className="truncate max-w-[200px]">{contato.razaoSocial}</span>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {contato.email && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Mail className="h-3.5 w-3.5" />
                                <span className="truncate max-w-[180px]">{contato.email}</span>
                              </div>
                            )}
                            {contato.telefone1 && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Phone className="h-3.5 w-3.5" />
                                <span>{contato.telefone1}</span>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {(contato.cidade || contato.uf) ? (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{[contato.cidade, contato.uf].filter(Boolean).join(', ')}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs italic">Não informado</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("font-normal border", getTypeColor(contato.tipoContato))}>
                            {getTypeLabel(contato.tipoContato)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={(e) => { e.stopPropagation(); handleEditContato(contato); }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                              onClick={(e) => { e.stopPropagation(); handleDeleteClick(contato); }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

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
      </PageContainer>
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
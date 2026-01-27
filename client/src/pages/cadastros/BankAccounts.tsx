import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contasApi, CreateContaBancariaDto, ContaBancaria } from "@/lib/contasApi";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Building2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export default function BankAccounts() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContaBancaria | null>(null);
  const [formData, setFormData] = useState<CreateContaBancariaDto>({
    nome: "",
    banco: "",
    agencia: "",
    conta: "",
    saldoInicial: 0,
    dataSaldoInicial: new Date().toISOString().split('T')[0],
  });

  const { data: contas, isLoading } = useQuery({
    queryKey: ["contas"],
    queryFn: contasApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: contasApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contas"] });
      toast({ title: "Sucesso", description: "Conta bancária criada com sucesso!" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao criar conta bancária.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateContaBancariaDto }) =>
      contasApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contas"] });
      toast({ title: "Sucesso", description: "Conta bancária atualizada com sucesso!" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao atualizar conta bancária.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: contasApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contas"] });
      toast({ title: "Sucesso", description: "Conta bancária excluída com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao excluir conta bancária.", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (item: ContaBancaria) => {
    setEditingItem(item);
    setFormData({
      nome: item.nome,
      banco: item.banco,
      agencia: item.agencia,
      conta: item.conta,
      saldoInicial: item.saldoInicial,
      dataSaldoInicial: item.dataSaldoInicial.split('T')[0],
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta conta bancária?")) {
      deleteMutation.mutate(id);
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      nome: "",
      banco: "",
      agencia: "",
      conta: "",
      saldoInicial: 0,
      dataSaldoInicial: new Date().toISOString().split('T')[0],
    });
  };

  return (
    <MainLayout title="Contas Bancárias">
      <PageContainer>
      <PageHeader 
        title="Contas Bancárias" 
        description="Gerencie suas contas bancárias e saldos."
      >
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Nova Conta
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Editar Conta" : "Nova Conta"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-medium">Nome da Conta</label>
                  <Input
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Ex: Conta Principal Santander"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Banco</label>
                  <Input
                    value={formData.banco}
                    onChange={(e) => setFormData({ ...formData, banco: e.target.value })}
                    placeholder="Ex: Santander"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Data Saldo Inicial</label>
                  <Input
                    type="date"
                    value={formData.dataSaldoInicial}
                    onChange={(e) => setFormData({ ...formData, dataSaldoInicial: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Agência</label>
                  <Input
                    value={formData.agencia}
                    onChange={(e) => setFormData({ ...formData, agencia: e.target.value })}
                    placeholder="0000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Conta</label>
                  <Input
                    value={formData.conta}
                    onChange={(e) => setFormData({ ...formData, conta: e.target.value })}
                    placeholder="00000-0"
                    required
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-medium">Saldo Inicial (R$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.saldoInicial}
                    onChange={(e) => setFormData({ ...formData, saldoInicial: parseFloat(e.target.value) })}
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingItem ? "Salvar Alterações" : "Criar Conta"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-3">
        {contas?.map((conta) => (
          <Card key={conta.id} className="relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 flex gap-2">
               <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-muted"
                  onClick={() => handleEdit(conta)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => handleDelete(conta.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
            </div>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary transform transition-transform hover:scale-105">
                <Building2 className="h-6 w-6" />
              </div>
              <div className="ml-4 space-y-1">
                <CardTitle className="text-lg font-bold">{conta.nome}</CardTitle>
                <p className="text-xs text-muted-foreground">{conta.banco}</p>
              </div>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Agência:</span>
                  <span className="font-medium">{conta.agencia}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Conta:</span>
                  <span className="font-medium">{conta.conta}</span>
                </div>
                <div className="pt-4 border-t mt-4">
                  <div className="flex justify-between items-end">
                    <span className="text-sm text-muted-foreground">Saldo Inicial</span>
                    <span className="text-lg font-bold text-green-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(conta.saldoInicial)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {contas?.length === 0 && (
          <div className="col-span-3 text-center py-12 text-muted-foreground border rounded-lg border-dashed">
            Nenhuma conta bancária cadastrada.
          </div>
        )}
      </div>
      </PageContainer>
    </MainLayout>
  );
}

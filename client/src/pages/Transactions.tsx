
import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft,
  MoreHorizontal,
  Loader2,
  Calendar,
  CreditCard,
  FolderKanban
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TransactionDetails } from "@/components/transactions/TransactionDetails";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { transactionsApi, Transaction, CreateTransactionDto } from "@/lib/transactionsApi";
import { contasApi } from "@/lib/contasApi";
import { categoriasApi } from "@/lib/categoriasApi";
import { centrosApi } from "@/lib/centrosApi";
import { contatosApi } from "@/services/contatosApi";
import { paymentMethodsApi } from "@/lib/paymentMethodsApi";
import { projectsApi } from "@/lib/projectsApi";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";

export default function Transactions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState<CreateTransactionDto>({
    descricao: "",
    valor: 0,
    dataVencimento: new Date().toISOString().split('T')[0],
    tipo: "Despesa", // Receita or Despesa
    contaBancariaId: "",
    categoriaId: "",
    centroCustoId: "",
    contatoId: "",
    formaPagamentoId: "",
    projetoId: "",
    observacao: ""
  });

  // Queries
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => transactionsApi.getAll(),
  });

  const { data: contas } = useQuery({ queryKey: ["contas"], queryFn: contasApi.getAll });
  const { data: categorias } = useQuery({ queryKey: ["categorias"], queryFn: categoriasApi.getAll });
  const { data: centros } = useQuery({ queryKey: ["centros"], queryFn: centrosApi.getAll });
  const { data: contatos } = useQuery({ queryKey: ["contatos"], queryFn: () => contatosApi.getAll() });
  const { data: formasPagamento } = useQuery({ queryKey: ["paymentMethods"], queryFn: paymentMethodsApi.getAll });
  const { data: projetos } = useQuery({ queryKey: ["projects"], queryFn: projectsApi.getAll });

  // Mutations
  const createMutation = useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast({ title: "Sucesso", description: "Lançamento criado com sucesso!" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao criar lançamento.", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      descricao: "",
      valor: 0,
      dataVencimento: new Date().toISOString().split('T')[0],
      tipo: "Despesa",
      contaBancariaId: "",
      categoriaId: "",
      centroCustoId: "",
      contatoId: "",
      formaPagamentoId: "",
      projetoId: "",
      observacao: ""
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Filter out empty optional fields to avoid backend errors if Guid parsing fails on empty strings
    const submitData: any = { ...formData };
    if (!submitData.centroCustoId) delete submitData.centroCustoId;
    if (!submitData.formaPagamentoId) delete submitData.formaPagamentoId;
    if (!submitData.projetoId) delete submitData.projetoId;
    
    // Ensure value is positive, backend handles sign based on Type? 
    // Usually frontend sends absolute value and backend/frontend handles display.
    // Let's assume absolute value for now.
    submitData.valor = Math.abs(parseFloat(submitData.valor.toString()));

    createMutation.mutate(submitData);
  };

  const calculateTotal = (type: string) => {
    if (!transactions) return 0;
    return transactions
      .filter(t => t.tipo === type)
      .reduce((acc, curr) => acc + curr.valor, 0);
  };

  const totalReceitas = calculateTotal("Receita");
  const totalDespesas = calculateTotal("Despesa");
  const resultado = totalReceitas - totalDespesas;

  return (
    <MainLayout title="Transações">
      <PageContainer>
        <PageHeader 
          title="Transações" 
          description="Gerencie todas as entradas e saídas financeiras."
        >
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" /> Exportar
            </Button>
            
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4" /> Nova Transação
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Novo Lançamento</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Tipo */}
                    <div className="col-span-2">
                      <label className="text-sm font-medium mb-2 block">Tipo de Lançamento</label>
                      <div className="flex gap-4">
                        <div 
                          className={cn(
                            "flex-1 p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-center gap-2",
                            formData.tipo === "Receita" 
                              ? "bg-green-50 border-green-200 text-green-700 ring-2 ring-green-500/20" 
                              : "hover:bg-muted/50"
                          )}
                          onClick={() => setFormData({ ...formData, tipo: "Receita" })}
                        >
                          <ArrowDownLeft className="h-5 w-5" />
                          <span className="font-medium">Receita</span>
                        </div>
                        <div 
                          className={cn(
                            "flex-1 p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-center gap-2",
                            formData.tipo === "Despesa" 
                              ? "bg-red-50 border-red-200 text-red-700 ring-2 ring-red-500/20" 
                              : "hover:bg-muted/50"
                          )}
                          onClick={() => setFormData({ ...formData, tipo: "Despesa" })}
                        >
                          <ArrowUpRight className="h-5 w-5" />
                          <span className="font-medium">Despesa</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 col-span-2">
                      <label className="text-sm font-medium">Descrição</label>
                      <Input
                        value={formData.descricao}
                        onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                        placeholder="Ex: Pagamento de Fornecedor"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Valor (R$)</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.valor}
                        onChange={(e) => setFormData({ ...formData, valor: parseFloat(e.target.value) })}
                        placeholder="0.00"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Data Vencimento</label>
                      <Input
                        type="date"
                        value={formData.dataVencimento}
                        onChange={(e) => setFormData({ ...formData, dataVencimento: e.target.value })}
                        required
                      />
                    </div>

                     <div className="space-y-2">
                      <label className="text-sm font-medium">Conta Bancária</label>
                      <Select
                        value={formData.contaBancariaId}
                        onValueChange={(value) => setFormData({ ...formData, contaBancariaId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                          {contas?.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Categoria</label>
                      <Select
                        value={formData.categoriaId}
                        onValueChange={(value) => setFormData({ ...formData, categoriaId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                           {categorias?.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Contato (Cliente/Fornecedor)</label>
                      <Select
                        value={formData.contatoId}
                        onValueChange={(value) => setFormData({ ...formData, contatoId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                           {contatos?.map((c: any) => (
                            <SelectItem key={c.id} value={c.id}>{c.nomeFantasia || c.razaoSocial}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Centro de Custo (Opcional)</label>
                      <Select
                        value={formData.centroCustoId}
                        onValueChange={(value) => setFormData({ ...formData, centroCustoId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                           {centros?.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* New Fields */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Forma de Pagamento (Opcional)</label>
                      <Select
                        value={formData.formaPagamentoId}
                        onValueChange={(value) => setFormData({ ...formData, formaPagamentoId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                           {formasPagamento?.map((item) => (
                            <SelectItem key={item.id} value={item.id}>{item.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Projeto (Opcional)</label>
                      <Select
                        value={formData.projetoId}
                        onValueChange={(value) => setFormData({ ...formData, projetoId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                           {projetos?.map((item) => (
                            <SelectItem key={item.id} value={item.id}>{item.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 col-span-2">
                      <label className="text-sm font-medium">Observação</label>
                      <Input
                        value={formData.observacao || ''}
                        onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                        placeholder="Detalhes adicionais..."
                      />
                    </div>

                  </div>
                  <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                    {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Criar Lançamento
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </PageHeader>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar transações..." className="pl-10 bg-card border-border/50" />
            </div>
            <Button variant="outline" size="icon" className="shrink-0">
              <Filter className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Entradas</p>
            <p className="text-lg font-bold text-foreground">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalReceitas)}
            </p>
          </div>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-700">
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Saídas</p>
            <p className="text-lg font-bold text-foreground">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalDespesas)}
            </p>
          </div>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
            <Filter className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Resultado</p>
            <p className={cn("text-lg font-bold", resultado >= 0 ? "text-green-600" : "text-red-600")}>
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(resultado)}
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="w-[300px]">Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Conta</TableHead>
              <TableHead>Projeto</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions?.map((t) => (
              <TableRow 
                key={t.id} 
                className="hover:bg-secondary/30 transition-colors cursor-pointer"
                onClick={() => setSelectedTransaction(t)}
              >
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center border shrink-0",
                      t.tipo === "Receita" 
                        ? "bg-green-50 border-green-100 text-green-600" 
                        : "bg-red-50 border-red-100 text-red-600"
                    )}>
                      {t.tipo === "Receita" ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </div>
                    <div>
                      <div className="truncate">{t.descricao}</div>
                      <div className="text-xs text-muted-foreground truncate max-w-[200px]">{t.contatoNome}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{t.categoriaNome}</TableCell>
                <TableCell className="text-muted-foreground">{t.contaBancariaNome}</TableCell>
                <TableCell>
                  {t.projetoNome && (
                    <div className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded">
                      <FolderKanban className="h-3 w-3" />
                      {t.projetoNome}
                    </div>
                  )}
                </TableCell>
                <TableCell>{new Date(t.dataVencimento).toLocaleDateString()}</TableCell>
                <TableCell>
                  {t.dataPagamento && (
                    <div className="flex items-center gap-1 text-xs font-medium text-green-600">
                      {t.formaPagamentoNome && <CreditCard className="h-3 w-3" />}
                      {new Date(t.dataPagamento).toLocaleDateString()}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={t.status === "Pago" || t.status === "Recebido" ? "default" : "secondary"} className="font-medium">
                    {t.status}
                  </Badge>
                </TableCell>
                <TableCell className={cn(
                  "text-right font-bold",
                  t.tipo === "Receita" ? "text-green-600" : "text-foreground"
                )}>
                  {t.tipo === "Receita" ? "+" : "-"} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.valor)}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {transactions?.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  Nenhum lançamento encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        )}
      </div>

      <TransactionDetails 
        isOpen={!!selectedTransaction} 
        onClose={() => setSelectedTransaction(null)}
        transaction={selectedTransaction}
      />
      </PageContainer>
    </MainLayout>
  );
}
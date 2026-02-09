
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
import { 
  transactionsApi, 
  Transaction, 
  CreateTransactionDto,
  PeriodicidadeTipo,
  TipoRepeticao
} from "@/lib/transactionsApi";
import { contasApi, ContaBancaria } from "@/lib/contasApi";
import { categoriasApi, Categoria } from "@/lib/categoriasApi";
import { centrosApi, CentroCusto } from "@/lib/centrosApi";
import { contatosApi } from "@/services/contatosApi";
import { paymentMethodsApi, FormaPagamento } from "@/lib/paymentMethodsApi";
import { projectsApi, Projeto } from "@/lib/projectsApi";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyInput } from "@/hooks/useCurrencyInput";
import { SearchableSelect, SearchableSelectOption } from "@/components/ui/searchable-select";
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
  const [usarDataFim, setUsarDataFim] = useState(true); // true = Data Fim, false = Número de Ocorrências
  
  // Currency Input Hook
  const currencyInput = useCurrencyInput(0);
  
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
    observacao: "",
    // Campos de Recorrência
    competencia: new Date().toISOString().split('T')[0],
    periodicidade: "Unica" as PeriodicidadeTipo,
    tipoRepeticao: "Unica" as TipoRepeticao,
    numeroParcelas: undefined,
    dataFimRecorrencia: undefined,
    numeroOcorrencias: undefined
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
      observacao: "",
      // Campos de Recorrência
      competencia: new Date().toISOString().split('T')[0],
      periodicidade: "Unica" as PeriodicidadeTipo,
      tipoRepeticao: "Unica" as TipoRepeticao,
      numeroParcelas: undefined,
      dataFimRecorrencia: undefined,
      numeroOcorrencias: undefined
    });
    currencyInput.setValue(0);
    setUsarDataFim(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Filter out empty optional fields to avoid backend errors if Guid parsing fails on empty strings
    const submitData: any = { ...formData };
    if (!submitData.centroCustoId) delete submitData.centroCustoId;
    if (!submitData.formaPagamentoId) delete submitData.formaPagamentoId;
    if (!submitData.projetoId) delete submitData.projetoId;
    if (!submitData.contatoId) delete submitData.contatoId;
    
    // Use currency input numeric value
    submitData.valor = Math.abs(currencyInput.numericValue);

    createMutation.mutate(submitData);
  };

  const calculateTotal = (type: string) => {
    if (!transactions) return 0;
    return transactions
      .filter((t: Transaction) => t.tipo === type)
      .reduce((acc: number, curr: Transaction) => acc + curr.valor, 0);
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
                        value={currencyInput.displayValue}
                        onChange={currencyInput.handleChange}
                        placeholder="R$ 0,00"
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
                      <SearchableSelect
                        options={contas?.map((c: ContaBancaria) => ({ value: c.id, label: c.nome })) || []}
                        value={formData.contaBancariaId}
                        onValueChange={(value) => setFormData({ ...formData, contaBancariaId: value })}
                        placeholder="Selecione uma conta..."
                        searchPlaceholder="Buscar conta..."
                        emptyMessage="Nenhuma conta encontrada."
                        allowClear={false}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Categoria</label>
                      <SearchableSelect
                        options={categorias?.map((c: Categoria) => ({ value: c.id, label: c.nome })) || []}
                        value={formData.categoriaId}
                        onValueChange={(value) => setFormData({ ...formData, categoriaId: value })}
                        placeholder="Selecione uma categoria..."
                        searchPlaceholder="Buscar categoria..."
                        emptyMessage="Nenhuma categoria encontrada."
                        allowClear={false}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Contato (Cliente/Fornecedor)</label>
                      <SearchableSelect
                        options={contatos?.map((c: any) => ({ value: c.id, label: c.nomeFantasia || c.razaoSocial })) || []}
                        value={formData.contatoId}
                        onValueChange={(value) => setFormData({ ...formData, contatoId: value })}
                        placeholder="Selecione um contato..."
                        searchPlaceholder="Buscar contato..."
                        emptyMessage="Nenhum contato encontrado."
                        allowClear={true}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Centro de Custo (Opcional)</label>
                      <SearchableSelect
                        options={centros?.map((c: CentroCusto) => ({ value: c.id, label: c.nome })) || []}
                        value={formData.centroCustoId}
                        onValueChange={(value) => setFormData({ ...formData, centroCustoId: value })}
                        placeholder="Selecione um centro..."
                        searchPlaceholder="Buscar centro..."
                        emptyMessage="Nenhum centro encontrado."
                        allowClear={true}
                      />
                    </div>
                    
                    {/* New Fields */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Forma de Pagamento (Opcional)</label>
                      <SearchableSelect
                        options={formasPagamento?.map((item: FormaPagamento) => ({ value: item.id, label: item.nome })) || []}
                        value={formData.formaPagamentoId}
                        onValueChange={(value) => setFormData({ ...formData, formaPagamentoId: value })}
                        placeholder="Selecione uma forma..."
                        searchPlaceholder="Buscar forma de pagamento..."
                        emptyMessage="Nenhuma forma encontrada."
                        allowClear={true}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Projeto (Opcional)</label>
                      <SearchableSelect
                        options={projetos?.map((item: Projeto) => ({ value: item.id, label: item.nome })) || []}
                        value={formData.projetoId}
                        onValueChange={(value) => setFormData({ ...formData, projetoId: value })}
                        placeholder="Selecione um projeto..."
                        searchPlaceholder="Buscar projeto..."
                        emptyMessage="Nenhum projeto encontrado."
                        allowClear={true}
                      />
                    </div>

                    <div className="space-y-2 col-span-2">
                      <label className="text-sm font-medium">Observação</label>
                      <Input
                        value={formData.observacao || ''}
                        onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                        placeholder="Detalhes adicionais..."
                      />
                    </div>

                    {/* ========== CAMPOS DE RECORRÊNCIA ========== */}

                    <div className="col-span-2 border-t pt-4 mt-2">
                      <h3 className="text-sm font-semibold text-foreground mb-3">🔄 Configuração de Recorrência</h3>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Competência *</label>
                      <Input
                        type="date"
                        value={formData.competencia}
                        onChange={(e) => setFormData({ ...formData, competencia: e.target.value })}
                        required
                      />
                      <p className="text-xs text-muted-foreground">Mês/ano de referência contábil</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Tipo de Repetição</label>
                      <Select 
                        value={formData.tipoRepeticao}
                        onValueChange={(value) => {
                          const newTipoRepeticao = value as TipoRepeticao;
                          setFormData({ 
                            ...formData, 
                            tipoRepeticao: newTipoRepeticao,
                            // Limpar campos condicionais
                            numeroParcelas: undefined,
                            dataFimRecorrencia: undefined,
                            numeroOcorrencias: undefined,
                            periodicidade: newTipoRepeticao === "Unica" ? "Unica" : formData.periodicidade
                          });
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Unica">Única (sem repetição)</SelectItem>
                          <SelectItem value="Parcelada">Parcelada (divide em N vezes)</SelectItem>
                          <SelectItem value="Fixa">Fixa (recorrência contínua)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {formData.tipoRepeticao !== "Unica" && (
                      <div className="space-y-2 col-span-2">
                        <label className="text-sm font-medium">Periodicidade</label>
                        <Select 
                          value={formData.periodicidade}
                          onValueChange={(value) => setFormData({ ...formData, periodicidade: value as PeriodicidadeTipo })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Unica">Única</SelectItem>
                            <SelectItem value="Diaria">Diária (apenas dias úteis)</SelectItem>
                            <SelectItem value="Semanal">Semanal</SelectItem>
                            <SelectItem value="Mensal">Mensal</SelectItem>
                            <SelectItem value="Anual">Anual</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {formData.tipoRepeticao === "Parcelada" && (
                      <div className="space-y-2 col-span-2">
                        <label className="text-sm font-medium">Número de Parcelas *</label>
                        <Input
                          type="number"
                          min="2"
                          value={formData.numeroParcelas || ''}
                          onChange={(e) => setFormData({ ...formData, numeroParcelas: parseInt(e.target.value) || undefined })}
                          placeholder="Ex: 12"
                          required
                        />
                        {formData.numeroParcelas && currencyInput.numericValue > 0 && (
                          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-900 font-medium">
                              📦 {formData.numeroParcelas} parcelas de{' '}
                              {new Intl.NumberFormat('pt-BR', { 
                                style: 'currency', 
                                currency: 'BRL' 
                              }).format(currencyInput.numericValue / formData.numeroParcelas)}
                            </p>
                            <p className="text-xs text-blue-700 mt-1">
                              As parcelas serão criadas automaticamente com vencimento mensal
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {formData.tipoRepeticao === "Fixa" && (
                      <>
                        <div className="col-span-2 flex gap-2">
                          <Button 
                            type="button"
                            variant={usarDataFim ? 'default' : 'outline'}
                            onClick={() => {
                              setUsarDataFim(true);
                              setFormData({ ...formData, numeroOcorrencias: undefined });
                            }}
                            className="flex-1"
                          >
                            📅 Data Fim
                          </Button>
                          <Button 
                            type="button"
                            variant={!usarDataFim ? 'default' : 'outline'}
                            onClick={() => {
                              setUsarDataFim(false);
                              setFormData({ ...formData, dataFimRecorrencia: undefined });
                            }}
                            className="flex-1"
                          >
                            🔢 Número de Ocorrências
                          </Button>
                        </div>

                        {usarDataFim ? (
                          <div className="space-y-2 col-span-2">
                            <label className="text-sm font-medium">Data Fim *</label>
                            <Input
                              type="date"
                              value={formData.dataFimRecorrencia || ''}
                              onChange={(e) => setFormData({ ...formData, dataFimRecorrencia: e.target.value })}
                              min={formData.dataVencimento}
                              required
                            />
                            <p className="text-xs text-muted-foreground">
                              Lançamentos serão criados automaticamente até esta data
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2 col-span-2">
                            <label className="text-sm font-medium">Número de Ocorrências *</label>
                            <Input
                              type="number"
                              min="1"
                              max="999"
                              value={formData.numeroOcorrencias || ''}
                              onChange={(e) => setFormData({ ...formData, numeroOcorrencias: parseInt(e.target.value) || undefined })}
                              placeholder="Ex: 12"
                              required
                            />
                            <p className="text-xs text-muted-foreground">
                              Quantas vezes este lançamento deve se repetir?
                            </p>
                          </div>
                        )}

                        {formData.periodicidade && formData.periodicidade !== "Unica" && (
                          <div className="col-span-2">
                            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                              <p className="text-sm text-purple-900 font-medium">
                                🔄 Este lançamento se repetirá: <strong>{formData.periodicidade.toLowerCase()}</strong>
                              </p>
                              {formData.periodicidade === "Diaria" && (
                                <p className="text-xs text-purple-700 mt-1">
                                  Apenas em dias úteis (segunda a sexta-feira)
                                </p>
                              )}
                              {formData.periodicidade === "Mensal" && (
                                <p className="text-xs text-purple-700 mt-1">
                                  Sempre no mesmo dia do mês
                                </p>
                              )}
                              {formData.periodicidade === "Anual" && (
                                <p className="text-xs text-purple-700 mt-1">
                                  Sempre no mesmo dia e mês de cada ano
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}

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
              <TableHead>Competência</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions?.map((t: Transaction) => (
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
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{t.descricao}</div>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        {t.contatoNome && (
                          <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                            {t.contatoNome}
                          </div>
                        )}
                        {/* Badge Parcelado */}
                        {t.tipoRepeticao === "Parcelada" && t.parcelaAtual && t.numeroParcelas && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            📦 {t.parcelaAtual}/{t.numeroParcelas}
                          </Badge>
                        )}
                        {/* Badge Recorrente */}
                        {t.tipoRepeticao === "Fixa" && t.recorrenciaAtiva && (
                          <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                            🔄 Recorrente
                          </Badge>
                        )}
                        {/* Badge Projeto */}
                        {t.projetoNome && (
                          <Badge variant="outline" className="text-xs">
                            <FolderKanban className="h-3 w-3 mr-1" />
                            {t.projetoNome}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{t.categoriaNome}</TableCell>
                <TableCell className="text-muted-foreground">{t.contaBancariaNome}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-xs">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    {new Date(t.competencia).toLocaleDateString('pt-BR', { month: '2-digit', year: 'numeric' })}
                  </div>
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

import { useState, useMemo, Fragment, useEffect, useRef } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
  FolderKanban,
  Trash2,
  X,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  History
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
import { cartaoApi, CartaoCredito } from "@/lib/cartaoApi";
import { relatoriosApi } from "@/lib/relatoriosApi";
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
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";

export default function Transactions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [usarDataFim, setUsarDataFim] = useState(true);

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [showAccountBreakdown, setShowAccountBreakdown] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdicionais, setShowAdicionais] = useState(false);
  const [showRecorrencia, setShowRecorrencia] = useState(false);

  // Navigation & Filter state
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [filterTipo, setFilterTipo] = useState<"" | "Receita" | "Despesa">("");
  const [filterStatus, setFilterStatus] = useState<"" | "Pendente" | "Vencido" | "Pago">("");
  const [liquidarTargetId, setLiquidarTargetId] = useState<string | null>(null);
  const [liquidarDate, setLiquidarDate] = useState(new Date().toISOString().split('T')[0]);

  const searchRef = useRef<HTMLInputElement>(null);
  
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
    queryKey: ["transactions", format(currentMonth, 'yyyy-MM'), filterTipo],
    queryFn: () => transactionsApi.getAll({
      dataInicio: format(startOfMonth(currentMonth), 'yyyy-MM-dd'),
      dataFim: format(endOfMonth(currentMonth), 'yyyy-MM-dd'),
      tipo: filterTipo || undefined,
    }),
  });

  const { data: contas } = useQuery({ queryKey: ["contas"], queryFn: contasApi.getAll });
  const { data: cartoes } = useQuery<CartaoCredito[]>({ queryKey: ["cartoes"], queryFn: cartaoApi.getAll });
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
      queryClient.invalidateQueries({ queryKey: ["cartoes"] });
      queryClient.invalidateQueries({ queryKey: ["faturas"] });
      queryClient.invalidateQueries({ queryKey: ["compras"] });
      toast({ title: "Sucesso", description: "Lançamento criado com sucesso!" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao criar lançamento.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: transactionsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["cartoes"] });
      queryClient.invalidateQueries({ queryKey: ["faturas"] });
      queryClient.invalidateQueries({ queryKey: ["compras"] });
      toast({ title: "Sucesso", description: "Lançamento excluído com sucesso!" });
      setDeleteTargetId(null);
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao excluir lançamento.", variant: "destructive" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => transactionsApi.delete(id)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["cartoes"] });
      queryClient.invalidateQueries({ queryKey: ["faturas"] });
      queryClient.invalidateQueries({ queryKey: ["compras"] });
      toast({ title: "Sucesso", description: `${selectedIds.size} lançamento(s) excluído(s)!` });
      setSelectedIds(new Set());
      setShowBulkDeleteConfirm(false);
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao excluir lançamentos.", variant: "destructive" });
    },
  });

  const liquidarMutation = useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) =>
      transactionsApi.liquidar(id, { dataPagamento: date }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["cartoes"] });
      queryClient.invalidateQueries({ queryKey: ["faturas"] });
      queryClient.invalidateQueries({ queryKey: ["compras"] });
      toast({ title: "Sucesso", description: "Lançamento baixado com sucesso!" });
      setLiquidarTargetId(null);
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao baixar lançamento.", variant: "destructive" });
    },
  });

  // RF-012: conciliação manual (tick contra o extrato bancário)
  const conciliarMutation = useMutation({
    mutationFn: ({ id, conciliado }: { id: string; conciliado: boolean }) =>
      transactionsApi.conciliar(id, conciliado),
    onSuccess: (_, { conciliado }) => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast({ title: conciliado ? "Lançamento conciliado" : "Conciliação desfeita" });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao conciliar lançamento.", variant: "destructive" });
    },
  });

  // RF-073: exportação CSV com os filtros do mês corrente
  const handleExport = async () => {
    try {
      await relatoriosApi.exportLancamentos({
        DataInicio: format(startOfMonth(currentMonth), "yyyy-MM-dd"),
        DataFim: format(endOfMonth(currentMonth), "yyyy-MM-dd"),
        ...(filterTipo ? { Tipo: filterTipo } : {}),
      });
    } catch {
      toast({ title: "Erro", description: "Falha ao exportar CSV.", variant: "destructive" });
    }
  };

  // Filtered transactions (frontend-side status + search filter)
  const filteredTransactions = useMemo(() => {
    if (!transactions) return [] as Transaction[];
    const today = new Date().toISOString().split('T')[0];
    let result = transactions as Transaction[];
    if (filterStatus === "Vencido") {
      result = result.filter((t) => t.dataVencimento < today && t.status === "Pendente");
    } else if (filterStatus === "Pago") {
      result = result.filter((t) => t.status === "Pago" || t.status === "Recebido");
    } else if (filterStatus) {
      result = result.filter((t) => t.status === filterStatus);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (t) =>
          t.descricao?.toLowerCase().includes(q) ||
          t.categoriaNome?.toLowerCase().includes(q) ||
          t.contaBancariaNome?.toLowerCase().includes(q) ||
          t.contatoNome?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [transactions, filterStatus, searchQuery]);

  // Selection helpers
  const toggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (filteredTransactions.length === 0) return;
    if (selectedIds.size === filteredTransactions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTransactions.map((t: Transaction) => t.id)));
    }
  };

  const isAllSelected = filteredTransactions.length > 0 && selectedIds.size === filteredTransactions.length;
  const isIndeterminate = selectedIds.size > 0 && !isAllSelected;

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
      cartaoCreditoId: undefined,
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
    if (!submitData.cartaoCreditoId) delete submitData.cartaoCreditoId;
    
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

  const isCurrentMonth = format(currentMonth, 'yyyy-MM') === format(new Date(), 'yyyy-MM');

  const accountSummaries = useMemo(() => {
    if (!transactions) return [];
    type AccountSummary = { id: string; nome: string; banco: string; receitas: number; despesas: number };
    const map = new Map<string, AccountSummary>();
    (transactions as Transaction[]).forEach((t: Transaction) => {
      if (!t.contaBancariaId) return;
      if (!map.has(t.contaBancariaId)) {
        const conta = (contas as ContaBancaria[] | undefined)?.find(c => c.id === t.contaBancariaId);
        map.set(t.contaBancariaId, {
          id: t.contaBancariaId,
          nome: t.contaBancariaNome || conta?.nome || 'Conta Desconhecida',
          banco: conta?.banco || '',
          receitas: 0,
          despesas: 0,
        });
      }
      const entry = map.get(t.contaBancariaId)!;
      if (t.tipo === 'Receita') {
        entry.receitas += t.valor;
      } else {
        entry.despesas += t.valor;
      }
    });
    return Array.from(map.values());
  }, [transactions, contas]);

  const groupedTransactions = useMemo(() => {
    type Group = {
      date: string;
      label: string;
      transactions: Transaction[];
      subtotalReceitas: number;
      subtotalDespesas: number;
    };
    const map = new Map<string, Group>();
    filteredTransactions.forEach((t: Transaction) => {
      const date = t.dataVencimento;
      if (!map.has(date)) {
        const d = new Date(date + 'T12:00:00');
        const label = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
        map.set(date, { date, label, transactions: [], subtotalReceitas: 0, subtotalDespesas: 0 });
      }
      const group = map.get(date)!;
      group.transactions.push(t);
      if (t.tipo === 'Receita') group.subtotalReceitas += t.valor;
      else group.subtotalDespesas += t.valor;
    });
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredTransactions]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if ((e.key === 'n' || e.key === 'N') && !isInInput && !isDialogOpen) {
        e.preventDefault();
        setIsDialogOpen(true);
      }
      if (e.key === '/' && !isInInput) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isDialogOpen]);

  return (
    <MainLayout title="Transações">
      <PageContainer className="max-w-7xl">
        <PageHeader 
          title="Transações" 
          description="Gerencie todas as entradas e saídas financeiras."
        >
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={handleExport}>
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

                    <div className="space-y-2 col-span-2">
                      <label className="text-sm font-medium">Contato <span className="text-muted-foreground font-normal">(Opcional)</span></label>
                      <SearchableSelect
                        options={contatos?.map((c: any) => ({ value: c.id, label: c.nomeFantasia || c.razaoSocial })) || []}
                        value={formData.contatoId || ""}
                        onValueChange={(value) => setFormData({ ...formData, contatoId: value || "" })}
                        placeholder="Selecione um contato..."
                        searchPlaceholder="Buscar contato..."
                        emptyMessage="Nenhum contato encontrado."
                        allowClear={true}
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

                    {formData.tipo === "Despesa" && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Cartão de Crédito <span className="text-muted-foreground font-normal">(Opcional)</span>
                        </label>
                        <SearchableSelect
                          options={cartoes?.map((c: CartaoCredito) => ({ value: c.id, label: c.nome })) || []}
                          value={formData.cartaoCreditoId ?? ""}
                          onValueChange={(value) => {
                            const card = cartoes?.find((c: CartaoCredito) => c.id === value);
                            setFormData({
                              ...formData,
                              cartaoCreditoId: value || undefined,
                              contaBancariaId: card ? card.contaBancariaId : formData.contaBancariaId,
                            });
                          }}
                          placeholder="Selecione um cartão..."
                          searchPlaceholder="Buscar cartão..."
                          emptyMessage="Nenhum cartão encontrado."
                          allowClear={true}
                        />
                        {formData.cartaoCreditoId && (
                          <p className="text-xs text-muted-foreground">
                            A compra será adicionada à fatura do período correspondente.
                          </p>
                        )}
                      </div>
                    )}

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

                    {/* Progressive Disclosure: Informações Adicionais */}
                    <div className="col-span-2 border-t pt-3 mt-1">
                      <button
                        type="button"
                        onClick={() => setShowAdicionais(!showAdicionais)}
                        className="flex items-center gap-2 text-sm font-medium w-full text-left hover:text-foreground/80 transition-colors"
                      >
                        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", showAdicionais && "rotate-180")} />
                        Informações adicionais
                        <Badge variant="secondary" className="text-xs ml-1">Opcional</Badge>
                      </button>
                    </div>

                    {showAdicionais && (<>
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
                    </>)}

                    {/* ========== CAMPOS DE RECORRÊNCIA ========== */}

                    <div className="col-span-2 border-t pt-3 mt-1">
                      <button
                        type="button"
                        onClick={() => setShowRecorrencia(!showRecorrencia)}
                        className="flex items-center gap-2 text-sm font-medium w-full text-left hover:text-foreground/80 transition-colors"
                      >
                        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", showRecorrencia && "rotate-180")} />
                        🔄 Recorrência
                        <Badge variant="secondary" className="text-xs ml-1">Opcional</Badge>
                      </button>
                    </div>

                    {showRecorrencia && (<>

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
                    </>)}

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
              <Input
                ref={searchRef}
                placeholder="Buscar por descrição, categoria, conta... (/)"
                className="pl-10 pr-8 bg-card border-border/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Limpar busca"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {(filterTipo || filterStatus) && (
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <span className="text-xs text-muted-foreground">Filtros ativos:</span>
            {filterTipo && (
              <Badge variant="secondary" className="gap-1 pr-1 text-xs font-medium">
                {filterTipo === "Receita" ? "Receitas" : "Despesas"}
                <button
                  type="button"
                  aria-label="Remover filtro de tipo"
                  onClick={() => setFilterTipo("")}
                  className="ml-0.5 rounded hover:bg-muted transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filterStatus && (
              <Badge variant="secondary" className="gap-1 pr-1 text-xs font-medium">
                {filterStatus === "Pago" ? "Pagos" : filterStatus === "Pendente" ? "Pendentes" : "Vencidos"}
                <button
                  type="button"
                  aria-label="Remover filtro de status"
                  onClick={() => setFilterStatus("")}
                  className="ml-0.5 rounded hover:bg-muted transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <button
              type="button"
              onClick={() => { setFilterTipo(""); setFilterStatus(""); }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
            >
              Limpar tudo
            </button>
          </div>
        )}

        {/* Month Navigation + Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-border/50">
          {/* Month Navigation */}
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-semibold min-w-[160px] text-center capitalize">
              {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-muted-foreground"
              onClick={() => setCurrentMonth(new Date())}
            >
              Mês atual
            </Button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Tipo filter */}
            <div className="flex rounded-lg overflow-hidden border border-border/50 text-xs">
              {(["", "Receita", "Despesa"] as const).map((tipo) => (
                <button
                  key={tipo}
                  onClick={() => setFilterTipo(tipo)}
                  className={cn(
                    "px-3 py-1.5 font-medium transition-colors",
                    filterTipo === tipo
                      ? tipo === "Receita"
                        ? "bg-green-600 text-white"
                        : tipo === "Despesa"
                        ? "bg-red-600 text-white"
                        : "bg-primary text-primary-foreground"
                      : "hover:bg-muted/50 text-muted-foreground"
                  )}
                >
                  {tipo === "" ? "Todos" : tipo === "Receita" ? "Receitas" : "Despesas"}
                </button>
              ))}
            </div>
            {/* Status filter */}
            <div className="flex rounded-lg overflow-hidden border border-border/50 text-xs">
              {(["", "Pendente", "Vencido", "Pago"] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={cn(
                    "px-3 py-1.5 font-medium transition-colors",
                    filterStatus === status
                      ? status === "Pendente"
                        ? "bg-amber-500 text-white"
                        : status === "Vencido"
                        ? "bg-red-600 text-white"
                        : status === "Pago"
                        ? "bg-green-600 text-white"
                        : "bg-primary text-primary-foreground"
                      : "hover:bg-muted/50 text-muted-foreground"
                  )}
                >
                  {status === "" ? "Todos" : status === "Pago" ? "Pagos" : status === "Pendente" ? "Pendentes" : "Vencidos"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Historical month indicator */}
        {!isCurrentMonth && (
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300 mb-4">
            <History className="h-4 w-4 shrink-0" />
            <span>Histórico: <span className="font-semibold capitalize">{currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span></span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-6 px-2 text-xs text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900"
              onClick={() => setCurrentMonth(new Date())}
            >
              Voltar ao mês atual
            </Button>
          </div>
        )}

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {/* Entradas */}
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 shrink-0">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Entradas</p>
            <p className="text-lg font-bold text-foreground tabular-nums">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalReceitas)}
            </p>
          </div>
        </div>
        {/* Saídas */}
        <div className="bg-card p-4 rounded-xl border border-border/50 flex items-center gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
          <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-700 shrink-0">
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Saídas</p>
            <p className="text-lg font-bold text-foreground tabular-nums">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalDespesas)}
            </p>
          </div>
        </div>
        {/* Resultado — card de destaque (Von Restorff Effect) */}
        <div className={cn(
          "p-5 rounded-xl border-2 flex items-center gap-4 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-default",
          resultado >= 0
            ? "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800"
            : "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
        )}>
          <div className={cn(
            "h-12 w-12 rounded-full flex items-center justify-center shrink-0",
            resultado >= 0 ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"
          )}>
            {resultado >= 0
              ? <TrendingUp className="h-6 w-6" />
              : <TrendingDown className="h-6 w-6" />}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Resultado do período</p>
            <p className={cn(
              "text-2xl font-bold tabular-nums mt-0.5",
              resultado >= 0 ? "text-green-700" : "text-red-700"
            )}>
              {resultado >= 0 ? "+" : ""}{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(resultado)}
            </p>
          </div>
        </div>
      </div>

      {/* Account Breakdown by Bank */}
      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        <button
          type="button"
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/30 transition-colors"
          onClick={() => setShowAccountBreakdown(!showAccountBreakdown)}
        >
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="h-4 w-4 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-foreground">Resumo por Conta Bancária</p>
              <p className="text-xs text-muted-foreground">Entradas, saídas e resultado do período por conta</p>
            </div>
          </div>
          <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", showAccountBreakdown && "rotate-180")} />
        </button>

        {showAccountBreakdown && (
          <div className="border-t border-border/50 overflow-x-auto">
            <div className="grid grid-cols-[minmax(0,1fr)_repeat(3,minmax(140px,auto))] px-5 py-2.5 bg-secondary/50">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Conta Bancária</span>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide text-right">Entradas</span>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide text-right">Saídas</span>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide text-right">Resultado</span>
            </div>

            {accountSummaries.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">
                Nenhuma movimentação no período.
              </div>
            )}

            {accountSummaries.map((account, idx) => {
              const res = account.receitas - account.despesas;
              return (
                <div
                  key={account.id}
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_repeat(3,minmax(140px,auto))] px-5 py-3 items-center hover:bg-secondary/30 transition-colors",
                    idx < accountSummaries.length - 1 && "border-b border-border/30"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-7 w-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                      <CreditCard className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{account.nome}</p>
                      {account.banco && <p className="text-xs text-muted-foreground truncate">{account.banco}</p>}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-green-600 text-right tabular-nums">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(account.receitas)}
                  </span>
                  <span className="text-sm text-foreground text-right tabular-nums">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(account.despesas)}
                  </span>
                  <span className={cn("text-sm font-bold text-right tabular-nums", res >= 0 ? "text-green-600" : "text-red-600")}>
                    {res >= 0 ? "+" : ""}{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(res)}
                  </span>
                </div>
              );
            })}

            {accountSummaries.length > 0 && (
              <div className="grid grid-cols-[minmax(0,1fr)_repeat(3,minmax(140px,auto))] px-5 py-3.5 items-center border-t border-border/50 bg-secondary/50">
                <span className="text-sm font-bold text-foreground">Total Geral</span>
                <span className="text-sm font-bold text-green-600 text-right tabular-nums">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalReceitas)}
                </span>
                <span className="text-sm font-bold text-foreground text-right tabular-nums">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalDespesas)}
                </span>
                <span className={cn("text-sm font-bold text-right tabular-nums", resultado >= 0 ? "text-green-600" : "text-red-600")}>
                  {resultado >= 0 ? "+" : ""}{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(resultado)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">

        {/* Bulk Action Toolbar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between px-4 py-3 bg-primary/5 border-b border-primary/20">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-primary">
                {selectedIds.size} selecionado(s)
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground"
                onClick={() => setSelectedIds(new Set())}
              >
                <X className="h-3.5 w-3.5 mr-1" /> Limpar seleção
              </Button>
            </div>
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              onClick={() => setShowBulkDeleteConfirm(true)}
            >
              <Trash2 className="h-4 w-4" />
              Excluir selecionados
            </Button>
          </div>
        )}

        {isLoading ? (
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead className="w-[48px] pl-4" />
                <TableHead className="w-[300px]">Descrição</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Conta</TableHead>
                <TableHead>Competência</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Pagamento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="w-[90px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="pl-4"><div className="h-4 w-4 rounded bg-muted animate-pulse" /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-muted animate-pulse shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <div className="h-3.5 rounded bg-muted animate-pulse w-3/4" />
                        <div className="h-3 rounded bg-muted animate-pulse w-1/2" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><div className="h-3.5 rounded bg-muted animate-pulse w-20" /></TableCell>
                  <TableCell><div className="h-3.5 rounded bg-muted animate-pulse w-24" /></TableCell>
                  <TableCell><div className="h-3.5 rounded bg-muted animate-pulse w-16" /></TableCell>
                  <TableCell><div className="h-3.5 rounded bg-muted animate-pulse w-20" /></TableCell>
                  <TableCell><div className="h-3.5 rounded bg-muted animate-pulse w-16" /></TableCell>
                  <TableCell><div className="h-5 rounded-full bg-muted animate-pulse w-16" /></TableCell>
                  <TableCell className="text-right"><div className="h-3.5 rounded bg-muted animate-pulse w-20 ml-auto" /></TableCell>
                  <TableCell />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="w-[48px] pl-4">
                <Checkbox
                  checked={isAllSelected}
                  data-state={isIndeterminate ? "indeterminate" : undefined}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Selecionar todos"
                />
              </TableHead>
              <TableHead className="w-[300px]">Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Conta</TableHead>
              <TableHead>Competência</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-[90px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groupedTransactions.map((group) => (
              <Fragment key={group.date}>
                <TableRow className="bg-muted/30 hover:bg-muted/30 border-b border-border/30">
                  <TableCell colSpan={10} className="py-1.5 pl-4 pr-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground capitalize tracking-wide">
                        {group.label}
                      </span>
                      <span className="text-xs flex items-center gap-2">
                        {group.subtotalReceitas > 0 && (
                          <span className="text-green-600 font-medium">
                            +{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(group.subtotalReceitas)}
                          </span>
                        )}
                        {group.subtotalDespesas > 0 && (
                          <span className="text-muted-foreground">
                            -{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(group.subtotalDespesas)}
                          </span>
                        )}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
                {group.transactions.map((t: Transaction) => {
              const today = new Date().toISOString().split('T')[0];
              const isOverdue = t.status === "Pendente" && t.dataVencimento < today;
              return (
              <TableRow 
                key={t.id} 
                className={cn(
                  "hover:bg-secondary/30 transition-all duration-150 cursor-pointer",
                  selectedIds.has(t.id) && "bg-primary/5",
                  isOverdue && "bg-red-50/40 hover:bg-red-50/60 dark:bg-red-950/20"
                )}
                onClick={() => setSelectedTransaction(t)}
              >
                <TableCell className="pl-4" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={selectedIds.has(t.id)}
                    onCheckedChange={(checked) => {
                      setSelectedIds((prev) => {
                        const next = new Set(prev);
                        checked ? next.add(t.id) : next.delete(t.id);
                        return next;
                      });
                    }}
                    aria-label={`Selecionar ${t.descricao}`}
                  />
                </TableCell>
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
                        {t.tipoRepeticao === "Parcelada" && t.parcelaAtual && t.numeroParcelas && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            📦 {t.parcelaAtual}/{t.numeroParcelas}
                          </Badge>
                        )}
                        {t.tipoRepeticao === "Fixa" && t.recorrenciaAtiva && (
                          <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                            🔄 Recorrente
                          </Badge>
                        )}
                        {t.projetoNome && (
                          <Badge variant="outline" className="text-xs">
                            <FolderKanban className="h-3 w-3 mr-1" />
                            {t.projetoNome}
                          </Badge>
                        )}
                        {t.isFaturaCartao && t.cartaoCreditoNome && (
                          <Badge variant="outline" className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200">
                            <CreditCard className="h-3 w-3 mr-1" />
                            {t.cartaoCreditoNome}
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
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <span className={cn(isOverdue && "text-red-600 font-semibold")}>
                      {new Date(t.dataVencimento).toLocaleDateString()}
                    </span>
                    {isOverdue && (
                      <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-200 px-1.5 py-0">
                        Vencido
                      </Badge>
                    )}
                  </div>
                </TableCell>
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
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-0.5">
                    {t.status === "Pendente" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                        title="Baixar lançamento"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLiquidarTargetId(t.id);
                          setLiquidarDate(new Date().toISOString().split('T')[0]);
                        }}
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedTransaction(t)}>
                        Ver detalhes
                      </DropdownMenuItem>
                      {t.status === "Pendente" && (
                        <DropdownMenuItem
                          className="text-green-600 focus:text-green-700"
                          onClick={() => {
                            setLiquidarTargetId(t.id);
                            setLiquidarDate(new Date().toISOString().split('T')[0]);
                          }}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Baixar
                        </DropdownMenuItem>
                      )}
                      {/* RF-012: conciliação manual */}
                      <DropdownMenuItem
                        onClick={() => conciliarMutation.mutate({ id: t.id, conciliado: !t.conciliado })}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {t.conciliado ? "Desfazer conciliação" : "Conciliar"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => setDeleteTargetId(t.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
              );
                })}
              </Fragment>
            ))}
            {filteredTransactions.length === 0 && (
              <TableRow>
                <TableCell colSpan={10}>
                  <div className="flex flex-col items-center justify-center py-16 gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
                      {searchQuery ? (
                        <Search className="h-7 w-7 text-muted-foreground" />
                      ) : (
                        <ArrowDownLeft className="h-7 w-7 text-muted-foreground" />
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-foreground">
                        {searchQuery
                          ? `Nenhum resultado para "${searchQuery}"`
                          : "Nenhum lançamento neste período"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {searchQuery
                          ? "Tente buscar com outros termos ou limpe o filtro."
                          : "Registre entradas e saídas para começar a acompanhar suas finanças."}
                      </p>
                    </div>
                    {!searchQuery && (
                      <Button
                        size="sm"
                        className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                        onClick={() => setIsDialogOpen(true)}
                      >
                        <Plus className="h-4 w-4" /> Criar primeiro lançamento
                      </Button>
                    )}
                    {searchQuery && (
                      <Button variant="outline" size="sm" onClick={() => setSearchQuery("")}>
                        <X className="h-3.5 w-3.5 mr-1.5" /> Limpar busca
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        )}
      </div>

      {/* Individual delete confirmation */}
      <AlertDialog open={!!deleteTargetId} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir lançamento</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este lançamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTargetId && deleteMutation.mutate(deleteTargetId)}
            >
              {deleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk delete confirmation */}
      <AlertDialog open={showBulkDeleteConfirm} onOpenChange={setShowBulkDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {selectedIds.size} lançamento(s)</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir os {selectedIds.size} lançamentos selecionados? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => bulkDeleteMutation.mutate(Array.from(selectedIds))}
            >
              {bulkDeleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Excluir todos
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Baixar (Liquidar) dialog */}
      <AlertDialog open={!!liquidarTargetId} onOpenChange={(open) => !open && setLiquidarTargetId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Baixar Lançamento</AlertDialogTitle>
            <AlertDialogDescription>
              Confirme a data de pagamento para registrar a baixa deste lançamento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium mb-2 block">Data de Pagamento</label>
            <Input
              type="date"
              value={liquidarDate}
              onChange={(e) => setLiquidarDate(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => liquidarTargetId && liquidarMutation.mutate({ id: liquidarTargetId, date: liquidarDate })}
              className="bg-green-600 hover:bg-green-700"
            >
              {liquidarMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Confirmar Baixa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <TransactionDetails 
        isOpen={!!selectedTransaction} 
        onClose={() => setSelectedTransaction(null)}
        transaction={selectedTransaction}
      />
      </PageContainer>
    </MainLayout>
  );
}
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
  TableRow,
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
  ChevronDown,
  AlertTriangle,
  Clock,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TransactionDetails } from "@/components/transactions/TransactionDetails";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  transactionsApi,
  Transaction,
  CreateTransactionDto,
  PeriodicidadeTipo,
  TipoRepeticao,
} from "@/lib/transactionsApi";
import { contasApi, ContaBancaria } from "@/lib/contasApi";
import { categoriasApi, Categoria } from "@/lib/categoriasApi";
import { centrosApi, CentroCusto } from "@/lib/centrosApi";
import { contatosApi } from "@/services/contatosApi";
import { paymentMethodsApi, FormaPagamento } from "@/lib/paymentMethodsApi";
import { projectsApi, Projeto } from "@/lib/projectsApi";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyInput } from "@/hooks/useCurrencyInput";
import { SearchableSelect } from "@/components/ui/searchable-select";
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

type Aba = "pagar" | "receber";

export default function ContasAPagarReceber() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [usarDataFim, setUsarDataFim] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState<Aba>("pagar");

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdicionais, setShowAdicionais] = useState(false);
  const [showRecorrencia, setShowRecorrencia] = useState(false);
  const [filterVencidos, setFilterVencidos] = useState(false);

  const [liquidarTargetId, setLiquidarTargetId] = useState<string | null>(null);
  const [liquidarDate, setLiquidarDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const searchRef = useRef<HTMLInputElement>(null);
  const currencyInput = useCurrencyInput(0);

  // Form State — tipo pré-preenchido com base na aba ativa
  const [formData, setFormData] = useState<CreateTransactionDto>({
    descricao: "",
    valor: 0,
    dataVencimento: new Date().toISOString().split("T")[0],
    tipo: "Despesa",
    contaBancariaId: "",
    categoriaId: "",
    centroCustoId: "",
    contatoId: "",
    formaPagamentoId: "",
    projetoId: "",
    observacao: "",
    competencia: new Date().toISOString().split("T")[0],
    periodicidade: "Unica" as PeriodicidadeTipo,
    tipoRepeticao: "Unica" as TipoRepeticao,
    numeroParcelas: undefined,
    dataFimRecorrencia: undefined,
    numeroOcorrencias: undefined,
  });

  // Sincronizar tipo do formulário com aba ativa ao abrir modal
  useEffect(() => {
    if (!isDialogOpen) return;
    setFormData((prev) => ({
      ...prev,
      tipo: abaAtiva === "pagar" ? "Despesa" : "Receita",
    }));
  }, [isDialogOpen, abaAtiva]);

  // Query: busca todos os pendentes (sem filtro de data)
  const { data: allPending, isLoading } = useQuery({
    queryKey: ["contas-a-pagar-receber"],
    queryFn: () => transactionsApi.getAll({ status: "Pendente" }),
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
      queryClient.invalidateQueries({ queryKey: ["contas-a-pagar-receber"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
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
      queryClient.invalidateQueries({ queryKey: ["contas-a-pagar-receber"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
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
      queryClient.invalidateQueries({ queryKey: ["contas-a-pagar-receber"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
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
      queryClient.invalidateQueries({ queryKey: ["contas-a-pagar-receber"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast({ title: "Sucesso", description: "Lançamento baixado com sucesso!" });
      setLiquidarTargetId(null);
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao baixar lançamento.", variant: "destructive" });
    },
  });

  // Separar por tipo
  const today = new Date().toISOString().split("T")[0];

  const despesasPendentes = useMemo(() => {
    if (!allPending) return [] as Transaction[];
    return (allPending as Transaction[]).filter((t) => t.tipo === "Despesa");
  }, [allPending]);

  const receitasPendentes = useMemo(() => {
    if (!allPending) return [] as Transaction[];
    return (allPending as Transaction[]).filter((t) => t.tipo === "Receita");
  }, [allPending]);

  const totalAPagar = despesasPendentes.reduce((acc, t) => acc + t.valor, 0);
  const totalAReceber = receitasPendentes.reduce((acc, t) => acc + t.valor, 0);
  const saldo = totalAReceber - totalAPagar;

  const totalVencidosPagar = despesasPendentes
    .filter((t) => t.dataVencimento < today)
    .reduce((acc, t) => acc + t.valor, 0);
  const totalVencidosReceber = receitasPendentes
    .filter((t) => t.dataVencimento < today)
    .reduce((acc, t) => acc + t.valor, 0);

  // Lista baseada na aba ativa
  const listaAtiva = abaAtiva === "pagar" ? despesasPendentes : receitasPendentes;

  // Filtros aplicados
  const filteredTransactions = useMemo(() => {
    let result = listaAtiva;
    if (filterVencidos) {
      result = result.filter((t) => t.dataVencimento < today);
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
  }, [listaAtiva, filterVencidos, searchQuery, today]);

  // Grouping by due date
  const groupedTransactions = useMemo(() => {
    type Group = {
      date: string;
      label: string;
      transactions: Transaction[];
      subtotal: number;
    };
    const map = new Map<string, Group>();
    filteredTransactions.forEach((t: Transaction) => {
      const date = t.dataVencimento;
      if (!map.has(date)) {
        const d = new Date(date + "T12:00:00");
        const label = d.toLocaleDateString("pt-BR", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        });
        map.set(date, { date, label, transactions: [], subtotal: 0 });
      }
      const group = map.get(date)!;
      group.transactions.push(t);
      group.subtotal += t.valor;
    });
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredTransactions]);

  // Selection helpers
  const toggleSelectAll = () => {
    if (filteredTransactions.length === 0) return;
    if (selectedIds.size === filteredTransactions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTransactions.map((t: Transaction) => t.id)));
    }
  };

  const isAllSelected =
    filteredTransactions.length > 0 && selectedIds.size === filteredTransactions.length;
  const isIndeterminate = selectedIds.size > 0 && !isAllSelected;

  const resetForm = () => {
    setFormData({
      descricao: "",
      valor: 0,
      dataVencimento: new Date().toISOString().split("T")[0],
      tipo: abaAtiva === "pagar" ? "Despesa" : "Receita",
      contaBancariaId: "",
      categoriaId: "",
      centroCustoId: "",
      contatoId: "",
      formaPagamentoId: "",
      projetoId: "",
      observacao: "",
      competencia: new Date().toISOString().split("T")[0],
      periodicidade: "Unica" as PeriodicidadeTipo,
      tipoRepeticao: "Unica" as TipoRepeticao,
      numeroParcelas: undefined,
      dataFimRecorrencia: undefined,
      numeroOcorrencias: undefined,
    });
    currencyInput.setValue(0);
    setUsarDataFim(true);
    setShowAdicionais(false);
    setShowRecorrencia(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData: any = { ...formData };
    if (!submitData.centroCustoId) delete submitData.centroCustoId;
    if (!submitData.formaPagamentoId) delete submitData.formaPagamentoId;
    if (!submitData.projetoId) delete submitData.projetoId;
    if (!submitData.contatoId) delete submitData.contatoId;
    submitData.valor = Math.abs(currencyInput.numericValue);
    createMutation.mutate(submitData);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInInput =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
      if ((e.key === "n" || e.key === "N") && !isInInput && !isDialogOpen) {
        e.preventDefault();
        setIsDialogOpen(true);
      }
      if (e.key === "/" && !isInInput) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isDialogOpen]);

  return (
    <MainLayout title="Contas a Pagar / Receber">
      <PageContainer className="max-w-7xl">
        <PageHeader
          title="Contas a Pagar / Receber"
          description="Visualize e gerencie todos os lançamentos pendentes e agendados."
        >
          <div className="flex gap-2">
            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) resetForm();
              }}
            >
              <DialogTrigger asChild>
                <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4" />{" "}
                  {abaAtiva === "pagar" ? "Nova Conta a Pagar" : "Nova Conta a Receber"}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {formData.tipo === "Despesa" ? "Nova Conta a Pagar" : "Nova Conta a Receber"}
                  </DialogTitle>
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
                          <span className="font-medium">A Receber</span>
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
                          <span className="font-medium">A Pagar</span>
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
                      <label className="text-sm font-medium">
                        Contato{" "}
                        <span className="text-muted-foreground font-normal">(Opcional)</span>
                      </label>
                      <SearchableSelect
                        options={
                          contatos?.map((c: any) => ({
                            value: c.id,
                            label: c.nomeFantasia || c.razaoSocial,
                          })) || []
                        }
                        value={formData.contatoId || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, contatoId: value || "" })
                        }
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
                        onChange={(e) =>
                          setFormData({ ...formData, dataVencimento: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Conta Bancária</label>
                      <SearchableSelect
                        options={
                          contas?.map((c: ContaBancaria) => ({ value: c.id, label: c.nome })) || []
                        }
                        value={formData.contaBancariaId}
                        onValueChange={(value) =>
                          setFormData({ ...formData, contaBancariaId: value })
                        }
                        placeholder="Selecione uma conta..."
                        searchPlaceholder="Buscar conta..."
                        emptyMessage="Nenhuma conta encontrada."
                        allowClear={false}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Categoria</label>
                      <SearchableSelect
                        options={
                          categorias?.map((c: Categoria) => ({ value: c.id, label: c.nome })) || []
                        }
                        value={formData.categoriaId}
                        onValueChange={(value) =>
                          setFormData({ ...formData, categoriaId: value })
                        }
                        placeholder="Selecione uma categoria..."
                        searchPlaceholder="Buscar categoria..."
                        emptyMessage="Nenhuma categoria encontrada."
                        allowClear={false}
                      />
                    </div>

                    {/* Informações Adicionais */}
                    <div className="col-span-2 border-t pt-3 mt-1">
                      <button
                        type="button"
                        onClick={() => setShowAdicionais(!showAdicionais)}
                        className="flex items-center gap-2 text-sm font-medium w-full text-left hover:text-foreground/80 transition-colors"
                      >
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform duration-200",
                            showAdicionais && "rotate-180"
                          )}
                        />
                        Informações adicionais
                        <Badge variant="secondary" className="text-xs ml-1">
                          Opcional
                        </Badge>
                      </button>
                    </div>

                    {showAdicionais && (
                      <>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">
                            Centro de Custo (Opcional)
                          </label>
                          <SearchableSelect
                            options={
                              centros?.map((c: CentroCusto) => ({
                                value: c.id,
                                label: c.nome,
                              })) || []
                            }
                            value={formData.centroCustoId}
                            onValueChange={(value) =>
                              setFormData({ ...formData, centroCustoId: value })
                            }
                            placeholder="Selecione um centro..."
                            searchPlaceholder="Buscar centro..."
                            emptyMessage="Nenhum centro encontrado."
                            allowClear={true}
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">
                            Forma de Pagamento (Opcional)
                          </label>
                          <SearchableSelect
                            options={
                              formasPagamento?.map((item: FormaPagamento) => ({
                                value: item.id,
                                label: item.nome,
                              })) || []
                            }
                            value={formData.formaPagamentoId}
                            onValueChange={(value) =>
                              setFormData({ ...formData, formaPagamentoId: value })
                            }
                            placeholder="Selecione uma forma..."
                            searchPlaceholder="Buscar forma..."
                            emptyMessage="Nenhuma forma encontrada."
                            allowClear={true}
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">Projeto (Opcional)</label>
                          <SearchableSelect
                            options={
                              projetos?.map((item: Projeto) => ({
                                value: item.id,
                                label: item.nome,
                              })) || []
                            }
                            value={formData.projetoId}
                            onValueChange={(value) =>
                              setFormData({ ...formData, projetoId: value })
                            }
                            placeholder="Selecione um projeto..."
                            searchPlaceholder="Buscar projeto..."
                            emptyMessage="Nenhum projeto encontrado."
                            allowClear={true}
                          />
                        </div>

                        <div className="space-y-2 col-span-2">
                          <label className="text-sm font-medium">Observação</label>
                          <Input
                            value={formData.observacao || ""}
                            onChange={(e) =>
                              setFormData({ ...formData, observacao: e.target.value })
                            }
                            placeholder="Detalhes adicionais..."
                          />
                        </div>
                      </>
                    )}

                    {/* Recorrência */}
                    <div className="col-span-2 border-t pt-3 mt-1">
                      <button
                        type="button"
                        onClick={() => setShowRecorrencia(!showRecorrencia)}
                        className="flex items-center gap-2 text-sm font-medium w-full text-left hover:text-foreground/80 transition-colors"
                      >
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform duration-200",
                            showRecorrencia && "rotate-180"
                          )}
                        />
                        🔄 Recorrência
                        <Badge variant="secondary" className="text-xs ml-1">
                          Opcional
                        </Badge>
                      </button>
                    </div>

                    {showRecorrencia && (
                      <>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Competência *</label>
                          <Input
                            type="date"
                            value={formData.competencia}
                            onChange={(e) =>
                              setFormData({ ...formData, competencia: e.target.value })
                            }
                            required
                          />
                          <p className="text-xs text-muted-foreground">
                            Mês/ano de referência contábil
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">Tipo de Repetição</label>
                          <Select
                            value={formData.tipoRepeticao}
                            onValueChange={(value) => {
                              const newTipo = value as TipoRepeticao;
                              setFormData({
                                ...formData,
                                tipoRepeticao: newTipo,
                                numeroParcelas: undefined,
                                dataFimRecorrencia: undefined,
                                numeroOcorrencias: undefined,
                                periodicidade:
                                  newTipo === "Unica" ? "Unica" : formData.periodicidade,
                              });
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Unica">Única (sem repetição)</SelectItem>
                              <SelectItem value="Parcelada">
                                Parcelada (divide em N vezes)
                              </SelectItem>
                              <SelectItem value="Fixa">Fixa (recorrência contínua)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {formData.tipoRepeticao !== "Unica" && (
                          <div className="space-y-2 col-span-2">
                            <label className="text-sm font-medium">Periodicidade</label>
                            <Select
                              value={formData.periodicidade}
                              onValueChange={(value) =>
                                setFormData({
                                  ...formData,
                                  periodicidade: value as PeriodicidadeTipo,
                                })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Unica">Única</SelectItem>
                                <SelectItem value="Diaria">Diária (dias úteis)</SelectItem>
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
                              value={formData.numeroParcelas || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  numeroParcelas: parseInt(e.target.value) || undefined,
                                })
                              }
                              placeholder="Ex: 12"
                              required
                            />
                            {formData.numeroParcelas && currencyInput.numericValue > 0 && (
                              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-sm text-blue-900 font-medium">
                                  📦 {formData.numeroParcelas} parcelas de{" "}
                                  {new Intl.NumberFormat("pt-BR", {
                                    style: "currency",
                                    currency: "BRL",
                                  }).format(
                                    currencyInput.numericValue / formData.numeroParcelas
                                  )}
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
                                variant={usarDataFim ? "default" : "outline"}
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
                                variant={!usarDataFim ? "default" : "outline"}
                                onClick={() => {
                                  setUsarDataFim(false);
                                  setFormData({ ...formData, dataFimRecorrencia: undefined });
                                }}
                                className="flex-1"
                              >
                                🔢 Nº de Ocorrências
                              </Button>
                            </div>

                            {usarDataFim ? (
                              <div className="space-y-2 col-span-2">
                                <label className="text-sm font-medium">Data Fim *</label>
                                <Input
                                  type="date"
                                  value={formData.dataFimRecorrencia || ""}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      dataFimRecorrencia: e.target.value,
                                    })
                                  }
                                  min={formData.dataVencimento}
                                  required
                                />
                              </div>
                            ) : (
                              <div className="space-y-2 col-span-2">
                                <label className="text-sm font-medium">
                                  Número de Ocorrências *
                                </label>
                                <Input
                                  type="number"
                                  min="1"
                                  max="999"
                                  value={formData.numeroOcorrencias || ""}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      numeroOcorrencias: parseInt(e.target.value) || undefined,
                                    })
                                  }
                                  placeholder="Ex: 12"
                                  required
                                />
                              </div>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                  <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                    {createMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Criar Lançamento
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </PageHeader>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div
            className={cn(
              "bg-card p-4 rounded-xl border-2 flex items-center gap-4 shadow-sm cursor-pointer transition-all duration-200",
              abaAtiva === "pagar"
                ? "border-red-400 shadow-md"
                : "border-border/50 hover:border-red-200 hover:shadow-md"
            )}
            onClick={() => setAbaAtiva("pagar")}
          >
            <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-700 shrink-0">
              <TrendingDown className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-medium">A Pagar</p>
              <p className="text-lg font-bold text-foreground tabular-nums">
                {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
                  totalAPagar
                )}
              </p>
              {totalVencidosPagar > 0 && (
                <p className="text-xs text-red-600 font-medium flex items-center gap-1 mt-0.5">
                  <AlertTriangle className="h-3 w-3" />
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(totalVencidosPagar)}{" "}
                  vencidos
                </p>
              )}
            </div>
            <Badge variant="secondary" className="shrink-0 text-xs">
              {despesasPendentes.length}
            </Badge>
          </div>

          <div
            className={cn(
              "bg-card p-4 rounded-xl border-2 flex items-center gap-4 shadow-sm cursor-pointer transition-all duration-200",
              abaAtiva === "receber"
                ? "border-green-400 shadow-md"
                : "border-border/50 hover:border-green-200 hover:shadow-md"
            )}
            onClick={() => setAbaAtiva("receber")}
          >
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-medium">A Receber</p>
              <p className="text-lg font-bold text-foreground tabular-nums">
                {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
                  totalAReceber
                )}
              </p>
              {totalVencidosReceber > 0 && (
                <p className="text-xs text-red-600 font-medium flex items-center gap-1 mt-0.5">
                  <AlertTriangle className="h-3 w-3" />
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(totalVencidosReceber)}{" "}
                  vencidos
                </p>
              )}
            </div>
            <Badge variant="secondary" className="shrink-0 text-xs">
              {receitasPendentes.length}
            </Badge>
          </div>

          <div
            className={cn(
              "p-4 rounded-xl border-2 flex items-center gap-4 shadow-sm cursor-default transition-all duration-200",
              saldo >= 0
                ? "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800"
                : "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
            )}
          >
            <div
              className={cn(
                "h-10 w-10 rounded-full flex items-center justify-center shrink-0",
                saldo >= 0 ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"
              )}
            >
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Saldo Previsto</p>
              <p
                className={cn(
                  "text-lg font-bold tabular-nums",
                  saldo >= 0 ? "text-green-700" : "text-red-700"
                )}
              >
                {saldo >= 0 ? "+" : ""}
                {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
                  saldo
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex rounded-xl overflow-hidden border border-border/50">
            <button
              onClick={() => {
                setAbaAtiva("pagar");
                setSelectedIds(new Set());
                setFilterVencidos(false);
              }}
              className={cn(
                "px-5 py-2.5 text-sm font-semibold flex items-center gap-2 transition-colors",
                abaAtiva === "pagar"
                  ? "bg-red-600 text-white"
                  : "hover:bg-muted/50 text-muted-foreground"
              )}
            >
              <ArrowUpRight className="h-4 w-4" />
              Contas a Pagar
              {despesasPendentes.length > 0 && (
                <span
                  className={cn(
                    "text-xs px-1.5 py-0.5 rounded-full font-bold",
                    abaAtiva === "pagar"
                      ? "bg-white/20 text-white"
                      : "bg-red-100 text-red-700"
                  )}
                >
                  {despesasPendentes.length}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setAbaAtiva("receber");
                setSelectedIds(new Set());
                setFilterVencidos(false);
              }}
              className={cn(
                "px-5 py-2.5 text-sm font-semibold flex items-center gap-2 transition-colors",
                abaAtiva === "receber"
                  ? "bg-green-600 text-white"
                  : "hover:bg-muted/50 text-muted-foreground"
              )}
            >
              <ArrowDownLeft className="h-4 w-4" />
              Contas a Receber
              {receitasPendentes.length > 0 && (
                <span
                  className={cn(
                    "text-xs px-1.5 py-0.5 rounded-full font-bold",
                    abaAtiva === "receber"
                      ? "bg-white/20 text-white"
                      : "bg-green-100 text-green-700"
                  )}
                >
                  {receitasPendentes.length}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Filtro vencidos */}
            <button
              onClick={() => setFilterVencidos(!filterVencidos)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
                filterVencidos
                  ? "bg-red-600 text-white border-red-600"
                  : "border-border/50 text-muted-foreground hover:bg-muted/50"
              )}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Apenas Vencidos
            </button>

            {/* Busca */}
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchRef}
                placeholder="Buscar lançamentos... (/)"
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

        {/* Active filters info */}
        {(filterVencidos || searchQuery) && (
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <span className="text-xs text-muted-foreground">Filtros ativos:</span>
            {filterVencidos && (
              <Badge variant="secondary" className="gap-1 pr-1 text-xs font-medium">
                Apenas Vencidos
                <button
                  type="button"
                  onClick={() => setFilterVencidos(false)}
                  className="ml-0.5 rounded hover:bg-muted transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {searchQuery && (
              <Badge variant="secondary" className="gap-1 pr-1 text-xs font-medium">
                "{searchQuery}"
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="ml-0.5 rounded hover:bg-muted transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <button
              type="button"
              onClick={() => { setFilterVencidos(false); setSearchQuery(""); }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
            >
              Limpar tudo
            </button>
          </div>
        )}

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
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="w-[90px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="pl-4">
                      <div className="h-4 w-4 rounded bg-muted animate-pulse" />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-muted animate-pulse shrink-0" />
                        <div className="space-y-1.5 flex-1">
                          <div className="h-3.5 rounded bg-muted animate-pulse w-3/4" />
                          <div className="h-3 rounded bg-muted animate-pulse w-1/2" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="h-3.5 rounded bg-muted animate-pulse w-20" />
                    </TableCell>
                    <TableCell>
                      <div className="h-3.5 rounded bg-muted animate-pulse w-24" />
                    </TableCell>
                    <TableCell>
                      <div className="h-3.5 rounded bg-muted animate-pulse w-20" />
                    </TableCell>
                    <TableCell>
                      <div className="h-5 rounded-full bg-muted animate-pulse w-16" />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="h-3.5 rounded bg-muted animate-pulse w-20 ml-auto" />
                    </TableCell>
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
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="w-[90px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {groupedTransactions.map((group) => (
                  <Fragment key={group.date}>
                    <TableRow className="bg-muted/30 hover:bg-muted/30 border-b border-border/30">
                      <TableCell colSpan={8} className="py-1.5 pl-4 pr-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted-foreground capitalize tracking-wide">
                            {group.label}
                          </span>
                          <span
                            className={cn(
                              "text-xs font-medium",
                              abaAtiva === "pagar" ? "text-muted-foreground" : "text-green-600"
                            )}
                          >
                            {abaAtiva === "receber" ? "+" : "-"}
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(group.subtotal)}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                    {group.transactions.map((t: Transaction) => {
                      const isOverdue = t.dataVencimento < today;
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
                          <TableCell
                            className="pl-4"
                            onClick={(e) => e.stopPropagation()}
                          >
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
                              <div
                                className={cn(
                                  "h-8 w-8 rounded-full flex items-center justify-center border shrink-0",
                                  t.tipo === "Receita"
                                    ? "bg-green-50 border-green-100 text-green-600"
                                    : "bg-red-50 border-red-100 text-red-600"
                                )}
                              >
                                {t.tipo === "Receita" ? (
                                  <ArrowDownLeft className="h-4 w-4" />
                                ) : (
                                  <ArrowUpRight className="h-4 w-4" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="truncate">{t.descricao}</div>
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                  {t.contatoNome && (
                                    <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                                      {t.contatoNome}
                                    </div>
                                  )}
                                  {t.tipoRepeticao === "Parcelada" &&
                                    t.parcelaAtual &&
                                    t.numeroParcelas && (
                                      <Badge
                                        variant="outline"
                                        className="text-xs bg-blue-50 text-blue-700 border-blue-200"
                                      >
                                        📦 {t.parcelaAtual}/{t.numeroParcelas}
                                      </Badge>
                                    )}
                                  {t.tipoRepeticao === "Fixa" && t.recorrenciaAtiva && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs bg-orange-50 text-orange-700 border-orange-200"
                                    >
                                      🔄 Recorrente
                                    </Badge>
                                  )}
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
                          <TableCell className="text-muted-foreground">
                            {t.contaBancariaNome}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className={cn(isOverdue && "text-red-600 font-semibold")}>
                                {new Date(t.dataVencimento + "T12:00:00").toLocaleDateString(
                                  "pt-BR"
                                )}
                              </span>
                              {isOverdue && (
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-red-50 text-red-700 border-red-200 px-1.5 py-0"
                                >
                                  Vencido
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-medium">
                              {isOverdue ? "Vencido" : "Pendente"}
                            </Badge>
                          </TableCell>
                          <TableCell
                            className={cn(
                              "text-right font-bold",
                              t.tipo === "Receita" ? "text-green-600" : "text-foreground"
                            )}
                          >
                            {t.tipo === "Receita" ? "+" : "-"}{" "}
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(t.valor)}
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-0.5">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                title="Baixar lançamento"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLiquidarTargetId(t.id);
                                  setLiquidarDate(new Date().toISOString().split("T")[0]);
                                }}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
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
                                  <DropdownMenuItem
                                    className="text-green-600 focus:text-green-700"
                                    onClick={() => {
                                      setLiquidarTargetId(t.id);
                                      setLiquidarDate(new Date().toISOString().split("T")[0]);
                                    }}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Baixar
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
                    <TableCell colSpan={8}>
                      <div className="flex flex-col items-center justify-center py-16 gap-4">
                        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
                          {searchQuery ? (
                            <Search className="h-7 w-7 text-muted-foreground" />
                          ) : abaAtiva === "pagar" ? (
                            <ArrowUpRight className="h-7 w-7 text-muted-foreground" />
                          ) : (
                            <ArrowDownLeft className="h-7 w-7 text-muted-foreground" />
                          )}
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-semibold text-foreground">
                            {searchQuery
                              ? `Nenhum resultado para "${searchQuery}"`
                              : filterVencidos
                              ? "Nenhum lançamento vencido"
                              : abaAtiva === "pagar"
                              ? "Nenhuma conta a pagar pendente"
                              : "Nenhuma conta a receber pendente"}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {searchQuery
                              ? "Tente buscar com outros termos."
                              : filterVencidos
                              ? "Todos os lançamentos estão dentro do prazo."
                              : "Crie um novo lançamento para começar."}
                          </p>
                        </div>
                        {!searchQuery && !filterVencidos && (
                          <Button
                            size="sm"
                            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                            onClick={() => setIsDialogOpen(true)}
                          >
                            <Plus className="h-4 w-4" />{" "}
                            {abaAtiva === "pagar"
                              ? "Criar conta a pagar"
                              : "Criar conta a receber"}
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
        <AlertDialog
          open={!!deleteTargetId}
          onOpenChange={(open) => !open && setDeleteTargetId(null)}
        >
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
                {deleteMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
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
                Tem certeza que deseja excluir os {selectedIds.size} lançamentos selecionados?
                Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => bulkDeleteMutation.mutate(Array.from(selectedIds))}
              >
                {bulkDeleteMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Excluir todos
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Baixar (Liquidar) dialog */}
        <AlertDialog
          open={!!liquidarTargetId}
          onOpenChange={(open) => !open && setLiquidarTargetId(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Baixar Lançamento</AlertDialogTitle>
              <AlertDialogDescription>
                Confirme a data de{" "}
                {abaAtiva === "receber" ? "recebimento" : "pagamento"} para registrar a baixa.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-4">
              <label className="text-sm font-medium mb-2 block">
                Data de {abaAtiva === "receber" ? "Recebimento" : "Pagamento"}
              </label>
              <Input
                type="date"
                value={liquidarDate}
                onChange={(e) => setLiquidarDate(e.target.value)}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() =>
                  liquidarTargetId &&
                  liquidarMutation.mutate({ id: liquidarTargetId, date: liquidarDate })
                }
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

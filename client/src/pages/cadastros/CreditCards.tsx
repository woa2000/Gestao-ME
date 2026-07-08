import { useState } from "react";
import { useLocation } from "wouter";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cartaoApi, CartaoCredito, CreateCartaoCreditoDto } from "@/lib/cartaoApi";
import { contasApi, ContaBancaria } from "@/lib/contasApi";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyInput } from "@/hooks/useCurrencyInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  CreditCard,
  Landmark,
  Scissors,
  Calendar,
  TrendingUp,
  Wallet,
  Receipt,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BANDEIRAS = ["Visa", "Mastercard", "American Express", "Elo", "Hipercard", "Outros"] as const;

const getBandeiraColor = (bandeira?: string): string => {
  const map: Record<string, string> = {
    Visa: "bg-blue-600",
    Mastercard: "bg-red-600",
    "American Express": "bg-green-700",
    Elo: "bg-yellow-500",
    Hipercard: "bg-red-800",
    Outros: "bg-slate-500",
  };
  return map[bandeira ?? ""] ?? "bg-slate-500";
};

const getBandeiraTextColor = (bandeira?: string): string => {
  const map: Record<string, string> = {
    Visa: "text-blue-700 bg-blue-50 border-blue-200",
    Mastercard: "text-red-700 bg-red-50 border-red-200",
    "American Express": "text-green-700 bg-green-50 border-green-200",
    Elo: "text-yellow-700 bg-yellow-50 border-yellow-200",
    Hipercard: "text-red-900 bg-red-50 border-red-300",
    Outros: "text-slate-700 bg-slate-50 border-slate-200",
  };
  return map[bandeira ?? ""] ?? "text-slate-700 bg-slate-50 border-slate-200";
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const formatFaturaReferencia = (ref?: string): string => {
  if (!ref) return "—";
  const [year, month] = ref.split("-");
  const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  return `${monthNames[parseInt(month) - 1]}/${year}`;
};

const emptyForm = (): CreateCartaoCreditoDto => ({
  nome: "",
  bandeira: "Visa",
  limite: 0,
  diaCorte: 10,
  diaVencimento: 20,
  contaBancariaId: "",
});

export default function CreditCards() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CartaoCredito | null>(null);
  const [formData, setFormData] = useState<CreateCartaoCreditoDto>(emptyForm());
  const currencyInput = useCurrencyInput(0);

  // ── Queries ──────────────────────────────────────────────────────────────
  const { data: cartoes = [], isLoading } = useQuery<CartaoCredito[]>({
    queryKey: ["cartoes"],
    queryFn: cartaoApi.getAll,
  });

  const { data: contas = [] } = useQuery<ContaBancaria[]>({
    queryKey: ["contas"],
    queryFn: contasApi.getAll,
  });

  // ── Mutations ─────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: cartaoApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cartoes"] });
      toast({ title: "Sucesso", description: "Cartão de crédito criado com sucesso!" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao criar cartão de crédito.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateCartaoCreditoDto }) =>
      cartaoApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cartoes"] });
      toast({ title: "Sucesso", description: "Cartão de crédito atualizado com sucesso!" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao atualizar cartão de crédito.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: cartaoApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cartoes"] });
      toast({ title: "Sucesso", description: "Cartão de crédito excluído com sucesso!" });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao excluir cartão. Verifique se não há lançamentos vinculados.",
        variant: "destructive",
      });
    },
  });

  // ── Helpers ───────────────────────────────────────────────────────────────
  const resetForm = () => {
    setEditingItem(null);
    setFormData(emptyForm());
    currencyInput.setValue(0);
  };

  const handleEdit = (item: CartaoCredito) => {
    setEditingItem(item);
    setFormData({
      nome: item.nome,
      bandeira: item.bandeira ?? "Outros",
      limite: item.limite,
      diaCorte: item.diaCorte,
      diaVencimento: item.diaVencimento,
      contaBancariaId: item.contaBancariaId,
    });
    currencyInput.setValue(item.limite);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este cartão de crédito?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: CreateCartaoCreditoDto = {
      ...formData,
      limite: currencyInput.numericValue,
    };
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // ── Aggregate metrics ─────────────────────────────────────────────────────
  const totalCartoes = cartoes.length;
  const totalFaturaAtual = cartoes.reduce((acc, c) => acc + (c.faturaAtualValor ?? 0), 0);
  const totalLimite = cartoes.reduce((acc, c) => acc + c.limite, 0);
  const totalDisponivel = totalLimite - totalFaturaAtual;

  const isMutating = createMutation.isPending || updateMutation.isPending;

  return (
    <MainLayout title="Cartões de Crédito">
      <PageContainer>
        <PageHeader
          title="Cartões de Crédito"
          description="Gerencie seus cartões e acompanhe as faturas."
        >
          <Dialog
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Novo Cartão
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar Cartão" : "Novo Cartão de Crédito"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                {/* Nome */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nome do Cartão</label>
                  <Input
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Ex: Nubank Platinum"
                    required
                  />
                </div>

                {/* Bandeira */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Bandeira</label>
                  <Select
                    value={formData.bandeira ?? "Outros"}
                    onValueChange={(v) => setFormData({ ...formData, bandeira: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a bandeira" />
                    </SelectTrigger>
                    <SelectContent>
                      {BANDEIRAS.map((b) => (
                        <SelectItem key={b} value={b}>{b}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Limite */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Limite (R$)</label>
                  <Input
                    value={currencyInput.displayValue}
                    onChange={currencyInput.handleChange}
                    placeholder="R$ 0,00"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Dia do Corte */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Dia do Corte</label>
                    <Input
                      type="number"
                      min={1}
                      max={31}
                      value={formData.diaCorte}
                      onChange={(e) =>
                        setFormData({ ...formData, diaCorte: parseInt(e.target.value) || 1 })
                      }
                      required
                    />
                    <p className="text-xs text-muted-foreground">Dia em que fecha a fatura</p>
                  </div>

                  {/* Dia do Vencimento */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Dia do Vencimento</label>
                    <Input
                      type="number"
                      min={1}
                      max={31}
                      value={formData.diaVencimento}
                      onChange={(e) =>
                        setFormData({ ...formData, diaVencimento: parseInt(e.target.value) || 1 })
                      }
                      required
                    />
                    <p className="text-xs text-muted-foreground">Dia do pagamento da fatura</p>
                  </div>
                </div>

                {/* Conta Bancária */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Conta Pagamento</label>
                  <SearchableSelect
                    options={contas.map((c) => ({ value: c.id, label: c.nome }))}
                    value={formData.contaBancariaId}
                    onValueChange={(value) => setFormData({ ...formData, contaBancariaId: value })}
                    placeholder="Selecione a conta..."
                    searchPlaceholder="Buscar conta..."
                    emptyMessage="Nenhuma conta encontrada."
                    allowClear={false}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isMutating}>
                  {isMutating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingItem ? "Salvar Alterações" : "Criar Cartão"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </PageHeader>

        {/* ── Metric Cards ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total de Cartões</p>
                  <p className="text-2xl font-bold mt-1">{totalCartoes}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Fatura Atual Total</p>
                  <p className="text-2xl font-bold mt-1 text-red-600">{formatCurrency(totalFaturaAtual)}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Limite Disponível</p>
                  <p className="text-2xl font-bold mt-1 text-green-600">{formatCurrency(totalDisponivel)}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Wallet className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Loading State ─────────────────────────────────────────────── */}
        {isLoading && (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Carregando cartões...
          </div>
        )}

        {/* ── Empty State ───────────────────────────────────────────────── */}
        {!isLoading && cartoes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
            <CreditCard className="h-12 w-12 mb-4 opacity-30" />
            <p className="text-lg font-medium">Nenhum cartão cadastrado</p>
            <p className="text-sm mt-1">Adicione seu primeiro cartão de crédito para começar.</p>
          </div>
        )}

        {/* ── Card Grid ─────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cartoes.map((cartao) => {
            const usedPct = cartao.limite > 0
              ? Math.min(100, (cartao.faturaAtualValor / cartao.limite) * 100)
              : 0;
            const disponivel = cartao.limite - cartao.faturaAtualValor;
            const isOverLimit = disponivel < 0;

            return (
              <Card
                key={cartao.id}
                className="group hover:shadow-md transition-all border-border/50 overflow-hidden"
              >
                {/* Colored top band */}
                <div className={cn("h-1.5 w-full", getBandeiraColor(cartao.bandeira))} />

                <CardContent className="p-6">
                  {/* Header row */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "h-11 w-11 rounded-xl flex items-center justify-center text-white shadow",
                          getBandeiraColor(cartao.bandeira)
                        )}
                      >
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base leading-tight">{cartao.nome}</h3>
                        <Badge
                          variant="outline"
                          className={cn("text-xs mt-0.5", getBandeiraTextColor(cartao.bandeira))}
                        >
                          {cartao.bandeira ?? "Outros"}
                        </Badge>
                      </div>
                    </div>

                    {/* Action buttons - visible on hover */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                        title="Ver Faturas"
                        onClick={() => navigate(`/credit-cards/${cartao.id}`)}
                      >
                        <Receipt className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleEdit(cartao)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(cartao.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Info row: Corte / Vencimento / Conta */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <Scissors className="h-3 w-3" />
                      Corte: <span className="font-medium text-foreground">dia {cartao.diaCorte}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Venc.: <span className="font-medium text-foreground">dia {cartao.diaVencimento}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Landmark className="h-3 w-3" />
                      <span className="font-medium text-foreground truncate max-w-[120px]">
                        {cartao.contaBancariaNome}
                      </span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">
                        Fatura{" "}
                        {cartao.faturaAtualReferencia
                          ? `(${formatFaturaReferencia(cartao.faturaAtualReferencia)})`
                          : "atual"}
                      </span>
                      <span className={cn("font-medium", isOverLimit ? "text-red-600" : "text-foreground")}>
                        {usedPct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          usedPct >= 90
                            ? "bg-red-500"
                            : usedPct >= 70
                            ? "bg-amber-500"
                            : "bg-blue-500"
                        )}
                        style={{ width: `${Math.min(100, usedPct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Bottom: Fatura value + Limite */}
                  <div className="flex items-end justify-between pt-4 border-t border-border/50">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                        Fatura Atual
                      </p>
                      <p className={cn("text-xl font-bold", cartao.faturaAtualValor > 0 ? "text-red-600" : "text-foreground")}>
                        {formatCurrency(cartao.faturaAtualValor)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                        Limite
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {formatCurrency(cartao.limite)}
                      </p>
                      <p className={cn("text-xs", isOverLimit ? "text-red-500" : "text-green-600")}>
                        {isOverLimit ? "Limite excedido" : `${formatCurrency(disponivel)} disponível`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </PageContainer>
    </MainLayout>
  );
}

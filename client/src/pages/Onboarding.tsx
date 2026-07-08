import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { contasApi } from "@/lib/contasApi";
import { categoriasApi } from "@/lib/categoriasApi";
import { transactionsApi } from "@/lib/transactionsApi";
import { contatosApi } from "@/services/contatosApi";
import { 
  Building2, 
  Wallet, 
  TrendingUp, 
  ArrowDownLeft, 
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

// Steps definition
const steps = [
  { id: 1, title: "Sua Empresa" },
  { id: 2, title: "Financeiro" },
  { id: 3, title: "Primeiro Registro" },
];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    cnpj: "",
    accountName: "",
    initialBalance: "",
    recordType: null as "expense" | "sale" | null,
    recordValue: "",
    recordName: ""
  });
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { checkAuth } = useAuth();

  const progress = (step / steps.length) * 100;

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleSkipToEnd = () => {
    setStep(4);
  };

  const handleComplete = async () => {
    setIsLoading(true);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
      const token = localStorage.getItem("accessToken");
      const hoje = new Date().toISOString().slice(0, 10);

      // 1. Criar empresa (obrigatório — vincula o tenant do usuário)
      const empresaResponse = await fetch(`${API_BASE_URL}/api/empresa`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome: formData.companyName,
          cnpj: formData.cnpj || null,
        }),
      });

      if (!empresaResponse.ok) {
        const error = await empresaResponse.json().catch(() => ({ message: "Erro ao criar empresa" }));
        throw new Error(error.message);
      }

      // 2 e 3 usam os clients reais da aplicação (endpoints/payloads corretos).
      // Falha aqui não bloqueia o onboarding, mas é avisada ao usuário.
      try {
        // 2. Conta bancária com saldo inicial (alimenta o Saldo Hoje / projeção)
        let contaId: string | null = null;
        if (formData.accountName && formData.initialBalance) {
          const conta = await contasApi.create({
            nome: formData.accountName,
            banco: formData.accountName,
            agencia: "",
            conta: "",
            saldoInicial: parseFloat(formData.initialBalance),
            dataSaldoInicial: hoje,
          });
          contaId = conta.id as string;
        }

        // 3. Primeiro lançamento (cria as dependências mínimas e dá baixa)
        if (formData.recordType && formData.recordName && formData.recordValue) {
          const isVenda = formData.recordType === "sale";
          const tipo = isVenda ? "Receita" : "Despesa";

          if (!contaId) {
            const contaPadrao = await contasApi.create({
              nome: "Conta Principal",
              banco: "Conta Principal",
              agencia: "",
              conta: "",
              saldoInicial: 0,
              dataSaldoInicial: hoje,
            });
            contaId = contaPadrao.id as string;
          }

          const categoria = await categoriasApi.create({
            nome: isVenda ? "Vendas" : "Despesas Gerais",
            tipo,
          });

          const contato = await contatosApi.create({
            tipoPessoa: "PJ",
            tipoContato: isVenda ? "cliente" : "fornecedor",
            razaoSocial: isVenda ? "Cliente Inicial" : "Fornecedor Inicial",
            observacoes: "Criado automaticamente no onboarding.",
          });

          const lancamento = await transactionsApi.create({
            contaBancariaId: contaId,
            categoriaId: categoria.id,
            contatoId: contato.id,
            descricao: formData.recordName,
            valor: parseFloat(formData.recordValue),
            dataVencimento: hoje,
            tipo,
            competencia: hoje,
            periodicidade: "Unica",
            tipoRepeticao: "Unica",
          });

          // Primeiro registro entra como realizado (baixado hoje)
          await transactionsApi.liquidar(lancamento.id, { dataPagamento: hoje });
        }
      } catch (setupError: any) {
        console.error("Erro ao criar dados iniciais:", setupError);
        toast({
          variant: "destructive",
          title: "Empresa criada, mas parte da configuração falhou",
          description: "Você pode cadastrar a conta e o lançamento manualmente no painel.",
        });
      }

      // Refresh user info to get the new empresaId
      await checkAuth();

      toast({
        title: "Configuração concluída!",
        description: "Redirecionando para o painel...",
      });

      setTimeout(() => setLocation("/"), 500);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro na configuração",
        description: error.message || "Não foi possível completar o cadastro",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-secondary/50 to-transparent -z-10" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />

      {/* Header / Progress */}
      <div className="w-full max-w-xl mb-12 text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
            <Wallet className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="font-heading font-bold text-2xl tracking-tight">Koonext</h1>
        </div>
        
        <div className="relative h-2 bg-secondary rounded-full overflow-hidden mb-8">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>
        
        <div className="flex justify-between px-2">
          {steps.map((s) => (
            <div 
              key={s.id} 
              className={cn(
                "flex flex-col items-center gap-2 transition-colors duration-300",
                step >= s.id ? "text-foreground" : "text-muted-foreground/50"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300",
                step > s.id 
                  ? "bg-primary border-primary text-primary-foreground" 
                  : step === s.id 
                    ? "bg-background border-accent text-foreground shadow-lg shadow-accent/20" 
                    : "bg-transparent border-border text-muted-foreground"
              )}>
                {step > s.id ? <CheckCircle2 className="h-5 w-5" /> : s.id}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <Card className="w-full max-w-xl bg-card/80 backdrop-blur-sm border-border shadow-xl p-8">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold font-heading mb-2">Bem-vindo! 👋</h2>
                <p className="text-muted-foreground">Vamos configurar seu ambiente. Comece nos dizendo sobre sua empresa.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Nome da Empresa</Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="companyName" 
                      placeholder="Ex: Minha Empresa Ltda" 
                      className="pl-10 h-11"
                      value={formData.companyName}
                      onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cnpj">CNPJ <span className="text-muted-foreground text-xs font-normal">(Opcional)</span></Label>
                  <Input 
                    id="cnpj" 
                    placeholder="00.000.000/0001-00" 
                    className="h-11"
                    value={formData.cnpj}
                    onChange={(e) => setFormData({...formData, cnpj: e.target.value})}
                  />
                </div>
              </div>

              <Button 
                className="w-full h-12 text-lg mt-6 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleNext}
                disabled={!formData.companyName}
              >
                Continuar <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={handleSkipToEnd}
                disabled={!formData.companyName}
              >
                Pular para Finalizar
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold font-heading mb-2">Controle Financeiro 💰</h2>
                <p className="text-muted-foreground">Configure sua conta principal para iniciarmos o fluxo de caixa.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="accountName">Nome da Conta</Label>
                  <Input 
                    id="accountName" 
                    placeholder="Ex: Banco Inter, Itaú Principal..." 
                    className="h-11"
                    value={formData.accountName}
                    onChange={(e) => setFormData({...formData, accountName: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="balance">Saldo Atual</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">R$</span>
                    <Input 
                      id="balance" 
                      placeholder="0,00" 
                      className="pl-10 h-11"
                      type="number"
                      value={formData.initialBalance}
                      onChange={(e) => setFormData({...formData, initialBalance: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <Button 
                className="w-full h-12 text-lg mt-6 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleNext}
                disabled={!formData.accountName || !formData.initialBalance}
              >
                Próximo Passo <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="ghost" 
                  className="w-full" 
                  onClick={() => setStep(step - 1)}
                >
                  Voltar
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={handleSkipToEnd}
                >
                  Deixar para Depois
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold font-heading mb-2">Vamos começar! 🚀</h2>
                <p className="text-muted-foreground">Adicione seu primeiro registro para ver a mágica acontecer.</p>
              </div>

              {!formData.recordType ? (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setFormData({...formData, recordType: 'sale'})}
                    className="flex flex-col items-center p-6 rounded-xl border-2 border-border hover:border-green-500 hover:bg-green-50/50 transition-all group"
                  >
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <ArrowDownLeft className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="font-bold text-foreground">Receita / Venda</h3>
                    <p className="text-xs text-muted-foreground text-center mt-1">Adicionar uma entrada</p>
                  </button>
                  
                  <button
                    onClick={() => setFormData({...formData, recordType: 'expense'})}
                    className="flex flex-col items-center p-6 rounded-xl border-2 border-border hover:border-red-500 hover:bg-red-50/50 transition-all group"
                  >
                    <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <ArrowUpRight className="h-6 w-6 text-red-600" />
                    </div>
                    <h3 className="font-bold text-foreground">Despesa</h3>
                    <p className="text-xs text-muted-foreground text-center mt-1">Adicionar uma saída</p>
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      {formData.recordType === 'sale' ? (
                        <ArrowDownLeft className="text-green-600" />
                      ) : (
                        <ArrowUpRight className="text-red-600" />
                      )}
                      {formData.recordType === 'sale' ? 'Nova Receita' : 'Nova Despesa'}
                    </h3>
                    <Button variant="ghost" size="sm" onClick={() => setFormData({...formData, recordType: null})}>
                      Alterar
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Descrição</Label>
                    <Input 
                      placeholder={formData.recordType === 'sale' ? "Ex: Venda de Produto X" : "Ex: Aluguel, Energia..."}
                      className="h-11"
                      value={formData.recordName}
                      onChange={(e) => setFormData({...formData, recordName: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Valor</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">R$</span>
                      <Input 
                        placeholder="0,00" 
                        type="number"
                        className="pl-10 h-11"
                        value={formData.recordValue}
                        onChange={(e) => setFormData({...formData, recordValue: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full h-12 text-lg mt-6 bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => setStep(4)}
                    disabled={!formData.recordName || !formData.recordValue}
                  >
                    Finalizar <CheckCircle2 className="ml-2 h-4 w-4" />
                  </Button>
                  
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <Button 
                      variant="ghost" 
                      className="w-full" 
                      onClick={() => setFormData({...formData, recordType: null})}
                    >
                      Voltar
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={handleSkipToEnd}
                    >
                      Deixar para Depois
                    </Button>
                  </div>
                </div>
              )}
              
              {formData.recordType === null && (
                <div className="space-y-3">
                  <Button 
                    variant="ghost" 
                    className="w-full" 
                    onClick={() => setStep(step - 1)}
                  >
                    Voltar
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={handleSkipToEnd}
                  >
                    Deixar para Depois
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-6 py-8"
            >
              <div className="relative inline-block">
                <motion.div 
                  className="h-24 w-24 rounded-full bg-green-100 flex items-center justify-center mx-auto"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                >
                  <TrendingUp className="h-12 w-12 text-green-600" />
                </motion.div>
                {/* Simple confetti dots */}
                <div className="absolute -top-2 -right-2 w-3 h-3 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="absolute top-0 -left-2 w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="absolute -bottom-2 right-0 w-3 h-3 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>

              <div>
                <h2 className="text-3xl font-bold font-heading mb-2">Tudo Pronto! 🎉</h2>
                <p className="text-muted-foreground max-w-xs mx-auto">
                  Sua conta foi configurada com sucesso. Agora você tem controle total.
                </p>
              </div>

              <div className="bg-secondary/50 rounded-xl p-4 max-w-xs mx-auto text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Empresa:</span>
                  <span className="font-bold">{formData.companyName}</span>
                </div>
                {formData.initialBalance && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Saldo Inicial:</span>
                    <span className="font-bold text-green-600">R$ {parseFloat(formData.initialBalance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
                {formData.recordType && formData.recordValue && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Primeiro Registro:</span>
                    <span className={`font-bold ${formData.recordType === 'sale' ? 'text-green-600' : 'text-red-600'}`}>
                      R$ {parseFloat(formData.recordValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>

              <Button 
                className="w-full h-14 text-lg bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl"
                onClick={handleComplete}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Criando empresa...
                  </>
                ) : (
                  <>
                    Ir para o Painel <ChevronRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
      
      <p className="text-xs text-muted-foreground mt-8">
        Passo {step > 3 ? 3 : step} de 3
      </p>
    </div>
  );
}
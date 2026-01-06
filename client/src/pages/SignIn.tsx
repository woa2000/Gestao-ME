import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Wallet, ArrowRight, Loader2 } from "lucide-react";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export default function SignIn() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [emailError, setEmailError] = useState("");

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailBlur = () => {
    if (formData.email && !validateEmail(formData.email)) {
      setEmailError("Email inválido");
    } else {
      setEmailError("");
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(formData.email)) {
      setEmailError("Email inválido");
      toast({
        variant: "destructive",
        title: "Erro no login",
        description: "Por favor, insira um email válido.",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      await login(formData.email, formData.password);
      
      toast({
        title: "Login realizado com sucesso!",
        description: "Redirecionando...",
      });
      
      setTimeout(() => setLocation("/"), 500);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro no login",
        description: error.message || "Email ou senha inválidos",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-24 bg-background relative z-10 fade-in">
        <div className="w-full max-w-sm mx-auto space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Wallet className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-xl tracking-tight">Koonext</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold font-heading tracking-tight">Bem-vindo de volta</h1>
            <p className="text-muted-foreground">Entre com suas credenciais para acessar sua conta.</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="seu@email.com" 
                className="h-11"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                onBlur={handleEmailBlur}
                required 
              />
              {emailError && (
                <p className="text-xs text-red-600">{emailError}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
                  Esqueceu a senha?
                </Link>
              </div>
              <Input 
                id="password" 
                type="password" 
                className="h-11"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required 
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="remember" />
              <label
                htmlFor="remember"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Lembrar de mim
              </label>
            </div>

            <Button 
              type="submit" 
              className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Entrando...
                </>
              ) : (
                <>
                  Entrar <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <OAuthButtons />

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Não tem uma conta? </span>
            <Link href="/signup" className="font-bold text-primary hover:underline">
              Crie agora
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side - Visual */}
      <div className="hidden lg:flex flex-1 bg-secondary relative overflow-hidden items-center justify-center p-12 slide-in-right">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10 max-w-md text-center space-y-6">
          <div className="relative mx-auto w-full aspect-square max-w-[320px] bg-card rounded-3xl shadow-2xl border border-border/50 p-6 flex flex-col gap-4 rotate-3 hover:rotate-0 transition-transform duration-500">
             {/* Mock UI Elements */}
             <div className="flex items-center justify-between">
               <div className="h-8 w-8 rounded-full bg-secondary" />
               <div className="h-4 w-24 rounded-full bg-secondary" />
             </div>
             <div className="h-32 rounded-xl bg-secondary/50 w-full" />
             <div className="space-y-2">
               <div className="h-4 w-3/4 rounded-full bg-secondary" />
               <div className="h-4 w-1/2 rounded-full bg-secondary" />
             </div>
             
             {/* Floating Badge */}
             <div className="absolute -right-4 top-12 bg-white dark:bg-gray-800 p-3 rounded-xl shadow-lg border border-border animate-bounce" style={{ animationDuration: '3s' }}>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="text-xs font-bold">R$ +12.450</span>
                </div>
             </div>
          </div>
          
          <div>
            <h2 className="text-2xl font-bold font-heading">Domine suas Finanças</h2>
            <p className="text-muted-foreground mt-2">
              Tenha previsibilidade de caixa e gestão comercial em um único lugar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

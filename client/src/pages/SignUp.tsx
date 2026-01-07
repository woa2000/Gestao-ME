import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, ArrowRight, Loader2, Check } from "lucide-react";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export default function SignUp() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePasswordMatch = () => {
    if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
      return "Senhas não coincidem";
    }
    return "";
  };

  const isPasswordStrong = () => {
    const password = formData.password;
    const requirements = [
      password.length >= 8,
      /[A-Z]/.test(password),
      /[a-z]/.test(password),
      /\d/.test(password),
      /[!@#$%^&*(),.?":{}|<>]/.test(password),
    ];
    return requirements.filter(Boolean).length >= 4; // At least 4 out of 5 requirements
  };

  const handleEmailBlur = () => {
    if (formData.email && !validateEmail(formData.email)) {
      setErrors((prev) => ({ ...prev, email: "Email inválido" }));
    } else {
      setErrors((prev) => ({ ...prev, email: "" }));
    }
  };

  const handleConfirmPasswordBlur = () => {
    const error = validatePasswordMatch();
    setErrors((prev) => ({ ...prev, confirmPassword: error }));
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const emailError = !validateEmail(formData.email) ? "Email inválido" : "";
    const passwordMatchError = validatePasswordMatch();
    
    if (emailError || passwordMatchError || !isPasswordStrong()) {
      setErrors({
        email: emailError,
        password: "",
        confirmPassword: passwordMatchError,
      });
      
      toast({
        variant: "destructive",
        title: "Erro no cadastro",
        description: "Por favor, corrija os erros no formulário.",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      await register(formData.email, formData.password, formData.name);
      
      toast({
        title: "Conta criada com sucesso!",
        description: "Redirecionando para o onboarding...",
      });
      
      setTimeout(() => setLocation("/onboarding"), 500);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro no cadastro",
        description: error.message || "Não foi possível criar a conta",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = () => {
    return (
      formData.name &&
      formData.email &&
      validateEmail(formData.email) &&
      formData.password &&
      formData.confirmPassword &&
      formData.password === formData.confirmPassword &&
      isPasswordStrong()
    );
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
            <h1 className="text-3xl font-bold font-heading tracking-tight">Crie sua conta</h1>
            <p className="text-muted-foreground">Comece hoje a transformar a gestão do seu negócio.</p>
          </div>

          <form onSubmit={handleSignUp} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input 
                id="name" 
                placeholder="Seu nome" 
                className="h-11"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Corporativo</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="seu@empresa.com" 
                className="h-11"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                onBlur={handleEmailBlur}
                required 
              />
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="Mínimo 8 caracteres"
                className="h-11"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required 
              />
              <PasswordStrength password={formData.password} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar Senha</Label>
              <Input 
                id="confirm-password" 
                type="password" 
                className="h-11"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                onBlur={handleConfirmPasswordBlur}
                required 
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            <div className="text-xs text-muted-foreground">
              Ao criar uma conta, você concorda com nossos <a href="#" className="underline">Termos de Serviço</a> e <a href="#" className="underline">Política de Privacidade</a>.
            </div>

            <Button 
              type="submit" 
              className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
              disabled={isLoading || !isFormValid()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Criando conta...
                </>
              ) : (
                <>
                  Começar Agora <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <OAuthButtons />

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Já tem uma conta? </span>
            <Link href="/signin" className="font-bold text-primary hover:underline">
              Fazer login
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side - Visual */}
      <div className="hidden lg:flex flex-1 bg-primary text-primary-foreground relative overflow-hidden items-center justify-center p-12 slide-in-right">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-10 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-primary/40" />
        
        <div className="relative z-10 max-w-md space-y-8">
          <div className="space-y-4">
             <div className="flex items-center gap-3 text-accent">
               <div className="h-px w-12 bg-accent" />
               <span className="text-sm font-bold uppercase tracking-widest">Plataforma Tudo-em-Um</span>
             </div>
             <h2 className="text-4xl font-bold font-heading leading-tight">
               A clareza que faltava para o seu crescimento.
             </h2>
             <p className="text-primary-foreground/80 text-lg leading-relaxed">
               "O Koonext unificou nosso financeiro e comercial. Agora sei exatamente quanto posso investir no próximo mês."
             </p>
          </div>

          <div className="flex items-center gap-4 pt-4">
            <div className="flex -space-x-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-10 w-10 rounded-full border-2 border-primary bg-secondary" />
              ))}
            </div>
            <div className="text-sm">
              <p className="font-bold">Junte-se a +2.000 empresas</p>
              <div className="flex text-accent">
                ★★★★★
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-8">
            <div className="flex items-center gap-2 text-sm font-medium">
              <div className="h-5 w-5 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Check className="h-3 w-3" />
              </div>
              Fluxo de Caixa Real
            </div>
            <div className="flex items-center gap-2 text-sm font-medium">
               <div className="h-5 w-5 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Check className="h-3 w-3" />
              </div>
              CRM Integrado
            </div>
            <div className="flex items-center gap-2 text-sm font-medium">
               <div className="h-5 w-5 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Check className="h-3 w-3" />
              </div>
              Conciliação Fácil
            </div>
            <div className="flex items-center gap-2 text-sm font-medium">
               <div className="h-5 w-5 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Check className="h-3 w-3" />
              </div>
              Suporte Especializado
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

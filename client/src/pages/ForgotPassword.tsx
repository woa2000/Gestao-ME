import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, ArrowRight, Loader2, Mail, CheckCircle2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const { toast } = useToast();

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailBlur = () => {
    if (email && !validateEmail(email)) {
      setEmailError("Email inválido");
    } else {
      setEmailError("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
      setEmailError("Email inválido");
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Por favor, insira um email válido.",
      });
      return;
    }

    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setEmailSent(true);
      toast({
        title: "Email enviado!",
        description: "Verifique sua caixa de entrada.",
      });
    }, 1500);
  };

  const handleResend = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Email reenviado!",
        description: "Verifique sua caixa de entrada novamente.",
      });
    }, 1500);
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

          {!emailSent ? (
            <>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold font-heading tracking-tight">Recuperar senha</h1>
                <p className="text-muted-foreground">Digite seu email e enviaremos um link de recuperação.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="seu@email.com" 
                    className="h-11"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={handleEmailBlur}
                    required 
                  />
                  {emailError && (
                    <p className="text-xs text-red-600">{emailError}</p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
                  disabled={isLoading || !validateEmail(email)}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...
                    </>
                  ) : (
                    <>
                      Enviar link de recuperação <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>

              <div className="text-center">
                <Link href="/signin">
                  <a className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
                    <ArrowLeft className="h-4 w-4" /> Voltar ao login
                  </a>
                </Link>
              </div>
            </>
          ) : (
            <div className="slide-in-up">
              <div className="space-y-6 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-accent" />
                </div>
                
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold font-heading tracking-tight">Email enviado!</h1>
                  <p className="text-muted-foreground">
                    Enviamos um link de recuperação para <span className="font-medium text-foreground">{email}</span>.
                  </p>
                </div>

                <div className="bg-muted/50 border border-border rounded-lg p-4 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">Não recebeu o email?</p>
                  <p>Verifique sua pasta de spam ou aguarde alguns minutos.</p>
                </div>

                <Button 
                  onClick={handleResend}
                  variant="outline"
                  className="w-full h-11"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Reenviando...
                    </>
                  ) : (
                    "Reenviar email"
                  )}
                </Button>
              </div>

              <div className="text-center mt-6">
                <Link href="/signin">
                  <a className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
                    <ArrowLeft className="h-4 w-4" /> Voltar ao login
                  </a>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Side - Visual */}
      <div className="hidden lg:flex flex-1 bg-secondary relative overflow-hidden items-center justify-center p-12 slide-in-right">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10 max-w-md text-center space-y-6">
          {/* Icon Illustration */}
          <div className="relative mx-auto w-full max-w-[280px] aspect-square flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-primary/20 rounded-full blur-2xl" />
            <div className="relative h-40 w-40 rounded-full bg-card border border-border/50 shadow-2xl flex items-center justify-center">
              <Mail className="h-20 w-20 text-accent" />
            </div>
            
            {/* Floating Elements */}
            <div className="absolute top-8 right-4 h-12 w-12 rounded-lg bg-white dark:bg-gray-800 shadow-lg border border-border flex items-center justify-center animate-bounce" style={{ animationDuration: '3s', animationDelay: '0s' }}>
              <CheckCircle2 className="h-6 w-6 text-green-500" />
            </div>
            
            <div className="absolute bottom-12 left-0 h-10 w-10 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-border flex items-center justify-center animate-bounce" style={{ animationDuration: '3s', animationDelay: '1s' }}>
              <div className="h-2 w-2 rounded-full bg-accent" />
            </div>
          </div>
          
          <div>
            <h2 className="text-2xl font-bold font-heading">Estamos aqui para ajudar</h2>
            <p className="text-muted-foreground mt-2">
              Recuperar sua senha é rápido e seguro. Nosso time de suporte está sempre à disposição.
            </p>
          </div>

          <div className="bg-card/50 backdrop-blur-sm rounded-xl p-4 border border-border/50">
            <p className="text-sm text-muted-foreground">
              💡 <span className="font-bold text-foreground">Dica:</span> Use um gerenciador de senhas para nunca mais esquecer suas credenciais.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

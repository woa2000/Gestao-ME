import { ReactNode } from "react";
import { Redirect } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

interface OnboardingRouteProps {
  children: ReactNode;
}

/**
 * OnboardingRoute - Protege a rota de onboarding
 * - Se não autenticado: redireciona para /signin
 * - Se autenticado e JÁ tem empresa: redireciona para dashboard (/)
 * - Se autenticado e NÃO tem empresa: permite acesso ao onboarding
 */
export function OnboardingRoute({ children }: OnboardingRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/signin" />;
  }

  // Se o usuário já tem empresa cadastrada, redireciona para o dashboard
  if (user?.empresaId) {
    return <Redirect to="/" />;
  }

  return <>{children}</>;
}

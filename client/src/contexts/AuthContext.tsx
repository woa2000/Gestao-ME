import { createContext, useState, useEffect, ReactNode } from "react";
import { authApi } from "@/services/authApi";
import type { User, AuthContextType } from "@/types/auth.types";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = user !== null;

  const checkAuth = async () => {
    const token = localStorage.getItem("accessToken");
    
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const userInfo = await authApi.getUserInfo();
      setUser(userInfo);
    } catch (error) {
      // Token inválido ou expirado
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const authResponse = await authApi.login(email, password);
      
      // Armazenar tokens
      localStorage.setItem("accessToken", authResponse.accessToken);
      localStorage.setItem("refreshToken", authResponse.refreshToken);
      
      // Obter informações do usuário
      const userInfo = await authApi.getUserInfo();
      setUser(userInfo);
    } catch (error) {
      throw error; // Propagar erro para o componente tratar
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    try {
      // First register the user
      await authApi.register(email, password, name);
      
      // Then automatically log them in
      const authResponse = await authApi.login(email, password);
      
      // Armazenar tokens
      localStorage.setItem("accessToken", authResponse.accessToken);
      localStorage.setItem("refreshToken", authResponse.refreshToken);
      
      // Obter informações do usuário
      const userInfo = await authApi.getUserInfo();
      setUser(userInfo);
    } catch (error) {
      throw error; // Propagar erro para o componente tratar
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      // Limpar estado local independente do resultado da API
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setUser(null);
    }
  };

  // Verificar autenticação ao montar
  useEffect(() => {
    checkAuth();
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

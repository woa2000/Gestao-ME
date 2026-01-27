import type { LoginRequest, RegisterRequest, AuthResponse, User } from "@/types/auth.types";

const envUrl = import.meta.env.VITE_API_URL;
const API_BASE_URL = typeof envUrl === "string" ? envUrl : "http://localhost:5001";

class AuthApiService {
  private getHeaders(includeAuth = false): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (includeAuth) {
      const token = localStorage.getItem("accessToken");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password } as LoginRequest),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Erro ao fazer login" }));
      throw new Error(error.message || "Email ou senha inválidos");
    }

    return response.json();
  }

  async register(email: string, password: string, name?: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/Authentication/register`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password, name } as RegisterRequest),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Erro ao criar conta" }));
      throw new Error(error.message || "Não foi possível criar a conta");
    }
  }

  async getUserInfo(): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/Authentication/user-info`, {
      method: "GET",
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      throw new Error("Não foi possível obter informações do usuário");
    }

    const data = await response.json();
    return {
      email: data.email,
      id: data.id || data.userId,
      empresaId: data.empresaId,
    };
  }

  async logout(): Promise<void> {
    try {
      await fetch(`${API_BASE_URL}/logout`, {
        method: "POST",
        headers: this.getHeaders(true),
      });
    } catch (error) {
      // Ignorar erros de logout - limparemos o estado local de qualquer forma
      console.error("Erro ao fazer logout:", error);
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/refresh`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      throw new Error("Não foi possível renovar o token");
    }

    return response.json();
  }
}

export const authApi = new AuthApiService();

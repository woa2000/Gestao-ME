import type { LoginRequest, RegisterRequest, AuthResponse, User } from "@/types/auth.types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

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

  async register(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password } as RegisterRequest),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Erro ao criar conta" }));
      throw new Error(error.message || "Não foi possível criar a conta");
    }

    return response.json();
  }

  async getUserInfo(): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/manage/info`, {
      method: "GET",
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      throw new Error("Não foi possível obter informações do usuário");
    }

    return response.json();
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

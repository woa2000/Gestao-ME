import type { 
  Contato, 
  CreateContatoRequest, 
  UpdateContatoRequest, 
  ApiResponse 
} from "@/types/contato.types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

class ContatosApiService {
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    const token = localStorage.getItem("accessToken");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
  }

  async getAll(): Promise<Contato[]> {
    const response = await fetch(`${API_BASE_URL}/api/contatos`, {
      method: "GET",
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error("Erro ao carregar contatos");
    }

    const result: ApiResponse<Contato[]> = await response.json();
    return result.data || [];
  }

  async getById(id: string): Promise<Contato | null> {
    const response = await fetch(`${API_BASE_URL}/api/contatos/${id}`, {
      method: "GET",
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Erro ao carregar contato");
    }

    const result: ApiResponse<Contato> = await response.json();
    return result.data || null;
  }

  async create(data: CreateContatoRequest): Promise<Contato> {
    const response = await fetch(`${API_BASE_URL}/api/contatos`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ errors: ["Erro ao criar contato"] }));
      throw new Error(error.errors?.[0] || "Erro ao criar contato");
    }

    const result: ApiResponse<Contato> = await response.json();
    return result.data!;
  }

  async update(id: string, data: UpdateContatoRequest): Promise<Contato> {
    const response = await fetch(`${API_BASE_URL}/api/contatos/${id}`, {
      method: "PUT",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ errors: ["Erro ao atualizar contato"] }));
      throw new Error(error.errors?.[0] || "Erro ao atualizar contato");
    }

    const result: ApiResponse<Contato> = await response.json();
    return result.data!;
  }

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/contatos/${id}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error("Erro ao excluir contato");
    }
  }

  // Utility: Fetch address from CEP (ViaCEP)
  async fetchAddressByCep(cep: string): Promise<{
    logradouro: string;
    bairro: string;
    cidade: string;
    uf: string;
  } | null> {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return null;

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();
      
      if (data.erro) return null;
      
      return {
        logradouro: data.logradouro || '',
        bairro: data.bairro || '',
        cidade: data.localidade || '',
        uf: data.uf || '',
      };
    } catch {
      return null;
    }
  }
}

export const contatosApi = new ContatosApiService();

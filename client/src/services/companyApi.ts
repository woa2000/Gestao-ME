import type { CompanyDto, UpdateCompanyRequest } from "@/types/company.types";

const envUrl = import.meta.env.VITE_API_URL;
const API_BASE_URL = typeof envUrl === "string" ? envUrl : "http://localhost:5001";

class CompanyApiService {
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

  async getCompany(): Promise<CompanyDto> {
    const response = await fetch(`${API_BASE_URL}/api/company`, {
      method: "GET",
      headers: this.getHeaders(),
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error("Empresa não encontrada");
        }
      throw new Error("Não foi possível carregar os dados da empresa");
    }

    return response.json();
  }

  async updateCompany(data: UpdateCompanyRequest): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/company`, {
      method: "PUT",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Erro ao atualizar dados" }));
      throw new Error(error.message || "Não foi possível atualizar os dados da empresa");
    }
  }
}

export const companyApi = new CompanyApiService();

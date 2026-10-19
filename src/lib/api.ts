// ============================================================
// CAMADA DE API
// ------------------------------------------------------------
// Centraliza todas as chamadas HTTP ao backend .NET.
// ============================================================

import type {
    LoginResponse,
    Pricing,
    SaldoCaixa,
    GerarTokenRequest,
    GerarTokenResponse,
    DailySummary,
    TokenListItem,
} from './types';
import { session } from './session';

const API_URL = 'https://votacao-api-production.up.railway.app';

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.status = status;
        this.name = 'ApiError';
    }
}

async function request<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = session.getToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options.headers as Record<string, string>) ?? {}),
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        let message = `Erro ${response.status}`;
        try {
            const erro = await response.json();
            if (erro?.message) message = erro.message;
            else if (erro?.title) message = erro.title;
        } catch {
            // mantém mensagem padrão
        }
        throw new ApiError(message, response.status);
    }

    if (response.status === 204) return undefined as T;

    return (await response.json()) as T;
}

export const api = {
    async login(email: string, password: string): Promise<LoginResponse> {
        return request<LoginResponse>('/api/Auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },

    async getPricing(): Promise<Pricing> {
        return request<Pricing>('/api/Finance/pricing');
    },

    async getSaldo(): Promise<SaldoCaixa> {
        return request<SaldoCaixa>('/api/controller/meu-saldo');
    },

    // Método que gera o Token
    async gerarToken(dados: GerarTokenRequest): Promise<GerarTokenResponse> {
        return request<GerarTokenResponse>('/api/Token/GerarToken', {
            method: 'POST',
            body: JSON.stringify(dados),
        });
    },

    // Método que Busca Vendas diárias do caixa
    async getDailySummary(operatorUserId: string, date: string): Promise<DailySummary> {
        const params = new URLSearchParams({
            operatorUserId,
            date,
        });
        return request<DailySummary>(`/api/Finance/daily-summary?${params.toString()}`);
    },

    // Método que busca os tokens já emitidos do dia
    async getMeusTokensHoje(): Promise<TokenListItem[]> {
        return request<TokenListItem[]>('/api/Token/meus-tokens-hoje');
    },

    async forgotPassword(email: string): Promise<{ message: string; resetToken?: string }> {
        return request<{ message: string; resetToken?: string }>(
            '/api/Auth/forgot-password',
            {
                method: 'POST',
                body: JSON.stringify({ email }),
            },
        );
    },

    async resetPassword(
        email: string,
        token: string,
        newPassword: string,
    ): Promise<{ message: string }> {
        return request<{ message: string }>('/api/Auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, token, newPassword }),
        });
    },

};



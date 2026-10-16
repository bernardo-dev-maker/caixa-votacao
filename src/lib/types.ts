// ============================================================
// TIPOS COMPARTILHADOS
// ------------------------------------------------------------
// Refletem EXATAMENTE o formato dos dados retornados pelo
// backend .NET. Cada tipo corresponde a um endpoint real.
// ============================================================

// ------------------------------------------------------------
// 1. LOGIN
// ------------------------------------------------------------
// Origem: POST /api/Auth/login

export type UserRole = 'Eleitor' | 'Admin' | 'Caixa' | 'Urna';

export interface LoginResponse {
    name: string;
    role: UserRole;
    token: string;
}

// ------------------------------------------------------------
// 2. PAYLOAD DO TOKEN JWT
// ------------------------------------------------------------
// Não vem da API — vem DECODIFICADO do token no front.

export interface TokenPayload {
    nameid: string;       // UUID do usuário
    email: string;
    unique_name: string;  // nome do usuário
    role: UserRole;
    nbf: number;
    exp: number;
    iat: number;
}

// ------------------------------------------------------------
// 3. PREÇO POR VOTO
// ------------------------------------------------------------
// Origem: GET /api/Finance/pricing

export interface Pricing {
    unitPricePerVote: number;
    updatedAt: string;
}

// ------------------------------------------------------------
// 4. SALDO DO CAIXA
// ------------------------------------------------------------
// Origem: GET /api/controller/meu-saldo

export interface SaldoCaixa {
    date: string;
    limiteHoje: number;
    emitidosHoje: number;
    saldoDisponivel: number;
}

// ------------------------------------------------------------
// 5. REQUEST DE GERAR TOKEN
// ------------------------------------------------------------
// Origem: POST /api/Token/GerarToken

export interface GerarTokenRequest {
    eventId: string | null;
    quantity: number;
    createdByUserId: string;
}

// ------------------------------------------------------------
// 6. RESPONSE DE GERAR TOKEN
// ------------------------------------------------------------

export interface GerarTokenResponse {
    message: string;
    token: string;
    quantity: number;
}


// ------------------------------------------------------------
// 7. TOTAIS DO DIA
// ------------------------------------------------------------
// Origem: GET /api/Finance/daily-summary

export interface DailySummary {
    date: string;
    operatorUserId: string;
    totalTokensIssued: number;
    totalVotesIssued: number;
    totalRevenue: number;
}


// ------------------------------------------------------------
// 8. ITEM DA LISTA DE TOKENS
// ------------------------------------------------------------
// Origem: GET /api/Token/meus-tokens-hoje

export interface TokenListItem {
    id: string;
    token: string;
    quantity: number;
    totalPrice: number;
    status: 'AVAILABLE' | 'USED';
    createdAt: string;
}




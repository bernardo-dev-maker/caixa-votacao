// ============================================================
// UTILITÁRIO: JWT
// ------------------------------------------------------------
// Decodifica o payload de um token JWT sem validar assinatura.
// A validação real é feita pelo BACKEND — aqui só lemos os
// dados pra usar no front (nome, role, nameid, exp).
// ============================================================

import type { TokenPayload } from './types';

/**
 * Decodifica o payload de um JWT.
 * Retorna null se o token for inválido.
 */
export function decodeToken(token: string): TokenPayload | null {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;

        const payload = parts[1];
        const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));

        return JSON.parse(decoded) as TokenPayload;
    } catch {
        return null;
    }
}

/**
 * Verifica se o token está expirado.
 */
export function isTokenExpired(token: string): boolean {
    const payload = decodeToken(token);
    if (!payload) return true;

    const expiraEmMs = payload.exp * 1000;
    return Date.now() >= expiraEmMs;
}
// ============================================================
// UTILITÁRIO: Datas — Caixa
// ------------------------------------------------------------
// Centraliza a formatação de datas pra API e UI.
// ============================================================

/**
 * Retorna a data de hoje no formato ISO YYYY-MM-DD, em hora LOCAL.
 */
export function getDataLocalISO(): string {
    return new Date().toLocaleDateString('en-CA');
}

/**
 * Formata data/hora pra exibição na UI (pt-BR) respeitando o fuso local.
 * Aceita tanto uma string da API quanto um objeto Date.
 */
export function formatarDataHora(dataInput: string | Date | null = new Date()): string {
    if (!dataInput) return '—';

    // Se vier uma string da API (ex: UTC), converte para objeto Date de forma segura
    let d: Date;
    if (typeof dataInput === 'string') {
        const isoCorrigido = dataInput.endsWith('Z') || dataInput.includes('+') || dataInput.includes('-', 10) ? dataInput : dataInput + 'Z';
        d = new Date(isoCorrigido);
    } else {
        d = dataInput;
    }

    return d.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
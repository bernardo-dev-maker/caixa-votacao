// ============================================================
// UTILITÁRIO: Datas
// ------------------------------------------------------------
// Centraliza a formatação de datas pra API e UI.
// 
// Regra: SEMPRE usar data LOCAL do usuário (não UTC), porque
// a regra de negócio é "dia local do caixa" — não dia do
// servidor. Isso garante que funciona em qualquer fuso.
// ============================================================

/**
 * Retorna a data de hoje no formato ISO YYYY-MM-DD, em hora LOCAL.
 * 
 * Usa 'en-CA' porque:
 * - Retorna YYYY-MM-DD (padrão ISO)
 * - Usa hora local (não UTC)
 * - Não depende do fuso do PC
 * 
 * Exemplo: se hoje é 30/09/2026 às 23h no Brasil,
 * retorna "2026-09-30" (não "2026-10-01" como toISOString daria).
 */
export function getDataLocalISO(): string {
    return new Date().toLocaleDateString('en-CA');
}

/**
 * Formata data/hora pra exibição na UI (pt-BR).
 * Ex: "30/09/2026, 14:35"
 */
export function formatarDataHora(data: Date = new Date()): string {
    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
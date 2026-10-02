# Liga de Rompimento - Tela do Caixa

Frontend da tela do caixa — responsável pela venda de tokens de votação da Liga de Rompimento.

## 🎯 Sobre

O caixa vende tokens que contêm votos. O cliente compra o token, o caixa gera e imprime o comprovante. Cada token pode conter N votos para um evento.

A tela do caixa permite:
- Gerar tokens com quantidade de votos personalizada
- Ver o preço unitário do voto (definido pelo admin)
- Ver o saldo disponível do dia (limite definido pelo admin)
- Acompanhar os totais de venda do dia
- Recuperar tokens gerados (caso haja perda de impressão)
- Reimprimir comprovantes
- Imprimir comprovante formatado

## 🛠️ Tecnologias

- TypeScript
- Vite
- Tailwind CSS v3

## 🚀 Como rodar

```bash
npm install
npm run dev

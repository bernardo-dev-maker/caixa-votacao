// ============================================================
// PÁGINA: Dashboard
// ------------------------------------------------------------
// Tela principal do caixa após login.
// ============================================================

import { session } from '../lib/session';
import { navigate } from '../lib/router';
import { api, ApiError } from '../lib/api';
import  { Input } from '../components/Input';
import type { Pricing, SaldoCaixa, GerarTokenResponse, DailySummary, TokenListItem } from '../lib/types';
import { Button } from '../components/Button';
import { getDataLocalISO } from '../lib/data';
import { Modal } from '../components/Modal';
import html2canvas from 'html2canvas';



export async function DashboardPage(): Promise<void> {
    const app = document.querySelector<HTMLDivElement>('#app');
    if (!app) throw new Error('Elemento #app não foi encontrado');
    app.innerHTML = '';

    // -- Guarda de rota: se não tá logado, volta pro login --
    if (!session.isLoggedIn()) {
        navigate('/');
        return;
    }

    // -- Guarda de role: só Caixa ou Admin podem ver esta tela --
    const user = session.getUser();
    if (!user || (user.role !== 'Caixa' && user.role !== 'Admin')) {
        session.clear();
        navigate('/');
        return;
    }

    // -- Estado de carregamento --
    renderLoading(app, user?.name ?? 'caixa');

    // -- Busca o preço do voto na API --
    try {
        const pricing = await api.getPricing();
        const saldo = await api.getSaldo();

        // Pega os totais do dia (do backend)
        const hoje = getDataLocalISO();
        const totais = await api.getDailySummary(user!.id, hoje);

        renderDashboard(app, user?.name ?? 'caixa', pricing, saldo, totais);
    } catch (err) {
        renderErro(app, err);
    }
}

// ============================================================
// RENDERIZADORES
// ============================================================

function renderLoading(app: HTMLDivElement, nome: string): void {
    app.innerHTML = `
    <main class="min-h-screen min-h-dvh flex flex-col p-6 max-w-md mx-auto w-full">
      <header class="flex justify-between items-center mb-8">
        <span class="text-sm text-arena-500">
          Olá, <strong class="text-arena-100">${nome}</strong>
        </span>
        <button id="btn-sair" class="text-xs text-arena-500 hover:text-sangue-500 transition">
          Sair
        </button>
      </header>
      <div class="flex-1 flex flex-col items-center justify-center">
        <div class="w-10 h-10 border-4 border-arena-700 border-t-sangue-500 rounded-full animate-spin"></div>
        <p class="text-arena-500 mt-4 text-sm">A carregar...</p>
      </div>
    </main>
  `;
    bindSair();
}

function renderErro(app: HTMLDivElement, err: unknown): void {
    let msg = 'Não foi possível carregar os dados.';
    if (err instanceof ApiError) {
        if (err.status === 401) msg = 'Sessão expirada. Entre novamente.';
        else msg = err.message;
    }

    app.innerHTML = `
    <main class="min-h-screen min-h-dvh flex flex-col items-center justify-center p-6 max-w-md mx-auto w-full text-center">
      <div class="text-5xl mb-4">⚠️</div>
      <p class="text-arena-100 mb-6">${msg}</p>
      <button id="btn-sair" class="text-xs text-sangue-500 hover:text-sangue-400 transition">
        Voltar pro login
      </button>
    </main>
  `;
    bindSair();
}

function renderDashboard(
    app: HTMLDivElement,
    nome: string,
    pricing: Pricing,
    saldoInicial: SaldoCaixa,
    totaisIniciais: DailySummary,
): void {
    // Cópia mutável do saldo (vai ser atualizada conforme o caixa vende)
    let saldo = { ...saldoInicial };
    let totais = { ...totaisIniciais };

    app.innerHTML = `
    <main class="min-h-screen min-h-dvh flex flex-col p-6 max-w-md mx-auto w-full">
      <header class="flex justify-between items-center mb-8">
        <span class="text-sm text-arena-500">
          Olá, <strong class="text-arena-100">${nome}</strong>
        </span>
        <button id="btn-sair" class="text-xs text-arena-500 hover:text-sangue-500 transition">
          Sair
        </button>
      </header>

      <div class="flex-1 flex flex-col gap-6">
        
        <!-- Info: preço + saldo -->
        <div class="text-center text-sm text-arena-500 flex flex-col gap-2">
            <p>
                Preço unitário do voto:
                <strong class="text-arena-100">${pricing.unitPricePerVote} Kz</strong>
            </p>
            <p>
                Limite disponível:
                <strong id="saldo-display" class="${saldo.saldoDisponivel > 0 ? 'text-sucesso-500' : 'text-erro-500'}">
                    ${saldo.saldoDisponivel}
                </strong>
                votos
            </p>
        </div>

        <!-- Totais do dia -->
        <div class="p-3 rounded-xl bg-arena-900 border-arena-800 flex flex-col gap-1.5 text-xs"> 
            <p class="text-arena-500 uppercase tracking-wider mb-1">📊 Hoje</p>
            <div class="flex justify-between text-arena-500">
                <span>Tokens emitidos</span>
                <strong id="total-tokens" class="text-arena-100">-</strong>
            </div>
            <div class="flex justify-between text-arena-500">
                <span>Votos vendidos</span>
                <strong id="total-votos" class="text-arena-100">-</strong>
            </div>
            <div class="flex justify-between text-arena-500">
                <span>Total arrecadado</span>
                <strong id="total-kz" class="text-trofeu-500">-</strong>
            </div>
        </div>
        <!-- Input de quantidade -->
        <div id="input-container"></div>

        <!-- Total em Kz -->
        <div class="text-center">
            <p class="text-arena-500 text-xs uppercase tracking-wider mb-1">Total a pagar</p>
            <p id="total-display" class="text-3xl font-bold text-trofeu-500">0 kz</p>
        </div>

         <!-- Aviso de saldo insuficiente -->
         <p id="aviso-saldo" class="text-erro-500 text-xs text-center min-h-[16px] hidden">
            Quantidade acima do limite disponível
         </p>

         <!-- Área do botão  gerar token e mensagens -->
         <div id="btn-container"></div>
         <p id="mensagem-erro" class="text-erro-500 text-xs text-center min-h-[16px] hidden">
         </p>

         <!-- Botão: ver tokens do dia -->
         <button id="btn-ver-tokens" class="w-full py-3 rounded-xl bg-arena-800 hover:bg-arena-700 text-arena-100 text-sm font-semibold transition">
           📋 Ver tokens gerados hoje
         </button>

          <!-- Card do token gerado (escondido por padrão) -->
        <div id="card-token" class="hidden mt-4 p-5 rounded-2xl bg-arena-900 border border-trofeu-500/40">
            <p class="text-trofeu-500 text-xs uppercase tracking-wider text-center mb-3">
            🎙️ RRPL 🎙️
          </p>
          <p class="text-trofeu-500 text-xs uppercase tracking-wider text-center mb-3">
            ✅ Token gerado com sucesso
          </p>

          <div class="text-center mb-4">
            <p class="text-xs text-arena-500 mb-1">Código do Token</p>
            <p id="card-token-codigo" class="text-2xl font-bold font-mono text-trofeu-500 tracking-wider">
              —
            </p>
          </div>

          <div class="flex flex-col gap-2 text-sm text-arena-500 border-t border-arena-800 pt-3">
            <div class="flex justify-between">
              <span>Quantidade</span>
              <strong id="card-token-qtd" class="text-arena-100">— votos</strong>
            </div>
            <div class="flex justify-between">
              <span>Total pago</span>
              <strong id="card-token-total" class="text-arena-100">— Kz</strong>
            </div>
            <div class="flex justify-between">
              <span>Emitido em</span>
              <strong id="card-token-data" class="text-arena-100">—</strong>
            </div>
            <div class="flex justify-between">
              <span>Operador</span>
              <strong id="card-token-caixa" class="text-arena-100">—</strong>
            </div>
          </div>

          <div class="flex gap-2 mt-5">
            <button id="card-btn-imprimir" class="flex-1 py-2 rounded-lg bg-arena-800 hover:bg-arena-700 text-arena-100 text-sm font-semibold transition">
              🖨️ Imprimir
            </button>
            <button id="card-btn-fechar" class="flex-1 py-2 rounded-lg bg-arena-800 hover:bg-arena-700 text-arena-100 text-sm font-semibold transition">
              Fechar
            </button>
          </div>
        </div>
      </div>
    </main>
  `;

    // Cria o input de quantidade
    const quantidadeInput = Input({
        label: 'Quantidade de votos',
        type: 'number',
        placeholder: 'Ex: 50',
        required: true,
    });
    document.querySelector('#input-container')?.appendChild(quantidadeInput.element);

    // Refs dos elementos que vão atualizar
    const totalDisplay = document.querySelector<HTMLParagraphElement>('#total-display');
    const avisoSaldo = document.querySelector<HTMLParagraphElement>('#aviso-saldo');

    // Função que atualiza o total e o aviso (roda a cada tecla)
    function atualizarTotal(): void {
        const quantidade = Number(quantidadeInput.getValue()) || 0;
        const total = quantidade * pricing.unitPricePerVote;

        if (totalDisplay) {
            totalDisplay.textContent = `${total.toLocaleString('pt-BR')} Kz`;
        }

        if (avisoSaldo) {
            if (quantidade > saldo.saldoDisponivel) {
                avisoSaldo.classList.remove('hidden');
            } else {
                avisoSaldo.classList.add('hidden');
            }
        }
    }

    // Liga o input ao cálculo em tempo real
    quantidadeInput.element.querySelector('input')
        ?.addEventListener('input', () => {
            atualizarTotal();
            atualizarBotao();
        });

    // Inicializa
    atualizarTotal();


    // ============================================================
    // BOTÃO GERAR TOKEN
    // ============================================================
    const btnContainer = document.querySelector('#btn-container');
    const mensagemErro = document.querySelector<HTMLParagraphElement>('#mensagem-erro');

    let btnGerar: HTMLButtonElement | null = null;

    // Refs do card do token
    const cardToken = document.querySelector<HTMLDivElement>('#card-token');
    const cardCodigo = document.querySelector<HTMLParagraphElement>('#card-token-codigo');
    const cardQtd = document.querySelector<HTMLElement>('#card-token-qtd');
    const cardTotal = document.querySelector<HTMLElement>('#card-token-total');
    const cardData = document.querySelector<HTMLElement>('#card-token-data');
    const cardCaixa = document.querySelector<HTMLElement>('#card-token-caixa');
    const saldoDisplay = document.querySelector<HTMLElement>('#saldo-display');

    // Refs dos totais do dia
    const totalTokensDisplay = document.querySelector<HTMLElement>('#total-tokens');
    const totalVotosDisplay = document.querySelector<HTMLHtmlElement>('#total-votos');
    const totalKzDisplay = document.querySelector<HTMLElement>('#total-kz');
    function criarBotao(loading: boolean): HTMLButtonElement {
        return Button({
            label: 'Gerar Token',
            variant: 'primary',
            loading,
            onClick: async () => {
                await gerarToken();
            }
        });
    }

    // Função Atualizar Botão
    function atualizarBotao(): void {
        const quantidade = Number(quantidadeInput.getValue()) || 0;
        const invalido = quantidade <= 0 || quantidade > saldo.saldoDisponivel;

        const novo = criarBotao(false);
        novo.disabled = invalido;

        if (btnGerar && btnContainer) {
            btnGerar.replaceWith(novo);
        } else if (btnContainer) {
            btnContainer.appendChild(novo);
        }
        btnGerar = novo;
    }

    // Função do botão de Loading
    function setLoadingBtn(loading: boolean): void {
        if (!btnGerar || !btnContainer) return;
        const novo = criarBotao(loading);
        novo.disabled = loading; // durante loading fica desabilitado
        btnGerar.replaceWith(novo);
        btnGerar = novo;
    }


    // Função que mostra o Card do Token
    function mostrarCardToken(
        token: string,
        quantidade: number,
        total: number,
        nomeCaixa: string,
    ): void {
        if (cardCodigo) cardCodigo.textContent = token;
        if (cardQtd) cardQtd.textContent = `${quantidade} votos`;
        if (cardTotal) cardTotal.textContent = `${total.toLocaleString('pt-BR')} Kz`;

        if (cardData) {
            const agora = new Date();
            const dataStr = agora.toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            });
            cardData.textContent = dataStr;
        }

        if (cardCaixa) cardCaixa.textContent = nomeCaixa;

        cardToken?.classList.remove('hidden');
    }

    // Função que reabre o CardToken
    function reabrirCardToken(item: TokenListItem): void {
        const user = session.getUser();
        const nomeCaixa = user?.name ?? 'caixa';

        // Data original do token (não a de agora)
        const dataToken = new Date(item.createdAt).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });

        if (cardCodigo) cardCodigo.textContent = item.token;
        if (cardQtd) cardQtd.textContent = `${item.quantity} votos`;
        if (cardTotal) cardTotal.textContent = `${item.totalPrice.toLocaleString('pt-BR')} Kz`;
        if (cardData) cardData.textContent = dataToken;
        if (cardCaixa) cardCaixa.textContent = nomeCaixa;

        cardToken?.classList.remove('hidden');

        // Scroll suave até o card
        cardToken?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Função que atualiza o saldo em tempo real
    function atualizarSaldoDisplay(): void {
        if (!saldoDisplay) return;

        saldoDisplay.textContent = String(saldo.saldoDisponivel);
        saldoDisplay.classList.remove('text-sucesso-500', 'text-erro-500');

        saldoDisplay.classList.add(
            saldo.saldoDisponivel > 0 ? 'text-sucesso-500' : 'text-erro-500',
        );
    }

    // Função que atualiza venda e arrecadação em tempo real
    function atualizarTotaisDisplay(): void {
        if (totalTokensDisplay) {
            totalTokensDisplay.textContent = `${totais.totalTokensIssued}`;
        }
        if (totalVotosDisplay) {
            totalVotosDisplay.textContent = `${totais.totalVotesIssued}`;
        }
        if (totalKzDisplay) {
            totalKzDisplay.textContent = `${totais.totalRevenue.toLocaleString('pt-BR')} Kz`;
        }
    }

    // ============================================================
    // MODAL: TOKENS DO DIA
    // ============================================================

    async function abrirModalTokensHoje(): Promise<void> {
        // 1. Cria o container de conteúdo (mostra loading inicialmente)
        const conteudo = document.createElement('div');
        conteudo.className = 'text-center py-8';
        conteudo.innerHTML = `
            <div class="w-8 h-8 border-3 border-arena-700 border-t-sangue-500 rounded-full animate-spin mx-auto"></div>
            <p class="text-arena-500 mt-3 text-sm">A carregar tokens...</p>
        `;

        // 2. Abre o modal com o loading
        const modal = Modal({
            title: '📋 Tokens gerados hoje',
            content: conteudo,
        });
        document.body.appendChild(modal.element);

        // 3. Busca os tokens
        try {
            const tokens = await api.getMeusTokensHoje();
            conteudo.innerHTML = '';
            conteudo.className = 'flex flex-col gap-2';
            conteudo.appendChild(montarListaTokens(tokens, modal));
        } catch (err) {
            conteudo.className = 'text-center py-8';
            conteudo.innerHTML = `
                <div class="text-4xl mb-3">⚠️</div>
                <p class="text-arena-100 text-sm">
                    ${err instanceof ApiError ? err.message : 'Erro ao carregar tokens'}
                </p>
            `;
        }
    }

    function montarListaTokens(
        tokens: TokenListItem[],
        modal: { close: () => void },
    ): HTMLElement {
        const wrapper = document.createElement('div');
        wrapper.className = 'flex flex-col gap-2';

        // Se não tem tokens
        if (tokens.length === 0) {
            wrapper.className = 'text-center py-8';
            wrapper.innerHTML = `
                <div class="text-4xl mb-3">📭</div>
                <p class="text-arena-500 text-sm">Nenhum token gerado hoje.</p>
            `;
            return wrapper;
        }

        // Pra cada token, cria um item clicável
        tokens.forEach((t) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className =
                'w-full text-left p-3 rounded-xl bg-arena-800 hover:bg-arena-700 transition border border-arena-700';

            // Garante que o JavaScript entende que a data vem em UTC e converte para a hora da tua máquina
            const isoCorrigido = t.createdAt.endsWith('Z') || t.createdAt.includes('+') || t.createdAt.includes('-', 10) ? t.createdAt : t.createdAt + 'Z';
            const hora = new Date(isoCorrigido).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
            });

            const statusCor = t.status === 'USED' ? 'text-erro-500' : 'text-sucesso-500';
            const statusTxt = t.status === 'USED' ? 'Usado' : 'Disponível';

            item.innerHTML = `
                <div class="flex justify-between items-center mb-1">
                    <span class="font-mono font-semibold text-trofeu-500 text-sm">
                        ${t.token || '—'}
                    </span>
                    <span class="text-xs ${statusCor} font-medium">${statusTxt}</span>
                </div>
                <div class="flex justify-between items-center text-xs text-arena-500">
                    <span>${hora} · ${t.quantity} votos</span>
                    <span>${t.totalPrice.toLocaleString('pt-BR')} Kz</span>
                </div>
            `;

            // Clique → reabre card com esse token
            item.addEventListener('click', () => {
                // Se o token tá vazio (registro antigo), não faz nada
                if (!t.token) {
                    return;
                }
                modal.close();
                reabrirCardToken(t);
            });
            wrapper.appendChild(item);
        });

        return wrapper;
    }

    async function gerarToken(): Promise<void> {
        //Limpa erro anterior
        if (mensagemErro) {
            mensagemErro.classList.add('hidden');
            mensagemErro.textContent = '';
        }

        const quantidade = Number(quantidadeInput.getValue()) || 0;
        const user = session.getUser();
        if (!user) {
            navigate('/');
            return;
        }

        setLoadingBtn(true);

        try {
            const resposta: GerarTokenResponse = await api.gerarToken({
                eventId: null,
                quantity: quantidade,
                createdByUserId: user.id,
            });


            // 1. Subtrai do saldo local (feedback instantâneo)
            saldo.saldoDisponivel -= resposta.quantity;
            if (saldo.saldoDisponivel < 0) saldo.saldoDisponivel = 0;
            saldo.emitidosHoje += resposta.quantity;
            atualizarSaldoDisplay();

            // Mostra o card
            mostrarCardToken(
                resposta.token,
                resposta.quantity,
                resposta.quantity * pricing.unitPricePerVote,
                user.name,
            );

            // Por enquanto, só limpa o input
            quantidadeInput.setValue('');
            atualizarTotal();
            setLoadingBtn(false);
            atualizarBotao();

            // Sincroniza com o backend (confirma o valor real, em background)
            try {
                const saldoAtual = await api.getSaldo();
                saldo.saldoDisponivel = saldoAtual.saldoDisponivel;
                saldo.emitidosHoje = saldoAtual.emitidosHoje;
                atualizarSaldoDisplay();

                // Atualiza totais do dia também
                const hoje = getDataLocalISO();
                const totaisAtuais = await api.getDailySummary(user.id, hoje);

                totais.totalTokensIssued = totaisAtuais.totalTokensIssued;
                totais.totalVotesIssued = totaisAtuais.totalVotesIssued;
                totais.totalRevenue = totaisAtuais.totalRevenue;
                atualizarTotaisDisplay();

            } catch {
                // Silencioso — se falhar, mantém o valor local (que já tá certo)
            }

        } catch (err) {
            const msg =
                err instanceof ApiError
                    ? err.message
                    : 'Erro ao gerar token. Tente novamente.';
            if (mensagemErro) {
                mensagemErro.textContent = msg;
                mensagemErro.classList.remove('hidden');
            }
            setLoadingBtn(false);
            atualizarBotao();
        }
    }

    // Cria o botão na primeira renderização
    atualizarBotao();

    //  Botão fechar do card
    document.querySelector('#card-btn-fechar')?.addEventListener('click', () => {
        cardToken?.classList.add('hidden');
    });

    // Botão imprimir/partilhar do card
    const btnImprimir = document.querySelector('#card-btn-imprimir');

    btnImprimir?.addEventListener('click', async () => {
        if (!cardToken) return;

        try {
            // 1. Transforma o card do token numa imagem (Canvas)
            const canvas = await html2canvas(cardToken, {
                backgroundColor: '#111827', // Cor de fundo (arena-900)
                scale: 2, // Aumenta a qualidade da imagem
            });

            // 2. Converte o Canvas para um Blob (ficheiro de imagem)
            canvas.toBlob(async (blob) => {
                if (!blob) return;

                // 3. Cria o ficheiro para partilha
                const file = new File([blob], 'recibo-token.png', { type: 'image/png' });

                // 4. Verifica se o navegador suporta partilha de ficheiros
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({
                            files: [file],
                            title: 'Recibo do Token',
                            text: 'Aqui está o seu recibo de votos da Liga de Rompimento.',
                        });
                    } catch (err) {
                        console.log('Partilha cancelada ou falhou', err);
                    }
                } else {
                    // 5. Fallback: Se não suportar partilha (ex: PC), faz o download
                    const link = document.createElement('a');
                    link.href = canvas.toDataURL('image/png');
                    link.download = 'recibo-token.png';
                    link.click();
                }
            }, 'image/png');

        } catch (err) {
            console.error('Erro ao gerar imagem do recibo', err);
            // Fallback para impressão se a imagem falhar
            window.print();
        }
    });

    // Botão "Ver tokens gerados hoje"
    document.querySelector('#btn-ver-tokens')?.addEventListener('click', async () => {
        await abrirModalTokensHoje();
    });

    // Inicializa os displays
    atualizarSaldoDisplay();
    atualizarTotaisDisplay();


    bindSair();
}

// ============================================================
// HELPERS
// ============================================================

function bindSair(): void {
    document.querySelector('#btn-sair')?.addEventListener('click', () => {
        session.clear();
        navigate('/');
    });
}
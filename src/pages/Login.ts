// ============================================================
// PÁGINA: Login (Caixa)
// ------------------------------------------------------------
// Tela de entrada do caixa.
// ============================================================

import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { navigate } from '../lib/router';
import { api, ApiError } from '../lib/api';
import { session } from '../lib/session';

export function LoginPage(): void {
    const app = document.querySelector<HTMLDivElement>('#app');
    if (!app) throw new Error('Elemento #app não foi encontrado');
    app.innerHTML = '';

    const main = document.createElement('main');
    main.className =
        'min-h-screen min-h-dvh flex flex-col p-6 max-w-md mx-auto w-full';

    // -- Cabeçalho --
    const header = document.createElement('header');
    header.className = 'text-center mb-10 mt-10';
    header.innerHTML = `
    <div class="text-4xl mb-3">💰</div>
    <h1 class="text-2xl font-bold text-trofeu-500 mb-1">Caixa</h1>
    <p class="text-arena-300 text-sm">Entre com a sua conta</p>
  `;

    // -- Formulário --
    const form = document.createElement('form');
    form.className = 'flex flex-col gap-4';
    form.noValidate = true;
    form.addEventListener('submit', (e) => e.preventDefault());

    const emailInput = Input({
        label: 'Email',
        type: 'email',
        placeholder: 'seu@email.com',
        required: true,
    });

    const passwordInput = Input({
        label: 'Password',
        type: 'password',
        placeholder: '••••••••',
        required: true,
    });

    const btnSubmit = Button({
        label: 'Entrar',
        variant: 'primary',
        onClick: async () => {
            emailInput.clearError();
            passwordInput.clearError();

            const email = emailInput.getValue().trim();
            const password = passwordInput.getValue();

            if (!email) {
                emailInput.setError('Informe o seu email');
                return;
            }
            if (!password) {
                passwordInput.setError('Informe a password');
                return;
            }

            try {
                const resposta = await api.login(email, password);
                session.setAuth(resposta);

                const user = session.getUser();
                if (!user || (user.role !== 'Caixa' && user.role !== 'Admin')) {
                    session.clear();
                    passwordInput.setError('Esta tela é apenas para caixas.');
                    return;
                }

                navigate('/dashboard');
            } catch (err) {
                // Mostra a mensagem exata que o backend enviou
                // (cobre 401 senha errada, 403 bloqueado, 429 rate limit, etc.)
                const msg = err instanceof ApiError
                    ? err.message
                    : 'Erro ao entrar. Tente novamente.';


                passwordInput.setError(msg);
            }
        },
    });

    // -- Rodapé: link "Esqueci a senha" --
    const footer = document.createElement('p');
    footer.className = 'text-center text-sm text-arena-300 mt-4';
    footer.innerHTML = `
    <a href="#/esqueci-senha" class="text-sangue-500 hover:text-sangue-400 font-medium">
      Esqueci minha senha
    </a>
  `;

    form.appendChild(emailInput.element);
    form.appendChild(passwordInput.element);
    form.appendChild(btnSubmit);
    form.appendChild(footer);

    main.appendChild(header);
    main.appendChild(form);
    app.appendChild(main);
}
// ============================================================
// PÁGINA: Login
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
    <p class="text-arena-500 text-sm">Entre com a sua conta</p>
  `;

    // -- Formulário --
    const form = document.createElement('form');
    form.className = 'flex flex-col gap-4';
    form.noValidate = true;

    console.log('🔍 form criado');

    form.addEventListener('submit', (e) => {
        console.log('🔍 SUBMIT do form disparou — impedindo recarga');
        e.preventDefault();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
    });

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
                navigate('/dashboard');
            } catch (err) {
                const msg =
                    err instanceof ApiError && err.status === 401
                        ? 'Email ou password incorretos'
                        : 'Erro ao entrar. Tente novamente.';
                passwordInput.setError(msg);
            }
        },
    });

    form.appendChild(emailInput.element);
    form.appendChild(passwordInput.element);
    form.appendChild(btnSubmit);

    main.appendChild(header);
    main.appendChild(form);
    app.appendChild(main);
}
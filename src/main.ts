import './style.css';
import { register, startRouter } from './lib/router';
import { LoginPage } from './pages/Login';
import { DashboardPage } from './pages/Dashboard';
import { ForgotPasswordPage } from './pages/ForgotPassword';
import { ResetPasswordPage } from './pages/ResetPassword';

// ============================================
// Registro das rotas
// ============================================

register('/', LoginPage);

// 🚪 Portas abertas para as próximas telas:
register('/dashboard', DashboardPage);
register('/esqueci-senha', ForgotPasswordPage);
register('/reset-senha', ResetPasswordPage);


startRouter();
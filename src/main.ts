import './style.css';
import { register, startRouter } from './lib/router';
import { LoginPage } from './pages/Login';
import { DashboardPage } from './pages/Dashboard';

// ============================================
// Registro das rotas
// ============================================

register('/', LoginPage);

// 🚪 Portas abertas para as próximas telas:
 register('/dashboard', DashboardPage);
// ============================================
// Liga o router
// ============================================

startRouter();
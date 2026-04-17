import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Suspense, lazy, } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './stores/authStore';
import { Layout } from './components/Layout';
import Login from './pages/login';
import { Dashboard } from './pages/Dashboard';
import { WorkerManagement } from './pages/WorkerManagement';
import { CompanyManagement } from './pages/CompanyManagement';
import { JobManagement } from './pages/JobManagement';
import { WalletOverview } from './pages/WalletOverview';
import { Analytics } from './pages/Analytics';
import { Toaster } from '@/components/ui/sonner';
import { BankManagement } from './pages/BankManagement';
import { PaymentManagement } from './pages/PaymentReceipt';
import { PlanManagement } from './pages/PlanManagement';
import { JobAssignmentPage } from './pages/JobAssignment';
import { ThemeProvider } from './hooks/theme-provider';
const UserManagement = lazy(() => import('./pages/UserManagement').then((m) => ({ default: m.UserManagement })));
const routeFallback = (_jsx("div", { className: "flex min-h-[40vh] items-center justify-center text-[#6B82A8]", children: "Loading..." }));
const queryClient = new QueryClient();
function App() {
    return (_jsx(QueryClientProvider, { client: queryClient, children: _jsx(ThemeProvider, { children: _jsxs(Router, { children: [_jsx(Suspense, { fallback: routeFallback, children: _jsx(AppRoutes, {}) }), _jsx(Toaster, {})] }) }) }));
}
function AppRoutes() {
    const { isAuthenticated } = useAuthStore();
    if (!isAuthenticated) {
        return (_jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/login", replace: true }) })] }));
    }
    return (_jsx(Layout, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Dashboard, {}) }), _jsx(Route, { path: "/users", element: _jsx(UserManagement, {}) }), _jsx(Route, { path: "/workers", element: _jsx(WorkerManagement, {}) }), _jsx(Route, { path: "/companies", element: _jsx(CompanyManagement, {}) }), _jsx(Route, { path: "/jobs", element: _jsx(JobManagement, {}) }), _jsx(Route, { path: "/wallet", element: _jsx(WalletOverview, {}) }), _jsx(Route, { path: "/wallet-overview", element: _jsx(WalletOverview, {}) }), _jsx(Route, { path: "/analytics", element: _jsx(Analytics, {}) }), _jsx(Route, { path: "/banks", element: _jsx(BankManagement, {}) }), _jsx(Route, { path: "/payment-receipt", element: _jsx(PaymentManagement, {}) }), _jsx(Route, { path: "/subscription-plan", element: _jsx(PlanManagement, {}) }), _jsx(Route, { path: "/job-assignment", element: _jsx(JobAssignmentPage, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }));
}
export default App;

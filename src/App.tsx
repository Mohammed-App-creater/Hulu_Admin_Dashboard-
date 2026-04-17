import {
  Suspense,
  lazy,
} from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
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

const UserManagement = lazy(() =>
  import('./pages/UserManagement').then((m) => ({ default: m.UserManagement }))
);

const routeFallback = (
  <div className="flex min-h-[40vh] items-center justify-center text-[#6B82A8]">
    Loading...
  </div>
);

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router>
          <Suspense fallback={routeFallback}>
            <AppRoutes />
          </Suspense>
          <Toaster />
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/workers" element={<WorkerManagement />} />
        <Route path="/companies" element={<CompanyManagement />} />
        <Route path="/jobs" element={<JobManagement />} />
        <Route path="/wallet" element={<WalletOverview />} />
        <Route path="/wallet-overview" element={<WalletOverview />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/banks" element={<BankManagement />} />
        <Route path="/payment-receipt" element={<PaymentManagement />} />
        <Route path="/subscription-plan" element={<PlanManagement />} />
        <Route path="/job-assignment" element={<JobAssignmentPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;

import type {
  Job,
  ApiResponse,
  UserFilters,
  JobFilters,
  CreateJobForm,
  UpdateUserForm,
  CompanyFilters,
  CreateCompanyForm,
  WorkerResponse,
  User,
} from '../types';
import { fetchWithAuth } from './fetchWithAuth';

// All API endpoints wrapped with fetchWithAuth
export const api = {
  /** Auth */
  login(email: string, password: string) {
    return fetchWithAuth('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  /** Users */
  getUsers(filters?: UserFilters) {
    const query = filters
      ? '?' +
        new URLSearchParams(
          Object.entries(filters).reduce((acc, [k, v]) => {
            if (v !== undefined && v !== null && v !== '') acc[k] = String(v);
            return acc;
          }, {} as Record<string, string>)
        ).toString()
      : '';
    return fetchWithAuth(`/api/users${query}`);
  },

  getUserById(id: string) {
    return fetchWithAuth(`/api/users/${id}`);
  },

  activateUser(id: string) {
    return fetchWithAuth(`/api/users/${id}/activate`, { method: 'PATCH' });
  },

  deactivateUser(id: string) {
    return fetchWithAuth(`/api/users/${id}/deactivate`, { method: 'PATCH' });
  },

  resetPassword(newPassword: string, id: string) {
    return fetchWithAuth(`/api/users/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });
  },

  forceLogout(id: string) {
    return fetchWithAuth(`/api/users/${id}/force-logout`, { method: 'POST' });
  },

  /** Jobs */
  getJobs(filters?: JobFilters) {
    const query = filters
      ? '?' + new URLSearchParams(filters as any).toString()
      : '';
    return fetchWithAuth(`/api/jobs${query}`);
  },

  getJobById(id: string) {
    return fetchWithAuth(`/api/jobs/${id}`);
  },

  createJob({ data, companyId }: { data: CreateJobForm; companyId: string }) {
    return fetchWithAuth(`/api/jobs/${companyId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateJob(id: string, data: Partial<Job>) {
    return fetchWithAuth(`/api/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  deleteJob(id: string) {
    return fetchWithAuth(`/api/jobs/${id}`, { method: 'DELETE' });
  },

  /** Wallet & Transactions */
  getWallet() {
    return fetchWithAuth('/api/wallets');
  },

  getTransactions() {
    return fetchWithAuth('/api/wallets/transactions');
  },

  getTransactionById(id: string) {
    return fetchWithAuth(`/api/transactions/${id}`);
  },

  adjustWalletBalance(userId: string, amount: number, reason: string) {
    return fetchWithAuth(`/api/wallets/adjust`, {
      method: 'POST',
      body: JSON.stringify({ userId, amount, reason }),
    });
  },

  /** Analytics */
  fetchAnalytics(endpoint: string): Promise<any> {
    return fetchWithAuth(endpoint);
  },

  /** Workers */
  getWorkers() {
    const worker = fetchWithAuth<WorkerResponse>('/api/workers');
    return worker;
  },

  /** Companies */
  getCompanies(params?: { filters?: CompanyFilters }) {
    const query = params?.filters
      ? '?' +
        new URLSearchParams(
          Object.entries(params.filters).reduce((acc, [k, v]) => {
            if (v !== undefined && v !== null) acc[k] = String(v);
            return acc;
          }, {} as Record<string, string>)
        ).toString()
      : '';
    return fetchWithAuth(`/api/company${query}`);
  },

  createCompany(data: CreateCompanyForm) {
    return fetchWithAuth('/api/company/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateCompany(id: string, data: Partial<CreateCompanyForm>) {
    return fetchWithAuth(`/api/company/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  deleteCompany(id: string) {
    return fetchWithAuth(`/api/company/${id}`, { method: 'DELETE' });
  },
};

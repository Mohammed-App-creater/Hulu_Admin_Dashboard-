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
  RegisterWorkerForm,
  WorkerProfile,
  WorkersResponse,
} from '../types';
import { fetchWithAuth } from './fetchWithAuth';

// All API endpoints wrapped with fetchWithAuth
export const api = {
  /** Auth */
  login(email: string, password: string) {
    return fetchWithAuth('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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

  createJob(data: CreateJobForm) {
    console.log('data comapny id', data.companyId);
    const { companyId, ...rest } = data;

    console.log('job post payload', rest);
    return fetchWithAuth(`/api/jobs/${data.companyId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rest),
    });
  },

  updateJob(id: string, data: Partial<Job>) {
    return fetchWithAuth(`/api/jobs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  deleteJob(id: string) {
    return fetchWithAuth(`/api/jobs/${id}`, { method: 'DELETE' });
  },

  /** Wallet & Transactions */
  getWallets() {
    return fetchWithAuth('/api/wallets');
  },

  createWallet(id: string) {
    return fetchWithAuth(`/api/wallets/${id}/create`, {
      method: 'POST',
    });
  },

  getTransactions() {
    return fetchWithAuth('/api/wallets/transactions');
  },

  getTransactionById(id: string) {
    return fetchWithAuth(`/api/transactions/${id}`);
  },

  adjustWalletBalance(userId: string, amount: number, type: string) {
    console.log('payload for the adjust', userId, amount, type);
    return fetchWithAuth(`/api/wallets/${userId}/adjust`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, type }),
    });
  },

  /** Analytics */
  fetchAnalytics(endpoint: string): Promise<any> {
    return fetchWithAuth(endpoint);
  },

  /** Workers */
  getWorkers() {
    const worker = fetchWithAuth<WorkersResponse>('/api/workers');
    return worker;
  },

  createWorker(data: RegisterWorkerForm) {
    return fetchWithAuth('/api/workers/workerRegister', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  getWorker(id: string) {
    return fetchWithAuth<WorkerResponse>(`/api/workers/${id}`);
  },

  updateWorkerApprove(id: string) {
    return fetchWithAuth(`/api/worker/${id}/approve`, {
      method: 'PATCH',
    });
  },

  updateWorkerReject(id: string) {
    return fetchWithAuth(`/api/worker/${id}/reject`, {
      method: 'PATCH',
    });
  },

  updateWorkerProfile(data: WorkerProfile) {
    const { id, ...rest } = data;
    console.log('data update detail', rest, id);

    return fetchWithAuth(`/api/workers/${id}/details`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rest),
    });
  },

  getWorkerCategories() {
    return fetchWithAuth(`/api/workers/categories`);
  },

  getWorkerRoles() {
    return fetchWithAuth('/api/workers/roles');
  },

  getWorkerSpecialities() {
    return fetchWithAuth('/api/workers/specialities');
  },

  getWorkerWorkTypes() {
    return fetchWithAuth('/api/workers/work-types');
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
    console.log('huuhuhuuuu', data);
    return fetchWithAuth('/api/company/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  updateCompany(id: string, data: Partial<CreateCompanyForm>) {
    return fetchWithAuth(`/api/company/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  updateCompanyApprove(id: string) {
    return fetchWithAuth(`/api/company/${id}`, {
      method: 'PATCH',
    });
  },

  updateCompanyReject(id: string) {
    return fetchWithAuth(`/api/company/${id}`, {
      method: 'PATCH',
    });
  },
};

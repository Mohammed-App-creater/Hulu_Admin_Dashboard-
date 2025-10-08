import type {
  Job,
  ApiResponse,
  UserFilters,
  JobFilters,
  CreateJobForm,
  UpdateUserForm,
  CompanyFilters,
  CreateCompanyForm,
  User,
  RegisterWorkerForm,
  WorkerProfile,
  WorkerFilters,
  GenericFilters,
  PaginatedResponse,
  WorkerEntity,
  Company,
  Wallet,
  UnPaginatedResponse,
  ApiWalletResponse,
  Bank,
  CreateBank,
  Payment,
  PaymentForm,
  Plan,
  PlanForm,
  BankFilters,
  PaymentFilters,
  PlanFilters,
  LoginData,
  AssignmentFilters,
  Assignment,
} from '../types';
import { fetchWithAuth } from './fetchWithAuth';

// utils/queryBuilder.ts
export function buildQueryString<T extends GenericFilters>(
  filters?: T
): string {
  if (!filters) return '';

  const params = Object.entries(filters).reduce<Record<string, string>>(
    (acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          acc[key] = value.join(','); // Handle arrays like requiredSkills
        } else {
          // Only convert status, verification, and role to uppercase
          if (['status', 'verification', 'role'].includes(key)) {
            acc[key] = String(value).toUpperCase();
          } else {
            acc[key] = String(value); // Convert to string without uppercase
          }
        }
      }
      return acc;
    },
    {}
  );

  return Object.keys(params).length > 0
    ? `?${new URLSearchParams(params).toString()}`
    : '';
}

// All API endpoints wrapped with fetchWithAuth
export const api = {
  /** Auth */
  login(email: string, password: string): Promise<LoginData> {
    return fetchWithAuth<UnPaginatedResponse<LoginData>>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: email, password }),
    }).then((res) => res.data);
  },

  // status activate and deactivate
  activate(id: string) {
    return fetchWithAuth(`/api/auth/activate/${id}`, { method: 'POST' });
  },

  deactivate(id: string) {
    return fetchWithAuth(`/api/auth/deactivate/${id}`, { method: 'POST' });
  },

  // verifiy approve and reject
  approve(id: string) {
    return fetchWithAuth(`/api/auth/approve/${id}`, { method: 'POST' });
  },

  reject(id: string) {
    return fetchWithAuth(`/api/auth/reject/${id}`, { method: 'POST' });
  },

  /** Users */
  getUsers(filters?: UserFilters) {
    const query = filters ? buildQueryString(filters) : '';
    console.log('filter for user managements', query, filters);
    return fetchWithAuth(`/api/users${query}`);
  },

  getUserById(id: string) {
    return fetchWithAuth(`/api/users/${id}`);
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
    const query = filters ? buildQueryString(filters) : '';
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

  updateJob(id: string, data: Partial<CreateJobForm>) {
    return fetchWithAuth(`/api/jobs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  deleteJob(id: string) {
    return fetchWithAuth(`/api/jobs/${id}`, { method: 'DELETE' });
  },

  assignJob(jobId: string, workerId: string) {
    return fetchWithAuth(`/api/jobs/${jobId}/assign/${workerId}`, {
      method: 'POST',
    });
  },

  // admin assignment approval
  assignApprove(applicationId: string) {
    return fetchWithAuth(`/api/jobs/applications/${applicationId}/accept`, {
      method: 'PATCH',
    });
  },

  assignReject(applicationId: string) {
    return fetchWithAuth(`/api/jobs/applications/${applicationId}/reject`, {
      method: 'PATCH',
    });
  },

  /** Wallet & Transactions */
  getWallets(): Promise<ApiWalletResponse[]> {
    return fetchWithAuth<UnPaginatedResponse<ApiWalletResponse[]>>(
      '/api/wallets'
    ).then((res) => {
      console.log('wallets', res.data);
      return res.data;
    });
  },

  createWallet(id: string) {
    return fetchWithAuth(`/api/wallets/${id}/create`, {
      method: 'POST',
    });
  },

  getTransactions() {
    return fetchWithAuth('/api/wallets/transactions');
  },

  getWalletById(id: string): Promise<Wallet> {
    return fetchWithAuth<UnPaginatedResponse<Wallet>>(
      `/api/wallets/${id}`
    ).then((res) => {
      console.log('wallet by id', res.data);
      return res.data;
    });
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
  getWorkers(filters?: WorkerFilters): Promise<WorkerEntity[]> {
    const query = filters ? buildQueryString(filters) : '';
    return fetchWithAuth<PaginatedResponse<WorkerEntity>>(
      `/api/workers${query}`
    ).then((res) => {
      console.log('workers right from the endpoint', res.data);
      return res.data.items;
    });
  },

  createWorker(data: RegisterWorkerForm) {
    return fetchWithAuth('/api/workers/workerRegister', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  getWorker(id: string) {
    return fetchWithAuth<PaginatedResponse<Worker>>(`/api/workers/${id}`);
  },

  updateWorkerProfile(data: Partial<WorkerProfile>) {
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
  getCompanies(filters?: CompanyFilters): Promise<Company[]> {
    const query = filters ? buildQueryString(filters) : '';
    return fetchWithAuth<PaginatedResponse<Company>>(
      `/api/company${query}`
    ).then((res) => {
      console.log('company from the server', res.data.items);
      return res.data.items;
    });
  },

  createCompany(data: CreateCompanyForm) {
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

  // bank
  getBanks(filters?: BankFilters) {
    const query = filters ? buildQueryString(filters) : '';
    return fetchWithAuth<UnPaginatedResponse<Bank[]>>(
      `/api/banks${query}`
    ).then((res) => {
      console.log('banks form the endpoint', res);
      return res.data;
    });
  },

  getBankById(id: string) {
    return fetchWithAuth<UnPaginatedResponse<Bank>>(`/api/banks/${id}`).then(
      (res) => {
        console.log('banks form the endpoint', res);
        return res.data;
      }
    );
  },

  createBank(data: CreateBank) {
    return fetchWithAuth('/api/banks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  updateBank({ id, data }: { id: string; data: Partial<CreateBank> }) {
    return fetchWithAuth(`/api/banks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  deleteBank(id: string) {
    return fetchWithAuth(`/api/banks/${id}`, {
      method: 'DELETE',
    });
  },

  // payment
  getPayments(filters?: PaymentFilters): Promise<Payment[]> {
    const query = filters ? buildQueryString(filters) : '';
    return fetchWithAuth<UnPaginatedResponse<Payment[]>>(
      `/api/receipts/admin/all${query}`
    ).then((res) => {
      console.log('payment from endpoint', res.data);
      return res.data;
    });
  },

  getPayment(id: string): Promise<Payment> {
    return fetchWithAuth<UnPaginatedResponse<Payment>>(
      `/api/receipts/admin/${id}`
    ).then((res) => {
      console.log('payment from endpoint', res.data);
      return res.data;
    });
  },

  createPayment(data: PaymentForm) {
    return fetchWithAuth('/api/receipts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  approvePayment(id: string) {
    return fetchWithAuth(`/api/receipts/admin/${id}/approve`, {
      method: 'POST',
    });
  },

  rejectPayment({
    id,
    rejectionReason,
  }: {
    id: string;
    rejectionReason: {
      reason: string;
    };
  }) {
    return fetchWithAuth(`/api/receipts/admin/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rejectionReason),
    });
  },

  // plan
  getPlans(filters?: PlanFilters): Promise<Plan[]> {
    const query = filters ? buildQueryString(filters) : '';
    return fetchWithAuth<UnPaginatedResponse<Plan[]>>('/api/plans').then(
      (res) => {
        console.log('plans from endpoint', res.data);
        return res.data;
      }
    );
  },

  getPlan(id: string): Promise<Plan> {
    return fetchWithAuth<UnPaginatedResponse<Plan>>(`/api/plans/${id}`).then(
      (res) => {
        console.log('plans from endpoint', res.data);
        return res.data;
      }
    );
  },

  createPlan(data: PlanForm) {
    return fetchWithAuth('/api/plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  updatePlan(id: string, data: Partial<PlanForm>) {
    console.log('update plan data in api call', data);
    const { featureInput, id: _id, createdAt, updatedAt, ...rest } = data;
    return fetchWithAuth(`/api/plans/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rest),
    });
  },

  deletePlan(id: string) {
    return fetchWithAuth(`/api/plans/${id}`, {
      method: 'DELETE',
    });
  },

  // job assignment
  fetchAssignments(filters?: AssignmentFilters): Promise<Assignment[]> {
    // priority: jobId > companyId > workerId > all
    if (filters?.jobId) {
      return fetchWithAuth<Assignment[]>(
        `/api/jobs/assignments/job/${filters.jobId}`
      );
    } else if (filters?.companyId) {
      return fetchWithAuth<Assignment[]>(
        `/api/jobs/assigned/company/${filters.companyId}`
      );
    } else if (filters?.workerId) {
      return fetchWithAuth<Assignment[]>(
        `/api/jobs/assigned/worker/${filters.workerId}`
      );
    } else {
      // default: all assignments
      const query = buildQueryString(filters);
      const data = fetchWithAuth<Assignment[]>(`/api/jobs/assignments${query}`);
      // console.log('data from the get job assignment', data);
      return data;
    }
  },
};

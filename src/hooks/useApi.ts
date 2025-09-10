import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryKey,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import type {
  UserFilters,
  JobFilters,
  CreateJobForm,
  CompanyFilters,
  CreateCompanyForm,
  ReferralStats,
  RegisterWorkerForm,
  WorkerProfile,
  WorkerFilters,
  WorkerEntity,
  Company,
  BankFilters,
  CreateBank,
  PaymentForm,
} from '../types';
import type { UserStats, JobStats, WalletStats } from '@/types';
import { api } from '@/services/api';

// Query keys
export const queryKeys = {
  users: (filters?: UserFilters, page?: number) => ['users', filters, page],
  user: (id: string) => ['user', id],
  jobs: (filters?: JobFilters) => ['jobs', filters],
  job: (id: string) => ['job', id],
  wallets: () => ['wallet'],
  wallet: (id: string) => ['wallet', id],
  transactions: () => ['transactions'],
  transaction: (id: string) => ['transaction', id],
  companies: (filters?: CompanyFilters) => ['companies', filters],
  company: (id: string) => ['company', id],
  workers: (filters?: WorkerFilters, page?: number) => [
    'workers',
    filters,
    page,
  ],
  worker: (id: string) => ['worker', id],
  banks: (filters: BankFilters) => ['banks', filters],
  bank: (id: string) => ['bank', id],
};

type TimeRange = {
  start?: string;
  end?: string;
};

type HookOptions<TData = any> = {
  onSuccess?: (data: TData) => void;
  onError?: (error: any) => void;
};

// Generic analytics hook
function useAnalytics<T>(
  queryKey: QueryKey,
  endpoint: string,
  timeRange?: TimeRange,
  { onSuccess, onError }: HookOptions<T> = {}
) {
  const params = timeRange
    ? '?' + new URLSearchParams(timeRange as Record<string, string>).toString()
    : '';

  return useQuery<T, Error>({
    queryKey,
    queryFn: () => api.fetchAnalytics(`${endpoint}${params}`),
  });
}

// ------------------ User Hooks ------------------
export const useUsers = (filters?: UserFilters, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.users(filters),
    queryFn: () => api.getUsers(filters),
    ...opts,
  });
};

export const useUser = (id: string, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.user(id),
    queryFn: () => api.getUserById(id),
    enabled: !!id,
    ...opts,
  });
};

// status activate and deactivate for all (user, worker, company)
export const useActivateUser = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.activate(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

export const useDeactivateUser = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.deactivate(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

// verification for all (user, worker, company)
export const useApproveUser = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.approve(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

export const useRejectUser = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.reject(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

export const useResetPassword = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) =>
      api.resetPassword(newPassword, id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success('Password reset successfully');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

export const useForceLogout = (opts: HookOptions = {}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.forceLogout(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      localStorage.removeItem('auth-storage');
      toast.success('User logged out');
      navigate('/login', { replace: true });
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

// ------------------ Job Hooks ------------------
export const useJobs = (filters?: JobFilters, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.jobs(filters),
    queryFn: () => api.getJobs(filters),
    ...opts,
  });
};

export const useJob = (id: string, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.job(id),
    queryFn: () => api.getJobById(id),
    enabled: !!id,
    ...opts,
  });
};

export const useCreateJob = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateJobForm) => api.createJob(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['job'] });
      toast.success('Job Created for successfully!', {
        description: 'The Job has been added to the list.',
      });
      opts.onSuccess?.(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not create Company', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useUpdateJob = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateJobForm> }) =>
      api.updateJob(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['job'] });
      toast.success('Job Updated for successfully!', {
        description: 'The Job has been updated.',
      });
      opts.onSuccess?.(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not create Company', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useDeleteJob = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteJob(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['job'] });
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

// ------------------ Analytics Hooks ------------------
export const useUserAnalytics = (
  timeRange?: TimeRange,
  opts: HookOptions = {}
) => {
  return useAnalytics<UserStats>(
    ['userAnalytics', timeRange],
    '/api/analytics/users',
    timeRange,
    opts
  );
};

export const useActiveJobAnalytics = (
  timeRange?: TimeRange,
  opts: HookOptions = {}
) => {
  return useAnalytics<JobStats>(
    ['activeJobAnalytics', timeRange],
    '/api/analytics/jobs',
    timeRange,
    opts
  );
};

export const useWalletAnalytics = (
  timeRange?: TimeRange,
  opts: HookOptions = {}
) => {
  return useAnalytics<WalletStats>(
    ['walletAnalytics', timeRange],
    '/api/analytics/wallets',
    timeRange,
    opts
  );
};

export const useReferralAnalytics = (
  timeRange?: TimeRange,
  opts: HookOptions = {}
) => {
  return useAnalytics<ReferralStats>(
    ['referralAnalytics', timeRange],
    '/api/analytics/referrals',
    timeRange,
    opts
  );
};

// ------------------ Wallet / Transactions ------------------
export const useWallet = (opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.wallets(),
    queryFn: () => api.getWallets(),
    ...opts,
  });
};

export const useCreateWallet = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.createWallet(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['wallets'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      toast.success('Wallet created successfully!', {
        description: 'Your new wallet is ready and available in your account.',
      });
      opts.onSuccess?.(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Failed to create wallet', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useTransactions = (opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.transactions(),
    queryFn: () => api.getTransactions(),
    ...opts,
  });
};

export const useWalletById = (id: string, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.wallet(id),
    queryFn: () => api.getWalletById(id),
    enabled: !!id,
    ...opts,
  });
};

export const useAdjustWalletBalance = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      amount,
      type,
    }: {
      userId: string;
      amount: number;
      type: string;
    }) => api.adjustWalletBalance(userId, amount, type),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['wallets'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction'] });
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      opts.onError?.(err);
    },
  });
};

// ------------------ Companies ------------------
export const useCompanies = (
  filters?: CompanyFilters,
  opts: HookOptions = {}
) => {
  return useQuery<Company[]>({
    queryKey: queryKeys.companies(filters),
    queryFn: () => api.getCompanies(filters),
    enabled: true,
    ...opts,
  });
};

export const useCreateCompany = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCompanyForm) => api.createCompany(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company registered successfully!', {
        description: 'The company has been added to the list.',
      });
      opts.onSuccess?.(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not create Company', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useUpdateCompantDetail = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateCompanyForm }) =>
      api.updateCompany(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company Updated successfully!', {
        description: 'The company has been updated.',
      });
      opts.onSuccess?.(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not update Company', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useCompanyApprove = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.updateCompanyApprove(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company Approved successfully!', {
        description: 'The company has been approved.',
      });
      opts.onSuccess?.(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not Approve Company', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useCompanyReject = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.updateCompanyReject(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company Rejected successfully!', {
        description: 'The company has been rejected.',
      });
      opts.onSuccess?.(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not Reject Company', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

// ------------------ worker ------------------
// ------------------ Workers ------------------

export const useWorkers = ({
  onSuccess,
  onError,
  filters,
}: {
  onSuccess?: (data: WorkerEntity[]) => void;
  onError?: (error: any) => void;
  filters?: WorkerFilters;
} = {}) => {
  return useQuery<WorkerEntity[]>({
    queryKey: queryKeys.workers(filters ?? {}),
    queryFn: () => api.getWorkers(filters),
    enabled: filters !== undefined,
  });
};

export const useCreateWorker = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RegisterWorkerForm) => api.createWorker(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      queryClient.invalidateQueries({ queryKey: ['worker'] });
      toast.success('Worker registered successfully!', {
        description: 'The Worker has been added to the list.',
      });
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not create Worker', {
          description: error?.message || 'Something went wrong.',
        });
      }
    },
  });
};

export const useWorker = (id: string) => {
  return useQuery({
    queryKey: queryKeys.worker(id),
    queryFn: async () => (await api.getWorker(id)).data,
    enabled: !!id,
  });
};

export const useWorkerCategories = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
} = {}) => {
  return useQuery({
    queryKey: ['workerCategories'],
    queryFn: () => api.getWorkerCategories(),
  });
};

export const useWorkerRoles = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
} = {}) => {
  return useQuery({
    queryKey: ['workerRoles'],
    queryFn: () => api.getWorkerRoles(),
  });
};

export const useWorkerSpecialities = () => {
  return useQuery({
    queryKey: ['workerSpecialities'],
    queryFn: () => api.getWorkerSpecialities(),
  });
};

export const useWorkerWorkType = () => {
  return useQuery({
    queryKey: ['workerWorkTypes'],
    queryFn: () => api.getWorkerWorkTypes(),
  });
};

export const useUpdateWorkerProfile = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
} = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: WorkerProfile) => api.updateWorkerProfile(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      queryClient.invalidateQueries({ queryKey: ['worker'] });
      toast.success('Worker updated successfully!', {
        description: 'The Worker has been updated.',
      });
      if (onSuccess) onSuccess(data);
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not update Worker', {
          description: error?.message || 'Something went wrong.',
        });
      }
      if (onError) onError(error);
    },
  });
};

// banks
export const useBanks = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
} = {}) => {
  return useQuery({
    queryKey: ['Banks'],
    queryFn: () => api.getBanks(),
  });
};

export const useBank = ({
  id,
  onSuccess,
  onError,
}: {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
  id: string;
}) => {
  return useQuery({
    queryKey: queryKeys.bank(id),
    queryFn: () => api.getBankById(id),
    enabled: !!id,
  });
};

export const useCreateBank = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBank) => api.createBank(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      queryClient.invalidateQueries({ queryKey: ['bank'] });
      toast.success('Bank registered successfully!', {
        description: 'The Bank has been added to the list.',
      });
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not create Bank', {
          description: error?.message || 'Something went wrong.',
        });
      }
    },
  });
};

export const useUpdateBank = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateBank }) =>
      api.updateBank({ id, data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      queryClient.invalidateQueries({ queryKey: ['bank'] });
      toast.success('Bank updated successfully!', {
        description: 'The Bank has been updated to the list.',
      });
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not updated Bank', {
          description: error?.message || 'Something went wrong.',
        });
      }
    },
  });
};

export const useDeleteBank = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteBank(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      queryClient.invalidateQueries({ queryKey: ['bank'] });
      toast.success('Bank deleted successfully!', {
        description: 'The Bank has been deleted from the list.',
      });
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not delete Bank', {
          description: error?.message || 'Something went wrong.',
        });
      }
    },
  });
};

// payment
export const usePayments = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
} = {}) => {
  return useQuery({
    queryKey: ['Payments'],
    queryFn: () => api.getPayments(),
  });
};

export const useCreatePayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PaymentForm) => api.createPayment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Payments'] });
      queryClient.invalidateQueries({ queryKey: ['Payment'] });
      toast.success('Payment created successfully!', {
        description: 'The Payment has been added to the list.',
      });
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not create Payment', {
          description: error?.message || 'Something went wrong.',
        });
      }
    },
  });
};

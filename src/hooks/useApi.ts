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
  PaymentFilters,
  PlanFilters,
  PlanForm,
  AssignmentFilters,
} from '../types';
import type { UserStats, JobStats, WalletStats } from '@/types';
import { api } from '@/services/api';

// Query keys (consistent lowercase)
export const queryKeys = {
  users: (filters?: UserFilters, page?: number) => ['users', filters, page],
  user: (id: string) => ['user', id],
  jobs: (filters?: JobFilters) => ['jobs', filters],
  JobAssignments: (filters: AssignmentFilters) => ['jobAssignments', filters],
  job: (id: string) => ['job', id],
  wallets: () => ['wallets'],
  wallet: (id: string) => ['wallet', id],
  transactions: () => ['transactions'],
  transaction: (id: string) => ['transaction', id],
  companies: (filters?: CompanyFilters) => ['companies', filters],
  company: (id: string) => ['company', id],
  workers: (filters?: WorkerFilters) => ['workers', filters],
  worker: (id: string) => ['worker', id],
  banks: (filters?: BankFilters) => ['banks', filters],
  bank: (id: string) => ['bank', id],
  payments: (filters?: PaymentFilters) => ['payments', filters],
  payment: (id: string) => ['payment', id],
  plans: (filters?: PlanFilters) => ['plans', filters],
  plan: (id: string) => ['plan', id],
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
  opts: HookOptions<T> = {}
) {
  const params = timeRange
    ? '?' + new URLSearchParams(timeRange as Record<string, string>).toString()
    : '';

  return useQuery<T, Error>({
    queryKey,
    queryFn: () => api.fetchAnalytics(`${endpoint}${params}`),
    ...opts,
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
      toast.success('User activated successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to activate user', { description: err.message });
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
      toast.success('User deactivated successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to deactivate user', { description: err.message });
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
      toast.success('User approved successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to approve user', { description: err.message });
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
      toast.success('User rejected successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to reject user', { description: err.message });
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
      toast.error('Failed to reset password', { description: err.message });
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
      toast.error('Failed to force logout', { description: err.message });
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
      toast.success('Job created successfully!', {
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
        toast.error('Could not create Job', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useAssignJob = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, workerId }: { jobId: string; workerId: string }) =>
      api.assignJob(jobId, workerId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      toast.success('Job assigned successfully!', {
        description: 'The worker has been assigned to the job.',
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
        toast.error('Could not assign job', {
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
      toast.success('Job updated successfully!', {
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
        toast.error('Could not update Job', {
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
      toast.success('Job deleted successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to delete job', { description: err.message });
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
export const useWallets = (opts: HookOptions = {}) => {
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

export const useWallet = (id: string, opts: HookOptions = {}) => {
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
      toast.success('Wallet balance adjusted successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to adjust wallet balance', {
        description: err.message,
      });
      opts.onError?.(err);
    },
  });
};

// ------------------ Company Hooks ------------------
export const useCompanies = (
  filters?: CompanyFilters,
  opts: HookOptions<Company[]> = {}
) => {
  return useQuery<Company[]>({
    queryKey: queryKeys.companies(filters),
    queryFn: () => api.getCompanies(filters),
    ...opts,
  });
};

// export const useCompany = (id: string, opts: HookOptions = {}) => {
//   return useQuery({
//     queryKey: queryKeys.company(id),
//     queryFn: () => api.getCompanyById(id), // Assuming api has getCompanyById
//     enabled: !!id,
//     ...opts,
//   });
// };

export const useCreateCompany = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCompanyForm) => api.createCompany(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company created successfully!', {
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

export const useUpdateCompany = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateCompanyForm>;
    }) => api.updateCompany(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company updated successfully!', {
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

// export const useDeleteCompany = (opts: HookOptions = {}) => {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: (id: string) => api.deleteCompany(id), // Assuming api has deleteCompany
//     onSuccess: (data) => {
//       queryClient.invalidateQueries({ queryKey: ['companies'] });
//       queryClient.invalidateQueries({ queryKey: ['company'] });
//       toast.success('Company deleted successfully!');
//       opts.onSuccess?.(data);
//     },
//     onError: (err) => {
//       toast.error('Failed to delete company', { description: err.message });
//       opts.onError?.(err);
//     },
//   });
// };

// ------------------ Worker Hooks ------------------
export const useWorkers = (
  filters?: WorkerFilters,
  opts: HookOptions<WorkerEntity[]> = {}
) => {
  return useQuery<WorkerEntity[]>({
    queryKey: queryKeys.workers(filters),
    queryFn: () => api.getWorkers(filters),
    ...opts,
  });
};

export const useWorker = (id: string, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.worker(id),
    queryFn: () => api.getWorker(id),
    enabled: !!id,
    ...opts,
  });
};

export const useCreateWorker = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RegisterWorkerForm) => api.createWorker(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      queryClient.invalidateQueries({ queryKey: ['worker'] });
      toast.success('Worker created successfully!', {
        description: 'The Worker has been added to the list.',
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
        toast.error('Could not create Worker', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useUpdateWorkerProfile = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<WorkerProfile>) => api.updateWorkerProfile(data), // Assuming api has updateWorker
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workers'] });
      queryClient.invalidateQueries({ queryKey: ['worker'] });
      toast.success('Worker updated successfully!', {
        description: 'The Worker has been updated.',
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
        toast.error('Could not update Worker', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

// export const useDeleteWorker = (opts: HookOptions = {}) => {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: (id: string) => api.deleteWorker(id), // Assuming api has deleteWorker
//     onSuccess: (data) => {
//       queryClient.invalidateQueries({ queryKey: ['workers'] });
//       queryClient.invalidateQueries({ queryKey: ['worker'] });
//       toast.success('Worker deleted successfully!');
//       opts.onSuccess?.(data);
//     },
//     onError: (err) => {
//       toast.error('Failed to delete worker', { description: err.message });
//       opts.onError?.(err);
//     },
//   });
// };

export const useWorkerCategories = (opts: HookOptions = {}) => {
  return useQuery({
    queryKey: ['workerCategories'],
    queryFn: () => api.getWorkerCategories(),
    ...opts,
  });
};

export const useWorkerRoles = (opts: HookOptions = {}) => {
  return useQuery({
    queryKey: ['workerRoles'],
    queryFn: () => api.getWorkerRoles(),
    ...opts,
  });
};

export const useWorkerSpecialities = (opts: HookOptions = {}) => {
  return useQuery({
    queryKey: ['workerSpecialities'],
    queryFn: () => api.getWorkerSpecialities(),
    ...opts,
  });
};

export const useWorkerWorkTypes = (opts: HookOptions = {}) => {
  return useQuery({
    queryKey: ['workerWorkTypes'],
    queryFn: () => api.getWorkerWorkTypes(),
    ...opts,
  });
};

// ------------------ Bank Hooks ------------------
export const useBanks = (filters?: BankFilters, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.banks(filters),
    queryFn: () => api.getBanks(filters), // Assuming api.getBanks accepts filters
    ...opts,
  });
};

export const useBank = (id: string, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.bank(id),
    queryFn: () => api.getBankById(id),
    enabled: !!id,
    ...opts,
  });
};

export const useCreateBank = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBank) => api.createBank(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      queryClient.invalidateQueries({ queryKey: ['bank'] });
      toast.success('Bank created successfully!', {
        description: 'The Bank has been added to the list.',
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
        toast.error('Could not create Bank', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useUpdateBank = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateBank> }) =>
      api.updateBank({ id, data }), // Assuming api.updateBank takes id and data
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      queryClient.invalidateQueries({ queryKey: ['bank'] });
      toast.success('Bank updated successfully!', {
        description: 'The Bank has been updated.',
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
        toast.error('Could not update Bank', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useDeleteBank = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteBank(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      queryClient.invalidateQueries({ queryKey: ['bank'] });
      toast.success('Bank deleted successfully!', {
        description: 'The Bank has been deleted from the list.',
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
        toast.error('Could not delete Bank', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

// ------------------ Payment Hooks ------------------
export const usePayments = (
  filters?: PaymentFilters,
  opts: HookOptions = {}
) => {
  return useQuery({
    queryKey: queryKeys.payments(filters),
    queryFn: () => api.getPayments(filters), // Assuming api.getPayments accepts filters
    ...opts,
  });
};

export const usePayment = (id: string, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.payment(id),
    queryFn: () => api.getPayment(id), // Assuming api has getPaymentById
    enabled: !!id,
    ...opts,
  });
};

export const useCreatePayment = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PaymentForm) => api.createPayment(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment'] });
      toast.success('Payment created successfully!', {
        description: 'The Payment has been added to the list.',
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
        toast.error('Could not create Payment', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useApprovePayment = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.approvePayment(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment'] });
      toast.success('Payment approved successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to approve payment', { description: err.message });
      opts.onError?.(err);
    },
  });
};

export const useRejectPayment = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      rejectionReason,
    }: {
      id: string;
      rejectionReason: {
        reason: string;
      };
    }) => api.rejectPayment({ id, rejectionReason }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment'] });
      toast.success('Payment rejected successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to reject payment', { description: err.message });
      opts.onError?.(err);
    },
  });
};

// ------------------ Plan Hooks ------------------
export const usePlans = (filters?: PlanFilters, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.plans(filters),
    queryFn: () => api.getPlans(filters), // Assuming api.getPlans accepts filters
    ...opts,
  });
};

export const usePlan = (id: string, opts: HookOptions = {}) => {
  return useQuery({
    queryKey: queryKeys.plan(id),
    queryFn: () => api.getPlan(id), // Assuming api has getPlanById
    enabled: !!id,
    ...opts,
  });
};

export const useCreatePlan = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PlanForm) => api.createPlan(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['plan'] });
      toast.success('Plan created successfully!', {
        description: 'The Plan has been added to the list.',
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
        toast.error('Could not create Plan', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useUpdatePlan = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PlanForm> }) =>
      api.updatePlan(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['plan'] });
      toast.success('Plan updated successfully!', {
        description: 'The Plan has been updated.',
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
        toast.error('Could not update Plan', {
          description: error?.message || 'Something went wrong.',
        });
      }
      opts.onError?.(error);
    },
  });
};

export const useDeletePlan = (opts: HookOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deletePlan(id), // Assuming api has deletePlan
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['plan'] });
      toast.success('Plan deleted successfully!');
      opts.onSuccess?.(data);
    },
    onError: (err) => {
      toast.error('Failed to delete plan', { description: err.message });
      opts.onError?.(err);
    },
  });
};

// job assignment
export function useJobAssignments(filters?: AssignmentFilters) {
  return useQuery({
    queryKey: ['jobAssignments', filters],
    queryFn: () => api.fetchAssignments(filters),
  });
}

// admin approval
export function useAssignmentApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (applicationId: string) => api.assignApprove(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobAssignments'] });
      queryClient.invalidateQueries({ queryKey: ['jobAssignment'] });
      toast.success('Job Assignment Approved!', {
        description: 'Job Assignment Approved.',
      });
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not approve Job', {
          description: error?.message || 'Something went wrong.',
        });
      }
    },
  });
}

export function useAssignmentRejection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (applicationId: string) => api.assignReject(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobAssignments'] });
      queryClient.invalidateQueries({ queryKey: ['jobAssignment'] });
      toast.success('Job Assignment Rejected!', {
        description: 'Job Assignment Rejected.',
      });
    },
    onError: (error: any) => {
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');
        toast.error('Validation Error', { description: messages });
      } else {
        toast.error('Could not reject Job', {
          description: error?.message || 'Something went wrong.',
        });
      }
    },
  });
}

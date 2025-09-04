import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryKey,
} from '@tanstack/react-query';
import { fetchWithAuth } from '../services/fetchWithAuth';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import type {
  UserFilters,
  JobFilters,
  CreateJobForm,
  CompanyFilters,
  CreateCompanyForm,
  Job,
  ReferralStats,
  Worker,
  RegisterWorkerForm,
  WorkerProfile,
} from '../types';
import type { UserStats, JobStats, WalletStats } from '@/types';
import { api } from '@/services/api';

// Query keys
export const queryKeys = {
  users: (filters?: UserFilters, page?: number) => ['users', filters, page],
  user: (id: string) => ['user', id],
  jobs: (filters?: JobFilters, page?: number) => ['jobs', filters, page],
  job: (id: string) => ['job', id],
  wallet: () => ['wallet'],
  transactions: () => ['transactions'],
  transaction: (id: string) => ['transaction', id],
  companies: (filters?: CompanyFilters) => ['companies', filters],
  company: (id: string) => ['company', id],
  workers: (page?: number) => ['workers', page],
  worker: (id: string) => ['company', id],
};

type TimeRange = {
  start?: string;
  end?: string;
};

// Generic analytics hook
function useAnalytics<T>(
  queryKey: QueryKey,
  endpoint: string,
  timeRange?: TimeRange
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
export const useUsers = (filters?: UserFilters) => {
  return useQuery({
    queryKey: queryKeys.users(filters),
    queryFn: () => api.getUsers(filters),
  });
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: queryKeys.user(id),
    queryFn: () => api.getUserById(id),
    enabled: !!id,
  });
};

export const useActivateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.activateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success('User activated');
    },
  });
};

export const useDeactivateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.deactivateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success('User deactivated');
    },
  });
};

export const useResetPassword = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) =>
      api.resetPassword(newPassword, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success('Password reset successfully');
    },
  });
};

export const useForceLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.forceLogout(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      localStorage.removeItem('auth-storage');
      toast.success('User logged out');
      navigate('/login', { replace: true });
    },
  });
};

// ------------------ Job Hooks ------------------
export const useJobs = (filters?: JobFilters) => {
  return useQuery({
    queryKey: queryKeys.jobs(filters),
    queryFn: () => api.getJobs(filters),
  });
};

export const useJob = (id: string) => {
  return useQuery({
    queryKey: queryKeys.job(id),
    queryFn: () => api.getJobById(id),
    enabled: !!id,
  });
};

export const useCreateJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateJobForm) => api.createJob(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      toast.success('Job Created for successfully!', {
        description: 'The company has been added to the list.',
      });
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
    },
  });
};

export const useUpdateJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) =>
      api.updateJob(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['job'] });
    },
  });
};

export const useDeleteJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteJob(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
  });
};

// ------------------ Analytics Hooks ------------------

// User analytics
export const useUserAnalytics = (timeRange?: TimeRange) => {
  return useAnalytics<UserStats>(
    ['userAnalytics', timeRange],
    '/api/analytics/users',
    timeRange
  );
};

// Active job analytics
export const useActiveJobAnalytics = (timeRange?: TimeRange) => {
  return useAnalytics<JobStats>(
    ['activeJobAnalytics', timeRange],
    '/api/analytics/jobs',
    timeRange
  );
};

// Wallet analytics
export const useWalletAnalytics = (timeRange?: TimeRange) => {
  return useAnalytics<WalletStats>(
    ['walletAnalytics', timeRange],
    '/api/analytics/wallets',
    timeRange
  );
};

// Referral analytics
export const useReferralAnalytics = (timeRange?: TimeRange) => {
  return useAnalytics<ReferralStats>(
    ['referralAnalytics', timeRange],
    '/api/analytics/referrals',
    timeRange
  );
};

// ------------------ Wallet / Transactions ------------------
export const useWallet = () => {
  return useQuery({
    queryKey: queryKeys.wallet(),
    queryFn: () => api.getWallet(),
  });
};

export const useCreateWallet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.createWallet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet() });
      toast.success('Wallet created successfully!', {
        description: 'Your new wallet is ready and available in your account.',
      });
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
    },
  });
};

export const useTransactions = () => {
  return useQuery({
    queryKey: queryKeys.transactions(),
    queryFn: () => api.getTransactions(),
  });
};

export const useTransaction = (id: string) => {
  return useQuery({
    queryKey: queryKeys.transaction(id),
    queryFn: () => api.getTransactionById(id),
    enabled: !!id,
  });
};

export const useAdjustWalletBalance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      amount,
      reason,
    }: {
      userId: string;
      amount: number;
      reason: string;
    }) => api.adjustWalletBalance(userId, amount, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};

// ------------------ Companies ------------------
export const useCompanies = (filters?: CompanyFilters) => {
  return useQuery({
    queryKey: queryKeys.companies(filters),
    queryFn: () => api.getCompanies({ filters }),
  });
};

export const useCreateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCompanyForm) => api.createCompany(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.companies() });
      toast.success('Company registered successfully!', {
        description: 'The company has been added to the list.',
      });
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
    },
  });
};

// ------------------ worker ------------------

export const useWorkers = () => {
  return useQuery({
    queryKey: queryKeys.workers(),
    queryFn: async () => (await api.getWorkers()).data,
  });
};

export const useCreateWorker = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RegisterWorkerForm) => api.createWorker(data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workers() });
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
    queryKey: queryKeys.workers(),
    queryFn: async () => (await api.getWorker(id)).data,
  });
};
export const useWorkerCategories = () => {
  return useQuery({
    queryKey: ['workerCategories'],
    queryFn: () => api.getWorkerCategories(),
  });
};

export const useWorkerRoles = () => {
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

export const useUpdateWorkerProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: WorkerProfile) => api.updateWorkerProfile(data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workers() });
      toast.success('Worker updated successfully!', {
        description: 'The Worker has been updated.',
      });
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
    },
  });
};

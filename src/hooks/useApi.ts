import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryKey,
} from '@tanstack/react-query';
import { api } from '../services/api';
import type {
  UserFilters,
  JobFilters,
  TransactionFilters,
  CreateJobForm,
  UpdateUserForm,
  CompanyFilters,
  CreateCompanyForm,
} from '../types';

import { useNavigate } from 'react-router-dom';
import { use } from 'react';
import { toast } from 'sonner';

// Query keys
export const queryKeys = {
  users: (filters?: UserFilters, page?: number) => ['users', filters, page],
  user: (id: string) => ['user', id],
  jobs: (filters?: JobFilters, page?: number) => ['jobs', filters, page],
  job: (id: string) => ['job', id],
  wallet: () => ['wallet'],
  transactions: () => ['transactions'],
  transaction: (id: string) => ['transaction', id],
  userAnalytics: (timeRange?: { start: string; end: string }) => [
    'userAnalytics',
    timeRange,
  ],
  activeJobAnalytics: (timeRange?: { start: string; end: string }) => [
    'activeJobAnalytics',
    timeRange,
  ],
  referralAnalytics: (timeRange?: { start: string; end: string }) => [
    'referralAnalytics',
    timeRange,
  ],
  walletAnalytics: (timeRange?: { start: string; end: string }) => [
    'walletAnalytics',
    timeRange,
  ],
  workers: (page?: number) => ['workers', page],
  companies: (filters?: CompanyFilters) => ['companies', filters],
  company: (id: string) => ['company', id],
};

// User hooks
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

// activate user
export const useActivateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.activateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// deactivate user
export const useDeactivateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.deactivateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// export const useApproveUser = () => {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: (id: string) => api.approveUser(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['users'] });
//       queryClient.invalidateQueries({ queryKey: ['user'] });
//     },
//   });
// };

// export const useRejectUser = () => {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: ({ id, reason }: { id: string; reason: string }) =>
//       api.rejectUser(id, reason),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['users'] });
//       queryClient.invalidateQueries({ queryKey: ['user'] });
//     },
//   });
// };

export const useResetPassword = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ newPassword, id }: { newPassword: string; id: string }) =>
      api.resetPassword(newPassword, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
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
      navigate('/login', { replace: true });
    },
  });
};

// Job hooks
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
};

export const useTransactions = (filters?: any, page = 1, limit = 10) => {
  return useQuery({
    queryKey: queryKeys.wallet(),
    queryFn: () => api.getTransactions(),
  });
};

// Transaction hooks
export const useWallet = () => {
  return useQuery({
    queryKey: queryKeys.wallet(),
    queryFn: () => api.getWallet(),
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
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};

// Analytics hooks
function useAnalytics(queryKey: QueryKey, endpoint: string) {
  return useQuery({
    queryKey,
    queryFn: () => api.fetchAnalytics(endpoint),
  });
}

// user analytics
export const useUserAnalytics = (timeRange?: {
  start: string;
  end: string;
}) => {
  return useAnalytics(
    queryKeys.userAnalytics(timeRange),
    '/api/analytics/users'
  );
};

// active job analytics
export const useActiveJobAnalytics = (timeRange?: {
  start: string;
  end: string;
}) => {
  return useAnalytics(
    queryKeys.activeJobAnalytics(timeRange),
    '/api/analytics/jobs'
  );
};

// wallet analytics
export const useWalletAnalytics = (timeRange?: {
  start: string;
  end: string;
}) => {
  return useAnalytics(
    queryKeys.walletAnalytics(timeRange),
    '/api/analytics/wallets'
  );
};

// referral analytics
export const useReferralAnalytics = (timeRange?: {
  start: string;
  end: string;
}) => {
  return useAnalytics(
    queryKeys.referralAnalytics(timeRange),
    '/api/analytics/referrals'
  );
};

// Worker hooks
export const useWorkers = () => {
  return useQuery({
    queryKey: queryKeys.workers(),
    queryFn: () => api.getWorkers(),
  });
};

// company

// get company
export const useCompanies = (params?: { filters?: CompanyFilters }) => {
  return useQuery({
    queryKey: queryKeys.companies(params?.filters),
    queryFn: () => api.getCompanies(params),
  });
};

//  Create a company
export const useCreateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCompanyForm) => api.createCompany(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.companies() });
      toast('Company created', {
        description: data.message,
      });
    },
    onError: (error: any) => {
      console.log('errors', error, error.message, error.errors);
      if (error?.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join('\n');

        toast('Validation Error', {
          description: messages,
        });
      } else {
        const message =
          error?.message || 'Something went wrong. Please try again.';
        toast('Could not create Company', {
          description: message,
        });
      }
    },
  });
};

// Update a company
// export const useEditCompany = () => {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: (data: UpdateCompanyForm & { id: string }) =>
//       api.updateCompany(data.id, data),
//     onSuccess: (_, { id }) => {
//       // Invalidate both list + single company
//       queryClient.invalidateQueries({ queryKey: queryKeys.companies() });
//       queryClient.invalidateQueries({ queryKey: queryKeys.company(id) });
//     },
//   });
// };

// Delete a company
// export const useDeleteCompany = () => {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: (id: string) => api.deleteCompany(id),
//     onSuccess: (_, id) => {
//       queryClient.invalidateQueries({ queryKey: queryKeys.companies() });
//       queryClient.invalidateQueries({ queryKey: queryKeys.company(id) });
//     },
//   })};

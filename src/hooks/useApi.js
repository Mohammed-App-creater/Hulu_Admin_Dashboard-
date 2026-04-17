import { useQuery, useMutation, useQueryClient, } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
// Query keys (consistent lowercase)
export const queryKeys = {
    users: (filters, page) => ['users', filters, page],
    user: (id) => ['user', id],
    jobs: (filters) => ['jobs', filters],
    JobAssignments: (filters) => ['jobAssignments', filters],
    job: (id) => ['job', id],
    wallets: () => ['wallets'],
    wallet: (id) => ['wallet', id],
    transactions: () => ['transactions'],
    transaction: (id) => ['transaction', id],
    companies: (filters) => ['companies', filters],
    company: (id) => ['company', id],
    workers: (filters) => ['workers', filters],
    worker: (id) => ['worker', id],
    banks: (filters) => ['banks', filters],
    bank: (id) => ['bank', id],
    payments: (filters) => ['payments', filters],
    payment: (id) => ['payment', id],
    plans: (filters) => ['plans', filters],
    plan: (id) => ['plan', id],
};
// Generic analytics hook
function useAnalytics(queryKey, endpoint, timeRange, opts = {}) {
    const params = timeRange
        ? '?' + new URLSearchParams(timeRange).toString()
        : '';
    return useQuery({
        queryKey,
        queryFn: () => api.fetchAnalytics(`${endpoint}${params}`),
        ...opts,
    });
}
// ------------------ User Hooks ------------------
export const useUsers = (filters, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.users(filters),
        queryFn: () => api.getUsers(filters),
        ...opts,
    });
};
export const useUser = (id, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.user(id),
        queryFn: () => api.getUserById(id),
        enabled: !!id,
        ...opts,
    });
};
// status activate and deactivate for all (user, worker, company)
export const useActivateUser = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id }) => api.activate(id),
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
export const useDeactivateUser = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id }) => api.deactivate(id),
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
export const useApproveUser = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id }) => api.approve(id),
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
export const useRejectUser = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id }) => api.reject(id),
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
export const useResetPassword = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, newPassword }) => api.resetPassword(newPassword, id),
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
export const useForceLogout = (opts = {}) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id }) => api.forceLogout(id),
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
export const useJobs = (filters, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.jobs(filters),
        queryFn: () => api.getJobs(filters),
        ...opts,
    });
};
export const useJob = (id, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.job(id),
        queryFn: () => api.getJobById(id),
        enabled: !!id,
        ...opts,
    });
};
export const useCreateJob = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => api.createJob(data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            queryClient.invalidateQueries({ queryKey: ['job'] });
            toast.success('Job created successfully!', {
                description: 'The Job has been added to the list.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not create Job', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useAssignJob = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ jobId, workerId }) => api.assignJob(jobId, workerId),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            queryClient.invalidateQueries({ queryKey: ['workers'] });
            toast.success('Job assigned successfully!', {
                description: 'The worker has been assigned to the job.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not assign job', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useUpdateJob = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => api.updateJob(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            queryClient.invalidateQueries({ queryKey: ['job'] });
            toast.success('Job updated successfully!', {
                description: 'The Job has been updated.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not update Job', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useDeleteJob = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => api.deleteJob(id),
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
export const useUserAnalytics = (timeRange, opts = {}) => {
    return useAnalytics(['userAnalytics', timeRange], '/api/analytics/users', timeRange, opts);
};
export const useActiveJobAnalytics = (timeRange, opts = {}) => {
    return useAnalytics(['activeJobAnalytics', timeRange], '/api/analytics/jobs', timeRange, opts);
};
export const useWalletAnalytics = (timeRange, opts = {}) => {
    return useAnalytics(['walletAnalytics', timeRange], '/api/analytics/wallets', timeRange, opts);
};
export const useReferralAnalytics = (timeRange, opts = {}) => {
    return useAnalytics(['referralAnalytics', timeRange], '/api/analytics/referrals', timeRange, opts);
};
// ------------------ Wallet / Transactions ------------------
export const useWallets = (opts = {}) => {
    return useQuery({
        queryKey: queryKeys.wallets(),
        queryFn: () => api.getWallets(),
        ...opts,
    });
};
export const useCreateWallet = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => api.createWallet(id),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['wallets'] });
            queryClient.invalidateQueries({ queryKey: ['wallet'] });
            toast.success('Wallet created successfully!', {
                description: 'Your new wallet is ready and available in your account.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Failed to create wallet', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useTransactions = (opts = {}) => {
    return useQuery({
        queryKey: queryKeys.transactions(),
        queryFn: () => api.getTransactions(),
        ...opts,
    });
};
export const useWallet = (id, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.wallet(id),
        queryFn: () => api.getWalletById(id),
        enabled: !!id,
        ...opts,
    });
};
export const useAdjustWalletBalance = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ userId, amount, type, }) => api.adjustWalletBalance(userId, amount, type),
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
export const useCompanies = (filters, opts = {}) => {
    return useQuery({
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
export const useCreateCompany = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => api.createCompany(data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['companies'] });
            queryClient.invalidateQueries({ queryKey: ['company'] });
            toast.success('Company created successfully!', {
                description: 'The company has been added to the list.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not create Company', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useUpdateCompany = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data, }) => api.updateCompany(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['companies'] });
            queryClient.invalidateQueries({ queryKey: ['company'] });
            toast.success('Company updated successfully!', {
                description: 'The company has been updated.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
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
export const useWorkers = (filters, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.workers(filters),
        queryFn: () => api.getWorkers(filters),
        ...opts,
    });
};
export const useWorker = (id, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.worker(id),
        queryFn: () => api.getWorker(id),
        enabled: !!id,
        ...opts,
    });
};
export const useCreateWorker = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => api.createWorker(data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['workers'] });
            queryClient.invalidateQueries({ queryKey: ['worker'] });
            toast.success('Worker created successfully!', {
                description: 'The Worker has been added to the list.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not create Worker', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useUpdateWorkerProfile = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => api.updateWorkerProfile(data), // Assuming api has updateWorker
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['workers'] });
            queryClient.invalidateQueries({ queryKey: ['worker'] });
            toast.success('Worker updated successfully!', {
                description: 'The Worker has been updated.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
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
export const useWorkerCategories = (opts = {}) => {
    return useQuery({
        queryKey: ['workerCategories'],
        queryFn: () => api.getWorkerCategories(),
        ...opts,
    });
};
export const useWorkerRoles = (opts = {}) => {
    return useQuery({
        queryKey: ['workerRoles'],
        queryFn: () => api.getWorkerRoles(),
        ...opts,
    });
};
export const useWorkerSpecialities = (opts = {}) => {
    return useQuery({
        queryKey: ['workerSpecialities'],
        queryFn: () => api.getWorkerSpecialities(),
        ...opts,
    });
};
export const useWorkerWorkTypes = (opts = {}) => {
    return useQuery({
        queryKey: ['workerWorkTypes'],
        queryFn: () => api.getWorkerWorkTypes(),
        ...opts,
    });
};
// ------------------ Bank Hooks ------------------
export const useBanks = (filters, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.banks(filters),
        queryFn: () => api.getBanks(filters), // Assuming api.getBanks accepts filters
        ...opts,
    });
};
export const useBank = (id, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.bank(id),
        queryFn: () => api.getBankById(id),
        enabled: !!id,
        ...opts,
    });
};
export const useCreateBank = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => api.createBank(data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['banks'] });
            queryClient.invalidateQueries({ queryKey: ['bank'] });
            toast.success('Bank created successfully!', {
                description: 'The Bank has been added to the list.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not create Bank', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useUpdateBank = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => api.updateBank({ id, data }), // Assuming api.updateBank takes id and data
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['banks'] });
            queryClient.invalidateQueries({ queryKey: ['bank'] });
            toast.success('Bank updated successfully!', {
                description: 'The Bank has been updated.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not update Bank', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useDeleteBank = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => api.deleteBank(id),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['banks'] });
            queryClient.invalidateQueries({ queryKey: ['bank'] });
            toast.success('Bank deleted successfully!', {
                description: 'The Bank has been deleted from the list.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not delete Bank', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
// ------------------ Payment Hooks ------------------
export const usePayments = (filters, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.payments(filters),
        queryFn: () => api.getPayments(filters), // Assuming api.getPayments accepts filters
        ...opts,
    });
};
export const usePayment = (id, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.payment(id),
        queryFn: () => api.getPayment(id), // Assuming api has getPaymentById
        enabled: !!id,
        ...opts,
    });
};
export const useCreatePayment = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => api.createPayment(data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['payments'] });
            queryClient.invalidateQueries({ queryKey: ['payment'] });
            toast.success('Payment created successfully!', {
                description: 'The Payment has been added to the list.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not create Payment', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useApprovePayment = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id }) => api.approvePayment(id),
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
export const useRejectPayment = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, rejectionReason, }) => api.rejectPayment({ id, rejectionReason }),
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
export const usePlans = (filters, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.plans(filters),
        queryFn: () => api.getPlans(filters), // Assuming api.getPlans accepts filters
        ...opts,
    });
};
export const usePlan = (id, opts = {}) => {
    return useQuery({
        queryKey: queryKeys.plan(id),
        queryFn: () => api.getPlan(id), // Assuming api has getPlanById
        enabled: !!id,
        ...opts,
    });
};
export const useCreatePlan = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => api.createPlan(data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['plans'] });
            queryClient.invalidateQueries({ queryKey: ['plan'] });
            toast.success('Plan created successfully!', {
                description: 'The Plan has been added to the list.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not create Plan', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useUpdatePlan = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => api.updatePlan(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['plans'] });
            queryClient.invalidateQueries({ queryKey: ['plan'] });
            toast.success('Plan updated successfully!', {
                description: 'The Plan has been updated.',
            });
            opts.onSuccess?.(data);
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not update Plan', {
                    description: error?.message || 'Something went wrong.',
                });
            }
            opts.onError?.(error);
        },
    });
};
export const useDeletePlan = (opts = {}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => api.deletePlan(id), // Assuming api has deletePlan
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
export function useJobAssignments(filters) {
    return useQuery({
        queryKey: ['jobAssignments', filters],
        queryFn: () => api.fetchAssignments(filters),
    });
}
// admin approval
export function useAssignmentApproval() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (applicationId) => api.assignApprove(applicationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobAssignments'] });
            queryClient.invalidateQueries({ queryKey: ['jobAssignment'] });
            toast.success('Job Assignment Approved!', {
                description: 'Job Assignment Approved.',
            });
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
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
        mutationFn: (applicationId) => api.assignReject(applicationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobAssignments'] });
            queryClient.invalidateQueries({ queryKey: ['jobAssignment'] });
            toast.success('Job Assignment Rejected!', {
                description: 'Job Assignment Rejected.',
            });
        },
        onError: (error) => {
            if (error?.errors) {
                const messages = error.errors
                    .map((e) => `${e.path}: ${e.message}`)
                    .join('\n');
                toast.error('Validation Error', { description: messages });
            }
            else {
                toast.error('Could not reject Job', {
                    description: error?.message || 'Something went wrong.',
                });
            }
        },
    });
}

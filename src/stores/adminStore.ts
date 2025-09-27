import { create } from 'zustand';
import type {
  User,
  Job,
  Company,
  Transaction,
  UserFilters,
  JobFilters,
  TransactionFilters,
  WorkerFilters,
  WorkerEntity,
  CompanyFilters,
  AssignmentFilters,
} from '../types';

interface AdminState {
  // Selected entities
  selectedUser: User | null;
  selectedJob: Job | null;
  selectedCompany: Company | null;
  selectedWorker: WorkerEntity | null;
  selectedTransaction: Transaction | null;
  companies: Company[] | null;

  // Filters
  userFilters: UserFilters;
  jobFilters: JobFilters;
  transactionFilters: TransactionFilters;
  workerFilters: WorkerFilters;
  companyFilters: CompanyFilters;
  assignmentFilters: AssignmentFilters;

  // UI state
  sidebarOpen: boolean;
  currentPage: string;

  // Actions
  setSelectedUser: (user: User | null) => void;
  setSelectedJob: (job: Job | null) => void;
  setSelectedCompany: (company: Company | null) => void;
  setSelectedWorker: (worker: WorkerEntity | null) => void;
  setSelectedTransaction: (transaction: Transaction | null) => void;
  setUserFilters: (filters: UserFilters) => void;
  setJobFilters: (filters: JobFilters) => void;
  setWorkerFilters: (filters: WorkerFilters) => void;
  setAssignmentFilters: (filters: AssignmentFilters) => void;
  setCompanyFilters: (filters: CompanyFilters) => void;
  setTransactionFilters: (filters: TransactionFilters) => void;
  setSidebarOpen: (open: boolean) => void;
  setCurrentPage: (page: string) => void;
  clearSelections: () => void;
  setCompanies: (companies: Company[] | null) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  // Initial state
  selectedUser: null,
  selectedJob: null,
  selectedCompany: null,
  selectedWorker: null,
  selectedTransaction: null,
  userFilters: {},
  jobFilters: {},
  workerFilters: {},
  assignmentFilters: {},
  companyFilters: {},
  transactionFilters: {},
  sidebarOpen: true,
  currentPage: 'dashboard',
  companies: null,

  // Actions
  setSelectedUser: (user) => set({ selectedUser: user }),
  setSelectedJob: (job) => set({ selectedJob: job }),
  setSelectedCompany: (company) => set({ selectedCompany: company }),
  setSelectedWorker: (worker) => set({ selectedWorker: worker }),
  setSelectedTransaction: (transaction) =>
    set({ selectedTransaction: transaction }),
  setUserFilters: (filters) => set({ userFilters: filters }),
  setJobFilters: (filters) => set({ jobFilters: filters }),
  setAssignmentFilters: (filters) => set({ assignmentFilters: filters }),
  setWorkerFilters: (filters) => set({ workerFilters: filters }),
  setCompanyFilters: (filters) => set({ companyFilters: filters }),
  setTransactionFilters: (filters) => set({ transactionFilters: filters }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setCurrentPage: (page) => set({ currentPage: page }),
  clearSelections: () =>
    set({
      selectedUser: null,
      selectedJob: null,
      selectedCompany: null,
      selectedTransaction: null,
    }),
  setCompanies: (companies) => set({ companies: companies }),
}));

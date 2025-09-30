// Base types
export type UserRole = 'ADMIN' | 'WORKER' | 'COMPANY' | 'USER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING';
export type VerificationStatus = 'APPROVED' | 'PENDING' | 'Rejected';

export type JobStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING' | string;
export type JobType = 'Part-time' | 'Full-time';
export type ApplicationStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'withdrawn';
export type TransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'payment'
  | 'refund'
  | 'referral_bonus'
  | 'fee';
export type TransactionStatus =
  | 'pending'
  | 'completed'
  | 'failed'
  | 'cancelled';

// types.ts (or wherever you keep your types)
export type GenericFilters = Record<
  string,
  string | number | string[] | boolean | undefined
>;

// User Management Types
export interface User {
  id: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  verification: VerificationStatus;
  referralCode: string;
  referredBy?: string;
  createdAt: string;
  fullName?: string;
  location?: string;
  updatedAt?: string;
  // lastName: string;

  // lastLogin?: string;
  // profileImage?: string;
  // phone?: string;
  // address?: Address;
  // wallet: Wallet;
}
export interface LoginData {
  token: string;
  user: User;
}
export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

// Worker Management Types
export interface WorkerEntity {
  id: string;
  professionalRole: string | null;
  profilePhoto: string | null;
  skills: string[];
  experience: string;
  nationalIdUrl: string | null;
  portfolio: string[];

  availability: {
    days: {
      monday: boolean;
      tuesday: boolean;
      wednesday: boolean;
      thursday: boolean;
      friday: boolean;
      saturday: boolean;
      sunday: boolean;
      [key: string]: boolean;
    };
    time: string[]; // ["morning", "afternoon"]
  };

  badges: string[];

  categoryId: string | null;
  category: {
    id: string;
    name: string;
  } | null;

  roleId: string | null;
  Role: {
    id: string;
    name: string;
  }; // if backend sends it as a field

  specialities: {
    workerId: string;
    specialityId: string;
    speciality: {
      id: string;
      name: string;
      description: string;
      roleId: string;
    };
  }[];

  workTypes: {
    workerId: string;
    workTypeId: string;
    workType: {
      id: string;
      name: string;
      description: string;
      specialityId: string;
    };
  }[];

  userId: string;
  user: User;

  _count?: {
    applications: number;
    reviews: number;
  };
}

export interface WorkerProfile {
  skills: string[];
  portfolio: string[];
  availability: {
    days: {
      monday: boolean;
      tuesday: boolean;
      wednesday: boolean;
      thursday: boolean;
      friday: boolean;
      saturday: boolean;
      sunday: boolean;
    };
    time: string[]; // e.g. ["morning", "afternoon", "evening"]
  };
  category: string;
  professionalRole: string;
  experience: string;
  id: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience: number;
  verified: boolean;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  description: string;
  skills: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  status: VerificationStatus;
  documentUrl?: string;
}

export interface Portfolio {
  id: string;
  title: string;
  description: string;
  images: string[];
  projectUrl?: string;
  skills: string[];
  completionDate: string;
  status: VerificationStatus;
}

export interface Availability {
  isAvailable: boolean;
  hoursPerWeek: number;
  timezone: string;
  workingHours: {
    start: string;
    end: string;
  };
  availableDays: string[];
}

// Company Management Types
export type Company = {
  id: string;
  userId: string;
  companyLogo: string;
  businessLocation: string;
  verificationDocuments: string[];
  user: User;
  jobs: Job[];
};

export type PaginatedCompanies = {
  data: Company[];
  pagination: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
};

// export interface VerificationDocument {
//   id: string;
//   type:
//     | 'business_license'
//     | 'tax_certificate'
//     | 'incorporation_certificate'
//     | 'other';
//   name: string;
//   documentUrl: string;
//   uploadDate: string;
//   status: VerificationStatus;
//   reviewNotes?: string;
// }

// Job Management Types
export interface Job {
  id: string;
  title: string;
  description: string;
  additionalInfo?: string;
  startDate: string;
  duration: string;
  jobLocation: string;
  jobType: JobType; // e.g., Part-time, Full-time
  numbersNeedWorker: number;
  payRate: number;
  requiredSkills: string[];
  status: JobStatus; // ACTIVE, INACTIVE
  company: Company;
  applications: Application[];
  companyId: string;
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  workerId: string;
  status: string; // e.g., PENDING, APPROVED, REJECTED
  acceptedAssignment: string;
  adminApproved: string;
  appliedAt: string;
  worker: WorkerEntity;
}

export interface JobLocation {
  type: 'remote' | 'onsite' | 'hybrid';
  address?: Address;
  timezone?: string;
}

export interface PayRate {
  type: 'hourly' | 'fixed' | 'milestone';
  amount: number;
  currency: string;
  range?: {
    min: number;
    max: number;
  };
}

export type ApiWalletResponse = {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    passwordHash: string;
    location: string;
    role: 'WORKER' | 'EMPLOYER' | string;
    status: 'ACTIVE' | 'INACTIVE' | string;
    verification: 'APPROVED' | 'PENDING' | 'REJECTED' | string;
    referralCode: string;
    referredBy: string | null;
    createdAt: string;
    updatedAt: string;
    tokenVersion: number;
  };
  transactions: Transaction[];
};

// Wallet & Transaction Types
export interface Transaction {
  id: string;
  walletId: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER' | string; // you can extend with other types if needed
  amount: number;
  createdAt: string; // ISO date string
  paymentReceiptId?: string | null;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  completedAt?: string;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    passwordHash: string;
    location: string;
    role: 'WORKER' | 'EMPLOYER' | string;
    status: 'ACTIVE' | 'INACTIVE' | string;
    verification: 'APPROVED' | 'PENDING' | 'REJECTED' | string;
    referralCode: string;
    referredBy: string | null;
    createdAt: string; // ISO date string
    updatedAt: string; // ISO date string
    tokenVersion: number;
  };
  transactions: Transaction[];
}

// wallets

export interface PaymentMethod {
  id: string;
  userId: string;
  type: 'bank_account' | 'paypal' | 'stripe' | 'crypto';
  details: Record<string, any>;
  isDefault: boolean;
  isVerified: boolean;
  createdAt: string;
}

// Analytics & Reporting Types
// export interface Analytics {
//   overview: OverviewStats;
//   userStats: UserStats;
//   jobStats: JobStats;
//   walletStats: WalletStats;
//   referralStats: ReferralStats;
//   timeRange: {
//     start: string;
//     end: string;
//   };
// }

// export interface OverviewStats {
//   totalUsers: number;
//   totalWallets: number;
//   totalWorkers: number;
//   totalCompanies: number;
//   totalJobs: number;
//   activeJobs: number;
//   completedJobs: number;
//   totalTransactions: number;
//   totalRevenue: number;
//   totalReferrals: number;
// }

export interface UserStats {
  ADMIN: number;
  WORKER: number;
  COMPANY: number;
  OWNER: number;
  BROKER: number;
}

export interface JobStats {
  totalJobs: number;
  completedJobs: number;
  inProgressJobs: number;
  activeJobs: number;
  // jobsPosted: number;
  // jobsCompleted: number;
  // averageJobValue: number;
  // jobsByCategory: Record<string, number>;
  // jobsByStatus: Record<JobStatus, number>;
  // jobCompletionRate: number;
  // averageTimeToComplete: number;
}

export interface WalletStats {
  totalBalance: number;
  transactionCounts: {
    DEPOSIT: number;
    WITHDRAWAL: number;
    REFERAL_REWARD: number;
  };
  // totalTransactionVolume: number;
  // averageTransactionValue: number;
  // transactionsByType: Record<TransactionType, number>;
  // revenueGrowth: ChartData[];
  // topSpenders: UserSpendingData[];
}

export interface ReferralStats {
  totalReferrals: number;
  successfulReferrals: number;
  referralConversionRate: number;
  totalReferralRewards: number;
  topReferrers: ReferralData[];
}

export interface ChartData {
  date: string;
  value: number;
  label?: string;
}

export interface ReferralData {
  userId: string;
  userName: string;
  referralCount: number;
  successfulReferrals: number;
  totalRewards: number;
}

export interface UserSpendingData {
  userId: string;
  userName: string;
  totalSpent: number;
  transactionCount: number;
  averageTransaction: number;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  message?: string;
  data: {
    items: T[];
    meta: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface UnPaginatedResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// Notifications
export type NotificationType =
  | 'INFO'
  | 'SUCCESS'
  | 'WARNING'
  | 'ERROR'
  | string;

export interface NotificationEntity {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string; // ISO date
  metadata?: Record<string, any>;
}

export interface NotificationStreamEvent {
  event: 'notification' | 'ping' | string;
  data: NotificationEntity;
}

// Filter and Search Types
export interface UserFilters extends GenericFilters {
  eamil?: string;
  role?: UserRole;
  status?: UserStatus;
  verification?: VerificationStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export interface WorkerFilters extends GenericFilters {
  categoryId?: string;
  roleId?: string;
  specialtyId?: string;
  workTypeId?: string;
  title?: string;
  jobLocation?: string;
  payRate?: number;
  jobType?: string;
  startDate?: string; // ISO date string
  requiredSkills?: string[]; // array of strings
}

export interface JobFilters extends GenericFilters {
  status?: JobStatus;
  jobLocation?: string;
  requiredSkill?: string;
  companyId?: string;
  startDate?: string;
  duration?: string;
}

// assignment filter
export interface AssignmentFilters extends GenericFilters {
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  jobId?: string;
  companyId?: string;
  workerId?: string;
  assignedAt?: string;
}

export interface Assignment {
  id: string;
  workerId: string;
  jobId: string;
  adminApproved: 'PENDING' | 'APPROVED' | 'REJECTED';
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  acceptedAssignment: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  appliedAt: string; // ISO date string
  job: Job;
  worker: WorkerEntity;
}

export interface CompanyFilters extends GenericFilters {
  q?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'REJECTED';
  verification?: 'PENDING' | 'APPROVED' | 'REJECTED';
  location?: string;
  minJobs?: number;
  maxJobs?: number;
  jobStatus?: string;
  jobCategory?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'jobsCount' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export interface TransactionFilters {
  type?: TransactionType[];
  status?: TransactionStatus[];
  dateRange?: {
    start: string;
    end: string;
  };
  amountRange?: {
    min: number;
    max: number;
  };
  userId?: string;
  search?: string;
}

// Form Types
export interface CreateJobForm {
  title: string;
  description: string;
  requiredSkills: string[];
  jobLocation: string;
  payRate: number;
  jobType: string;
  startDate: string;
  duration: string;
  numbersNeedWorker: number;
  additionalInfo: string;
  companyId?: string;
  status?: string;
}

export interface CreateCompanyForm {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  location?: string;
  businessLocation?: string;
  // Store uploaded URLs after submission
  companyLogo?: string;
  verificationDocuments?: string[];

  // store files separately for upload
  companyLogoFile?: File | null;
  verificationFiles?: File[];
}

export interface EditCompanyForm {
  companyLogo?: string;
  businessLocation?: string;
  verificationDocuments?: string[];
}

export interface UpdateUserForm {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: UserStatus;
  role?: UserRole;
}

// woker aviability
export interface DaysAvailability {
  days: {
    monday: boolean;
    tuesday: boolean;
    wednesday: boolean;
    thursday: boolean;
    friday: boolean;
    saturday: boolean;
    sunday: boolean;
  };
  time: string[];
}

// worker rigester
export interface RegisterWorkerForm {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  skills: string[];
  categoryId: string | null;
  portfolio: string[];
  specialityIds: string[];
  workTypeIds: string[];
  availability: {
    days: string;
    time: string;
  };
  professionalRole: string;
  experience: string;
  id: string;
}

// Admin Action Types
export interface AdminAction {
  id: string;
  adminId: string;
  action: string;
  targetType: 'user' | 'job' | 'company' | 'transaction';
  targetId: string;
  details: Record<string, any>;
  timestamp: string;
  reason?: string;
}

// worker
export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface RoleOrSpeciality {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  category: Category;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  categoryId: string;
}

export interface Speciality {
  id: string;
  name: string;
  description: string;
  roleId?: string;
  role: Role;
}

export interface WorkType {
  id: string;
  name: string;
  description: string;
  specialityId: string;
  speciality: Speciality;
}

// banks
export interface Bank {
  id: string;
  name: string;
  accountName: string;
  accountNo: string;
  type: 'BANK' | 'WALLET';
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface BankFilters extends GenericFilters {
  skip?: number;
  take?: number;
}

export interface CreateBank {
  name: string;
  accountName: string;
  accountNo: string;
  type: 'BANK' | 'WALLET';
  status: 'ACTIVE' | 'INACTIVE';
}

// payment receipt
export interface Payment {
  id: string;
  userId: string;
  bankId: string;
  planId: string;
  amount: number;
  referenceNo: string;
  screenshot: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  verifiedById: string;
  transactionId: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
  bank?: Bank;
  plan?: Plan;
  transaction?: Transaction;
}

export interface PaymentForm {
  bankId: string;
  planId: string;
  amount: number;
  referenceNo: string;
  screenshot: string;
}

export interface PaymentFilters extends GenericFilters {
  skip?: number;
  take?: number;
  status?: string;
}

// plan
export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  features: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  createdAt: string;
  updatedAt: string;
}

export interface PlanForm {
  id?: string;
  name: string;
  description: string;
  price: number;
  interval: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  features: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  featureInput?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlanFilters extends GenericFilters {
  skip?: number;
  take?: number;
}

import type {
  Job,
  ApiResponse,
  UserFilters,
  JobFilters,
  CreateJobForm,
  CompanyFilters,
  CreateCompanyForm,
} from '../types';
import { getToken } from '@/lib/Token';

const API_BASE = import.meta.env.VITE_API_URL;

const token = getToken();

console.log('token access', token);

// API functions
export const api = {
  //  auth
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Login failed');
    }

    const data = await res.json();

    return data;
  },

  // Users
  async getUsers(
    filters?: UserFilters // : Promise<PaginatedResponse<User>>
  ) {
    const query = new URLSearchParams(
      Object.entries(filters || {}).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value.toString();
        }
        return acc;
      }, {} as Record<string, string>)
    ).toString();

    const res = await fetch(`${API_BASE}/api/users?${query}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to fetch user');
    }

    const result = await res.json();
    return result;
  },

  // get user by id
  async getUserById(
    id: string // : Promise<ApiResponse<User>>
  ) {
    console.log('Fetching user by ID:', id);
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to fetch user');
    }

    const result = await res.json();
    return result;
  },

  // activate user
  async activateUser(
    id: string // : Promise<ApiResponse<User>>
  ) {
    const res = await fetch(`${API_BASE}/api/users/${id}/activate`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to deactivate user');
    }

    const result = await res.json();
    return {
      data: result,
      success: true,
      message: 'user successfully activated',
    };
  },

  // deactivate user
  async deactivateUser(id: string) {
    const res = await fetch(`${API_BASE}/api/users/${id}/deactivate`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to deactivate user');
    }

    const result = await res.json();
    return {
      data: result,
      success: true,
      message: 'user successfully deactivated',
    };
  },

  // async approveUser(id: string): Promise<ApiResponse<User>> {
  //   const res = await fetch(
  //     `/api/users/${id}/activate`,
  //     {
  //       method: 'PATCH',
  //       headers: { 'Content-Type': 'application/json' },
  //     }
  //   );

  //   if (!res.ok) {
  //     const errorData = await res.json();
  //     throw new Error(errorData.message || 'Failed to approve user');
  //   }

  //   const result = await res.json();

  //   return result;
  // },

  // async rejectUser(id: string, reason: string): Promise<ApiResponse<User>> {
  //   const res = await fetch(
  //     `/api/users/${id}/deactivate`,
  //     {
  //       method: 'PATCH',
  //       headers: { 'Content-Type': 'application/json' },
  //     }
  //   );

  //   if (!res.ok) {
  //     const errorData = await res.json();
  //     throw new Error(errorData.message || 'Failed to reject user');
  //   }

  //   const result = await res.json();

  //   return result;
  // },

  // password reset

  async resetPassword(
    newPassword: string,
    id: string
    // : Promise<ApiResponse<void>>
  ) {
    const res = await fetch(`${API_BASE}/api/users/${id}/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ newPassword }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to reset password');
    }

    return {
      data: undefined,
      success: true,
      message: 'Password reset email sent',
    };
  },

  async forceLogout(id: string) {
    const res = await fetch(`${API_BASE}/api/users/${id}/force-logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to force logout');
    }

    return {
      data: undefined,
      success: true,
      message: 'User logged out successfully',
    };
  },

  // Jobs
  async getJobs(
    filters?: JobFilters // : Promise<PaginatedResponse<Job>>
  ) {
    const res = await fetch(`${API_BASE}/api/jobs?${filters}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.log('errorrr', errorData);
      throw new Error(errorData.message || 'Failed to fetch jobs');
    }

    const result = await res.json();
    console.log(result);
    return result;
  },

  async getJobById(id: string): Promise<ApiResponse<Job>> {
    const res = await fetch(`${API_BASE}/api/jobs/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to fetch job');
    }

    const result = res.json();

    return result;
  },

  // create job
  async createJob(
    data: CreateJobForm // : Promise<ApiResponse<Job>>
  ) {
    const res = await fetch(`${API_BASE}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to create job');
    }

    const result = await res.json();
    return { data: result, success: true, message: 'Job created successfully' };
  },

  async updateJob(
    id: string,
    data: Partial<Job> // : Promise<ApiResponse<Job>>
  ) {
    const res = await fetch(`${API_BASE}/api/jobs/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to update job');
    }

    const result = await res.json();

    return {
      data: result,
      success: true,
      message: 'Job updated successfully',
    };
  },

  async deleteJob(
    id: string // : Promise<ApiResponse<void>>
  ) {
    const res = await fetch(`${API_BASE}/api/jobs/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to delete job');
    }

    await res.json();

    return {
      data: undefined,
      success: true,
      message: 'Job deleted successfully',
    };
  },

  // get wallet
  async getWallet() {
    const res = await fetch(`${API_BASE}/api/wallets`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to fetch wallet');
    }

    const result = await res.json();
    return result;
  },

  // Transactions
  async getTransactions() {
    const res = await fetch(`${API_BASE}/api/wallets`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Failed to fetch wallet');
    }

    const result = await res.json();
    console.log('get transaction ', result);
    return result;
  },

  async getTransactionById(
    id: string // : Promise<ApiResponse<Transaction>>
  ) {
    // await delay(300);
    // const transaction = generateMockTransactions().find((t) => t.id === id);
    // if (!transaction) throw new Error('Transaction not found');
    // return { data: transaction, success: true };
  },

  async adjustWalletBalance(
    userId: string,
    amount: number,
    reason: string
  ): Promise<ApiResponse<void>> {
    // await delay(400);
    return {
      data: undefined,
      success: true,
      message: 'Wallet balance adjusted successfully',
    };
  },

  // Analytics
  async fetchAnalytics(
    endpoint?: string // : Promise<ApiResponse<Analytics>>
  ) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      const errorData = await res.json();
      console.log('Error fetching analytics:', errorData);
      throw new Error(errorData.message || 'Failed to fetch analytics');
    }
    const data = await res.json();
    return data;
  },

  // Workers
  async getWorkers() // : Promise<PaginatedResponse<Worker>>
  {
    const res = await fetch(`${API_BASE}/api/workers`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Barear ${token}`,
      },
    });
    if (!res.ok) {
      const errorData = await res.json();
      console.log('Error fetching analytics:', errorData);
      throw new Error(errorData.message || 'Failed to fetch analytics');
    }
    const data = await res.json();
    return data;
  },

  // Companies
  async getCompanies(params?: { filters?: CompanyFilters }) {
    const queryString = params?.filters
      ? '?' +
        new URLSearchParams(
          Object.entries(params.filters).reduce((acc, [key, value]) => {
            if (value !== undefined && value !== null) acc[key] = String(value);
            return acc;
          }, {} as Record<string, string>)
        ).toString()
      : '';

    const res = await fetch(`${API_BASE}/api/company${queryString}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.log('Error fetching companies:', errorData);
      throw new Error(errorData.message || 'Failed to fetch companies');
    }

    const data = await res.json();
    return data;
  },

  // create company
  async createCompany(
    data: CreateCompanyForm // : Promise<ApiResponse<Job>>
  ) {
    const res = await fetch(`${API_BASE}/api/company/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.log('error', errorData);
      throw errorData;
    }

    const result = await res.json();
    return {
      data: result,
      success: true,
      message: 'Company created successfully',
    };
  },
};

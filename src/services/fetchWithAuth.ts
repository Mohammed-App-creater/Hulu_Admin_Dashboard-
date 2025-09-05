import { getToken } from '@/lib/Token';

const API_BASE = import.meta.env.VITE_API_URL;

export interface ApiError extends Error {
  status?: number;
  errors?: { path: string; message: string }[];
}

export async function fetchWithAuth<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  // console.log('token ', token);

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => null);

  if (res.status === 401) {
    localStorage.removeItem('auth-storage');
    window.location.href = '/login';
    throw new Error('Unauthorized, redirecting to login');
  }

  if (!res.ok) {
    const err: ApiError = new Error(
      data?.message || 'Request failed'
    ) as ApiError;
    err.errors = data?.errors;
    err.status = res.status;
    throw err;
  }

  return data;
}

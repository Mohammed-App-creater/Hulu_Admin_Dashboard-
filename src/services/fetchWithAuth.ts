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

export type EventStreamClose = { close: () => void };

export function openEventStream(
  endpoint: string,
  handlers: {
    onMessage: (textChunk: string) => void;
    onError?: (err: Error) => void;
  },
  init?: { lastEventId?: string }
): EventStreamClose {
  const controller = new AbortController();
  const token = getToken();
  const headers: HeadersInit = {
    Accept: 'text/event-stream',
    Authorization: token ? `Bearer ${token}` : '',
  };

  const url = new URL(`${API_BASE}${endpoint}`);
  if (init?.lastEventId) url.searchParams.set('lastEventId', init.lastEventId);

  (async () => {
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers,
        signal: controller.signal,
        cache: 'no-store',
      });

      if (!res.ok || !res.body) {
        throw new Error(`SSE connection failed: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        handlers.onMessage(text);
      }
    } catch (e) {
      if (handlers.onError && e instanceof Error) handlers.onError(e);
    }
  })();

  return {
    close: () => controller.abort(),
  };
}

import { getToken } from '@/lib/Token';
import { fetchWithAuth } from './fetchWithAuth';
import type { NotificationEntity, UnPaginatedResponse } from '@/types';

const API_BASE = import.meta.env.VITE_API_URL;

export type NotificationsListResponse = UnPaginatedResponse<
  NotificationEntity[]
>;

export const notificationService = {
  async getNotifications(): Promise<NotificationEntity[]> {
    const res = await fetchWithAuth<NotificationsListResponse>(
      '/api/notifications'
    );
    return res.data;
  },

  async markAsRead(notificationId: string): Promise<void> {
    await fetchWithAuth(`/api/notifications/${notificationId}/read`, {
      method: 'PATCH',
    });
  },

  subscribe(
    onMessage: (n: NotificationEntity) => void,
    onError?: (err: Event | Error) => void
  ) {
    let eventSource: EventSource | null = null;
    let retryTimeout: number | null = null;
    let isClosed = false;

    const open = () => {
      if (isClosed) return;
      const token = getToken();
      const url = `${API_BASE}/api/notifications/stream`;

      // Use polyfill pattern to pass headers via query (server must accept token from header or query)
      const streamUrl = token
        ? `${url}?token=${encodeURIComponent(token)}`
        : url;

      eventSource = new EventSource(streamUrl, { withCredentials: false });

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as NotificationEntity;
          onMessage(data);
        } catch (e) {
          // ignore malformed
        }
      };

      // Optional: custom event type 'notification'
      eventSource.addEventListener('notification', (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data) as NotificationEntity;
          onMessage(data);
        } catch (e) {}
      });

      eventSource.onerror = (err) => {
        eventSource?.close();
        eventSource = null;
        if (onError) onError(err);
        if (!isClosed) {
          // Exponential-ish backoff capped at 30s
          const delay = Math.min(30000, 2000);
          retryTimeout = window.setTimeout(open, delay);
        }
      };
    };

    open();

    return {
      close: () => {
        isClosed = true;
        if (retryTimeout) window.clearTimeout(retryTimeout);
        if (eventSource) eventSource.close();
      },
    };
  },
};

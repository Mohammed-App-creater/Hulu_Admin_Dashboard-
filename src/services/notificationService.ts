import { getToken } from '@/lib/Token';
import { fetchWithAuth, openEventStream } from './fetchWithAuth';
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
    let retryTimeout: number | null = null;
    let isClosed = false;
    let lastEventId: string | undefined;

    const parseAndDispatch = (chunk: string) => {
      // Minimal SSE parser: splits by lines and extracts data fields
      const lines = chunk.split(/\r?\n/);
      let dataBuffer = '';
      for (const line of lines) {
        if (line.startsWith('id:')) {
          lastEventId = line.slice(3).trim();
        } else if (line.startsWith('data:')) {
          dataBuffer += line.slice(5).trim();
        } else if (line === '') {
          if (dataBuffer) {
            try {
              const parsed = JSON.parse(dataBuffer) as NotificationEntity;
              onMessage(parsed);
            } catch {}
            dataBuffer = '';
          }
        }
      }
    };

    let closer: { close: () => void } | null = null;

    const open = () => {
      if (isClosed) return;
      closer = openEventStream(
        '/api/notifications/stream',
        {
          onMessage: parseAndDispatch,
          onError: (e) => {
            if (isClosed) return;
            if (onError) onError(e);
            scheduleReconnect();
          },
        },
        { lastEventId }
      );
    };

    const scheduleReconnect = () => {
      if (isClosed) return;
      const delay = Math.min(30000, 2000);
      retryTimeout = window.setTimeout(open, delay);
    };

    open();

    return {
      close: () => {
        isClosed = true;
        if (retryTimeout) window.clearTimeout(retryTimeout);
        if (closer) closer.close();
      },
    };
  },
};

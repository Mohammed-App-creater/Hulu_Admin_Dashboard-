import { fetchWithAuth, openEventStream } from './fetchWithAuth';
const API_BASE = import.meta.env.VITE_API_URL;
export const notificationService = {
    async getNotifications() {
        const res = await fetchWithAuth('/api/notifications');
        return res.data;
    },
    async markAsRead(notificationId) {
        await fetchWithAuth(`/api/notifications/${notificationId}/read`, {
            method: 'PATCH',
        });
    },
    subscribe(onMessage, onError) {
        let retryTimeout = null;
        let isClosed = false;
        let lastEventId;
        const parseAndDispatch = (chunk) => {
            // Minimal SSE parser: splits by lines and extracts data fields
            const lines = chunk.split(/\r?\n/);
            let dataBuffer = '';
            for (const line of lines) {
                if (line.startsWith('id:')) {
                    lastEventId = line.slice(3).trim();
                }
                else if (line.startsWith('data:')) {
                    dataBuffer += line.slice(5).trim();
                }
                else if (line === '') {
                    if (dataBuffer) {
                        try {
                            const parsed = JSON.parse(dataBuffer);
                            onMessage(parsed);
                        }
                        catch { }
                        dataBuffer = '';
                    }
                }
            }
        };
        let closer = null;
        const open = () => {
            if (isClosed)
                return;
            closer = openEventStream('/api/notifications/stream', {
                onMessage: parseAndDispatch,
                onError: (e) => {
                    if (isClosed)
                        return;
                    if (onError)
                        onError(e);
                    scheduleReconnect();
                },
            }, { lastEventId });
        };
        const scheduleReconnect = () => {
            if (isClosed)
                return;
            const delay = Math.min(30000, 2000);
            retryTimeout = window.setTimeout(open, delay);
        };
        open();
        return {
            close: () => {
                isClosed = true;
                if (retryTimeout)
                    window.clearTimeout(retryTimeout);
                if (closer)
                    closer.close();
            },
        };
    },
};

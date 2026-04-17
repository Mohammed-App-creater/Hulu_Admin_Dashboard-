import { create } from 'zustand';
import { notificationService } from '@/services/notificationService';
function computeUnreadCount(list) {
    return list.reduce((acc, n) => acc + (n.isRead ? 0 : 1), 0);
}
export const useNotificationStore = create((set, get) => ({
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: undefined,
    stream: null,
    async fetchNotifications() {
        set({ loading: true, error: undefined });
        try {
            const list = await notificationService.getNotifications();
            // sort desc by createdAt
            list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            set({ notifications: list, unreadCount: computeUnreadCount(list), loading: false });
        }
        catch (e) {
            set({ loading: false, error: e?.message || 'Failed to load notifications' });
        }
    },
    async markAsRead(id) {
        // optimistic update
        set((state) => {
            const updated = state.notifications.map((n) => n.id === id ? { ...n, isRead: true } : n);
            return { notifications: updated, unreadCount: computeUnreadCount(updated) };
        });
        try {
            await notificationService.markAsRead(id);
        }
        catch (e) {
            // revert if failed
            set((state) => {
                const reverted = state.notifications.map((n) => n.id === id ? { ...n, isRead: false } : n);
                return { notifications: reverted, unreadCount: computeUnreadCount(reverted) };
            });
        }
    },
    addIncoming(n) {
        set((state) => {
            const exists = state.notifications.some((x) => x.id === n.id);
            const list = exists ? state.notifications : [n, ...state.notifications];
            return { notifications: list, unreadCount: computeUnreadCount(list) };
        });
    },
    subscribeToStream() {
        const { stream } = get();
        if (stream)
            return; // already subscribed
        const handle = notificationService.subscribe((n) => get().addIncoming(n), (err) => {
            // keep state error for UI visibility
            set({ error: err?.message || 'Stream error' });
        });
        set({ stream: handle });
    },
    stopStream() {
        const { stream } = get();
        if (stream) {
            stream.close();
        }
        set({ stream: null });
    },
}));

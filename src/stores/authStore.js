import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
export const useAuthStore = create()(persist((set) => ({
    token: null,
    user: null,
    isAuthenticated: false,
    login: (token) => set({ token, isAuthenticated: true }),
    logout: () => set({ user: null, token: null, isAuthenticated: false }),
    setUser: (user) => set({ user }),
}), {
    name: 'auth-storage',
    storage: createJSONStorage(() => localStorage),
}));

import { useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
export const useLogin = () => {
    const setAuth = useAuthStore((state) => state.login);
    const setUser = useAuthStore((state) => state.setUser);
    return useMutation({
        mutationFn: ({ email, password }) => api.login(email, password),
        onSuccess: (data) => {
            // data now is typed as LoginResponse
            // console.log('login data', data);
            setAuth(data.token);
            setUser(data.user);
        },
    });
};

import { useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.login(email, password),

    onSuccess: (data) => {
      const user = data.user;
      const token = data.token;
      setAuth(user, token); // update Zustand state
    },
  });
};

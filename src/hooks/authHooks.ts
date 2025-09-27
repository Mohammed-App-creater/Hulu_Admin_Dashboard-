import { useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { User } from '@/types';

interface LoginResponse {
  token: string;
  user: User;
  // any other fields your API returns
}

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.login);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<LoginResponse, Error, { email: string; password: string }>(
    {
      mutationFn: ({ email, password }) => api.login(email, password),
      onSuccess: (data) => {
        // data now is typed as LoginResponse
        // console.log('login data', data);
        setAuth(data.token);
        setUser(data.user);
      },
    }
  );
};

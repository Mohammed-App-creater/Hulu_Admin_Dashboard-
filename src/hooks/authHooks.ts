import { useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';

interface LoginResponse {
  token: string;
  // any other fields your API returns
}

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.login);

  return useMutation<LoginResponse, Error, { email: string; password: string }>(
    {
      mutationFn: ({ email, password }) => api.login(email, password),
      onSuccess: (data) => {
        // data now is typed as LoginResponse
        setAuth(data.token);
      },
    }
  );
};

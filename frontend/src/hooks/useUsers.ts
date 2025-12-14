import { useQuery } from '@tanstack/react-query';
import { authApi } from '../api/auth';

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => authApi.getAllUsers(),
  });
};

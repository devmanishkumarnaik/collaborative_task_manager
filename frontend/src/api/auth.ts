import { apiClient } from '../lib/axios';
import { RegisterDto, LoginDto, UpdateProfileDto, User } from '../types';

export const authApi = {
  register: async (data: RegisterDto) => {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginDto) => {
    const response = await apiClient.post('/auth/login', data);
    return response.data;
  },

  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  getProfile: async (): Promise<{ success: boolean; data: { user: User } }> => {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (data: UpdateProfileDto) => {
    const response = await apiClient.put('/auth/profile', data);
    return response.data;
  },

  getAllUsers: async (): Promise<{ success: boolean; data: { users: User[] } }> => {
    const response = await apiClient.get('/auth/users');
    return response.data;
  },
};

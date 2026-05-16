import { apiClient } from '../client';
import type { ApiResponse, AuthResponse, LoginInput } from '../types';

export const AuthService = {
  register: async (data: LoginInput) => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data.data as AuthResponse;
  },
  login: async (data: LoginInput) => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return response.data.data as AuthResponse;
  },
  logout: async () => {
    localStorage.removeItem('token');
  },
};
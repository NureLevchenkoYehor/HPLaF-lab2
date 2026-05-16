import { apiClient } from '../client';
import type { ApiResponse, Genre } from '../types';

export const GenresService = {
  getGenres: async () => {
    const response = await apiClient.get<ApiResponse<{ items: Genre[] }>>('/genres');
    return response.data.data;
  }
};
import { apiClient } from '../client';
import type { ApiResponse, GetTracksResponse } from '../types';

export const TracksService = {
  getTracks: async () => {
    const response = await apiClient.get<ApiResponse<GetTracksResponse>>('/tracks');

    return response.data.data;
  }
};
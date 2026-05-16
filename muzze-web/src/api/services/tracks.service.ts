import { apiClient } from '../client';
import type { GetTracksResponse } from '../types';

export const TracksService = {
  getTracks: async () => {
    const response = await apiClient.get('/tracks');

    return response.data.data as GetTracksResponse;
  }
};
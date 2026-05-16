import { apiClient } from '../client';
import type { AnalyticsEventType, ApiResponse, GetTracksResponse } from '../types';

export interface GetTracksFilters {
  favoritesOnly?: boolean;
  genreId?: string;
}

export const TracksService = {
  getTracks: async (filters?: GetTracksFilters) => {
    const params: Record<string, boolean | string> = {};
    if (filters?.favoritesOnly) params.favoritesOnly = true;
    if (filters?.genreId) params.genreId = filters.genreId;

    const response = await apiClient.get<ApiResponse<GetTracksResponse>>('/tracks', { params });
    return response.data.data;
  },

  toggleFavorite: async (trackId: string, isFavorite: boolean) => {
    const response = await apiClient.post<ApiResponse<void>>(`/tracks/${trackId}/favorite`, { isFavorite });
    return response.data;
  },

  registerAnalyticsEvent: async (trackId: string, event: AnalyticsEventType) => {
    const response = await apiClient.post<ApiResponse<void>>(`/tracks/${trackId}/analytics`, { event });
    return response.data;
  }
};
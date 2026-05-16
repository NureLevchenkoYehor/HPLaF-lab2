import type { ApiResponse, PlaylistDetails, PlaylistSummary } from '../types';
import { apiClient } from '../client';

export const PlaylistsService = {
  getPlaylists: async (ownerId?: string) => {
    const params = ownerId ? { ownerId } : {};
    const response = await apiClient.get<ApiResponse<{ items: PlaylistSummary[] }>>('/playlists', { params });
    return response.data.data;
  },

  getPlaylist: async (id: string) => {
    const response = await apiClient.get<ApiResponse<PlaylistDetails>>(`/playlists/${id}`);
    return response.data.data;
  },

  createPlaylist: async (title: string) => {
    const response = await apiClient.post<ApiResponse<PlaylistSummary>>('/playlists', { title });
    return response.data.data;
  },

  updatePlaylist: async (id: string, title: string) => {
    const response = await apiClient.patch<ApiResponse<void>>(`/playlists/${id}`, { title });
    return response.data.data;
  },
};
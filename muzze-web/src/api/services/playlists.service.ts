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

  addTrackToPlaylist: async (playlistId: string, trackId: string) => {
    const response = await apiClient.post<ApiResponse<void>>(`/playlists/${playlistId}/tracks`, { trackId });
    return response.data;
  },

  removeTrackFromPlaylist: async (playlistId: string, trackId: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(`/playlists/${playlistId}/tracks/${trackId}`);
    return response.data;
  },

  getTrackPlaylists: async (trackId: string) => {
    const response = await apiClient.get<ApiResponse<{ playlistIds: string[] }>>(`/playlists/track/${trackId}`);
    return response.data.data;
  },

  syncTrackPlaylists: async (trackId: string, playlistIds: string[]) => {
    const response = await apiClient.post<ApiResponse<void>>(`/playlists/track/${trackId}`, { playlistIds });
    return response.data;
  },

  deletePlaylist: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(`/playlists/${id}`);
    return response.data;
  },
};
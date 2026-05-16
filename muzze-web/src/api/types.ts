export interface LoginInput {
  login: string,
  password: string
}

export interface AuthResponse {
  token: string
}

export interface MediaFile {
  name: string,
  uri: string
}

export interface Genre {
  id: string,
  name: string
}

export interface Track {
  id: string,
  title: string,
  artist: string,
  duration: number,
  file: MediaFile,
  isFavorite: boolean,
  genres: Genre[],
  createdAt: string,
  totalMeaningfulPlays: number,
  totalDownloads: number
}

export interface GetTracksResponse {
  items: Track[];
}

export interface FavoriteTrack {
  userId: string,
  track: Track,
  addedAt: string
}

export interface PlaylistSummary {
  id: string,
  title: string,
  userId: string
}

export interface PlaylistTrack {
  order: number,
  track: Track
}

export interface PlaylistDetails extends PlaylistSummary {
  tracks: PlaylistTrack[]
}

export interface ApiResponse<T> {
  status: 'success';
  data: T;
}

export type AnalyticsEventType = 'raw' | 'meaningful' | 'completion' | 'download';

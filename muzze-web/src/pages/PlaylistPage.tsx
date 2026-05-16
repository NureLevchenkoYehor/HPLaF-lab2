import React from 'react';
import { Container } from '@mui/material';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { TracksList } from '../components/TrackList';
// import { PlaylistsService } from '../api/services/playlists.service';

export const PlaylistPage: React.FC = () => {
  const { playlistId } = useParams<{ playlistId: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ['playlist', playlistId],
    queryFn: async () => {
      // Тут буде виклик вашого сервісу для отримання треків плейліста
      // Наприклад: const response = await PlaylistsService.getPlaylistTracks(playlistId!);
      // return response.items;
      return []; // Тимчасовий заглушка
    },
    enabled: !!playlistId, // Не робити запит, якщо ID ще немає
  });

  return (
    <Container component="main" maxWidth="md" sx={{ mt: 6, mb: 6 }}>
      <TracksList 
        title="Playlist Tracks" // Можна підставити назву плейліста з API
        tracks={data ?? []} 
        isLoading={isLoading} 
        error={error} 
      />
    </Container>
  );
}
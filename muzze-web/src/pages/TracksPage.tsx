import React from 'react';
import { Container } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { TracksList } from '../components/TrackList';
import { TracksService } from '../api/services/tracks.service';

export const TracksPage: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['tracks', 'all'],
    queryFn: async () => {
      const response = await TracksService.getTracks();
      return response.items;
    },
  });

  return (
    <Container component="main" maxWidth="md" sx={{ mt: 6, mb: 6 }}>
      <TracksList 
        title="All Tracks" 
        tracks={data ?? []} 
        isLoading={isLoading} 
        error={error} 
      />
    </Container>
  );
}
import React from 'react';
import {
  Container,
} from '@mui/material';
import { TracksList } from '../components/TrackList';

export const TracksPage: React.FC = () => {
  return (
    <Container component="main" maxWidth="md" sx={{ mt: 6, mb: 6 }}>
      <TracksList />
    </Container>
  );
}

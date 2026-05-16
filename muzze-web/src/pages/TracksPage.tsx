// src/pages/TracksPage.tsx
import React, { useState } from 'react';
import { Container, Box, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { TracksList } from '../components/TrackList';
import { TracksService } from '../api/services/tracks.service';
import { GenresService } from '../api/services/genres.service';

export const TracksPage: React.FC = () => {
  const [selectedGenre, setSelectedGenre] = useState<string>('');

  const { data: genresData } = useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      const response = await GenresService.getGenres();
      return response.items;
    }
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['tracks', 'all', selectedGenre],
    queryFn: async () => {
      const filters = selectedGenre ? { genreId: selectedGenre } : {};
      const response = await TracksService.getTracks(filters);
      return response.items;
    },
  });

  return (
    <Container component="main" maxWidth="md" sx={{ mt: 6, mb: 6 }}>

      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <FormControl sx={{ minWidth: 200 }} size="small">
          <InputLabel id="genre-select-label">Filter by Genre</InputLabel>
          <Select
            labelId="genre-select-label"
            value={selectedGenre}
            label="Filter by Genre"
            onChange={(e) => setSelectedGenre(e.target.value)}
          >
            <MenuItem value=""><em>All Genres</em></MenuItem>
            {genresData?.map(genre => (
              <MenuItem key={genre.id} value={genre.id}>
                {genre.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <TracksList
        title="All Tracks"
        tracks={data ?? []}
        isLoading={isLoading}
        error={error}
      />
    </Container>
  );
}
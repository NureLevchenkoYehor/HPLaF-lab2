import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Alert, Box, CircularProgress, List, Typography,
  Divider, ListItem, ListItemText, IconButton,
} from '@mui/material';
import { TracksService } from '../api/services/tracks.service';
import type { Track } from '../api/types';
import { formatDate, formatDuration } from '../lib/utils';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { usePlayer } from '../context/TrackPlayerContext';
import DownloadIcon from '@mui/icons-material/Download';

export const TracksList: React.FC = () => {
  const { data: tracksData, isLoading, error } = useQuery({
    queryKey: ['tracks'],
    queryFn: async () => {
      const response = await TracksService.getTracks();
      return response.items;
    },
  });

  const tracks = tracksData ?? [];

  return (
    <>
      <Typography component="h1" variant="h4" gutterBottom>
        Tracks
      </Typography>

      {isLoading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 4 }}>
          <CircularProgress size={24} />
          <Typography>Loading tracks...</Typography>
        </Box>
      ) : error ? (
        <Alert severity="error">Could not load tracks. Please try again later.</Alert>
      ) : tracks.length === 0 ? (
        <Typography>No tracks available.</Typography>
      ) : (
        <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, boxShadow: 1 }}>
          <List disablePadding>
            {tracks.map((track, index) => (
              <TrackListItem
                key={track.id}
                track={track}
                queue={tracks}
                isLast={index === tracks.length - 1}
              />
            ))}
          </List>
        </Box>
      )}
    </>
  );
}

interface TrackListItemProps {
  track: Track;
  queue: Track[];
  isLast: boolean;
}

export const TrackListItem: React.FC<TrackListItemProps> = ({ track, queue, isLast }) => {
  const { playTrack, currentTrack } = usePlayer();
  const isCurrentlyPlaying = currentTrack?.id === track.id;
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;

  const handleDownload = async () => {
    try {
      const response = await fetch(`${SERVER_URL}${track.file.uri}`);
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${track.artist} - ${track.title}.mp3`);

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download track:", error);
    }
  };

  return (
    <>
      <ListItem
        alignItems="flex-start"
        sx={{ py: 2, px: 3, bgcolor: isCurrentlyPlaying ? 'action.selected' : 'transparent' }}
        secondaryAction={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton edge="end" aria-label="download" onClick={handleDownload}>
              <DownloadIcon />
            </IconButton>
            <IconButton edge="end" aria-label="play" onClick={() => playTrack(track, queue)}>
              <PlayArrowIcon color={isCurrentlyPlaying ? 'primary' : 'inherit'} />
            </IconButton>
          </Box>
        }
      >
        <ListItemText
          primary={track.title}
          secondary={
            <>
              <Typography component="span" variant="body2" color="text.primary">
                {track.artist}
              </Typography>
              {` • ${formatDuration(track.duration)} • ${formatDate(track.createdAt)}`}
            </>
          }
        />
      </ListItem>
      {!isLast && <Divider component="li" />}
    </>
  )
};
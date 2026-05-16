import React, { useState } from 'react';
import {
  Alert, Box, CircularProgress, List, Typography,
  Divider, ListItem, ListItemText, IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  FormGroup,
  FormControlLabel,
  Checkbox,
  DialogActions,
  Button
} from '@mui/material';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import type { PlaylistSummary, Track } from '../api/types';
import { formatDate, formatDuration } from '../lib/utils';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { usePlayer } from '../context/TrackPlayerContext';
import DownloadIcon from '@mui/icons-material/Download';
import { TracksService } from '../api/services/tracks.service';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import { PlaylistsService } from '../api/services/playlists.service';

interface TracksListProps {
  title: React.ReactNode;
  tracks: Track[];
  isLoading?: boolean;
  error?: unknown;
  playlistId?: string;
}

export const TracksList: React.FC<TracksListProps> = ({ title, tracks, isLoading, error, playlistId }) => {
  const [trackToManage, setTrackToManage] = useState<Track | null>(null);

  return (
    <>
      {typeof title === 'string' ? (
        <Typography component="h1" variant="h4" gutterBottom>
          {title}
        </Typography>
      ) : (
        title
      )}

      {isLoading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 4 }}>
          <CircularProgress size={24} />
          <Typography>Loading...</Typography>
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
                playlistId={playlistId}
                onOpenManage={() => setTrackToManage(track)}
              />
            ))}
          </List>
        </Box>
      )}

      <ManagePlaylistsDialog
        track={trackToManage}
        open={!!trackToManage}
        onClose={() => setTrackToManage(null)}
      />
    </>
  );
}

const ManagePlaylistsDialog: React.FC<{ track: Track | null; open: boolean; onClose: () => void; }> = ({ track, open, onClose }) => {
  const { data: playlistsData } = useQuery({
    queryKey: ['playlists'],
    queryFn: () => PlaylistsService.getPlaylists(),
    enabled: open
  });

  const { data: trackPlaylistsData, isLoading } = useQuery({
    queryKey: ['trackPlaylists', track?.id],
    queryFn: () => PlaylistsService.getTrackPlaylists(track!.id),
    enabled: open && !!track
  });

  if (!track) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Add to playlist</DialogTitle>
      {isLoading || !trackPlaylistsData ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      ) : (
        <ManagePlaylistsForm
          track={track}
          allPlaylists={playlistsData?.items || []}
          initialSelected={trackPlaylistsData.playlistIds}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
};

const ManagePlaylistsForm: React.FC<{
  track: Track;
  allPlaylists: PlaylistSummary[];
  initialSelected: string[];
  onClose: () => void;
}> = ({ track, allPlaylists, initialSelected, onClose }) => {
  const queryClient = useQueryClient();

  const [selectedPlaylists, setSelectedPlaylists] = useState<Set<string>>(() => new Set(initialSelected));

  const syncMutation = useMutation({
    mutationFn: (playlistIds: string[]) => PlaylistsService.syncTrackPlaylists(track.id, playlistIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlist'] });
      onClose();
    }
  });

  const handleToggle = (id: string) => {
    const next = new Set(selectedPlaylists);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedPlaylists(next);
  };

  return (
    <>
      <DialogContent>
        <FormGroup>
          {allPlaylists.map(playlist => (
            <FormControlLabel
              key={playlist.id}
              control={
                <Checkbox
                  checked={selectedPlaylists.has(playlist.id)}
                  onChange={() => handleToggle(playlist.id)}
                />
              }
              label={playlist.title}
            />
          ))}
          {allPlaylists.length === 0 && (
            <Typography sx={{ mt: 1, color: 'text.secondary' }}>You don't have any playlists yet.</Typography>
          )}
        </FormGroup>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={() => syncMutation.mutate(Array.from(selectedPlaylists))}
          variant="contained"
          disabled={syncMutation.isPending}
        >
          Save
        </Button>
      </DialogActions>
    </>
  );
};

interface TrackListItemProps {
  track: Track;
  queue: Track[];
  isLast: boolean;
  playlistId?: string;
  onOpenManage: () => void;
}

export const TrackListItem: React.FC<TrackListItemProps> = ({ track, queue, isLast, onOpenManage, playlistId }) => {
  const { playTrack, currentTrack } = usePlayer();
  const isCurrentlyPlaying = currentTrack?.id === track.id;
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;
  const queryClient = useQueryClient();

  const favoriteMutation = useMutation({
    mutationFn: () => TracksService.toggleFavorite(track.id, !track.isFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracks'] });
      queryClient.invalidateQueries({ queryKey: ['playlist'] });
    }
  });

  const handleDownload = async () => {
    try {
      await TracksService.registerAnalyticsEvent(track.id, 'download').catch(console.error);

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

  const removeMutation = useMutation({
    mutationFn: () => PlaylistsService.removeTrackFromPlaylist(playlistId!, track.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlist', playlistId] });
    }
  });

  return (
    <>
      <ListItem
        alignItems="flex-start"
        sx={{ py: 2, px: 3, bgcolor: isCurrentlyPlaying ? 'action.selected' : 'transparent' }}
        secondaryAction={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              edge="end"
              aria-label="favorite"
              onClick={() => favoriteMutation.mutate()}
              disabled={favoriteMutation.isPending}
            >
              {track.isFavorite ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
            </IconButton>
            <IconButton edge="end" aria-label="manage playlists" onClick={onOpenManage}>
              <PlaylistAddIcon />
            </IconButton>
            {playlistId && (
              <IconButton edge="end" aria-label="remove" onClick={() => removeMutation.mutate()} disabled={removeMutation.isPending}>
                <RemoveCircleIcon color="error" />
              </IconButton>
            )}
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
              {track.genres && track.genres.length > 0 && (
                ` • ${track.genres.map(g => g.name).join(', ')}`
              )}
              {` • ${formatDuration(track.duration)} • ${formatDate(track.createdAt)}`}

              <Typography
                component="span"
                variant="caption"
                sx={{ display: 'block', mt: 0.5, color: 'text.secondary', fontWeight: 500 }}
              >
                {track.totalMeaningfulPlays || 0} plays
                • {track.totalDownloads || 0} downloads
              </Typography>
            </>
          }
        />
      </ListItem>
      {!isLast && <Divider component="li" />}
    </>
  )
};
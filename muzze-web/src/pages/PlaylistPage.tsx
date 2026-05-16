// src/pages/PlaylistPage.tsx
import React, { useState } from 'react';
import { Box, Container, IconButton, TextField, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TracksList } from '../components/TrackList';
import { PlaylistsService } from '../api/services/playlists.service';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';

export const PlaylistPage: React.FC = () => {
  const { playlistId } = useParams<{ playlistId: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');

  const { data: playlist, isLoading, error } = useQuery({
    queryKey: ['playlist', playlistId],
    queryFn: () => PlaylistsService.getPlaylist(playlistId!),
    enabled: !!playlistId,
  });

  const updateTitleMutation = useMutation({
    mutationFn: (newTitle: string) => PlaylistsService.updatePlaylist(playlistId!, newTitle),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlist', playlistId] });
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      setIsEditing(false);
    }
  });

  const deletePlaylistMutation = useMutation({
    mutationFn: () => PlaylistsService.deletePlaylist(playlistId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      navigate('/');
    }
  });

  const handleEditStart = () => {
    setEditTitle(playlist?.title || '');
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editTitle.trim() && editTitle !== playlist?.title) {
      updateTitleMutation.mutate(editTitle.trim());
    } else {
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete the playlist "${playlist?.title}"?`)) {
      deletePlaylistMutation.mutate();
    }
  };

  const tracks = playlist?.tracks.sort((a, b) => a.order - b.order).map(pt => pt.track) ?? [];

  const playlistTitleUI = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, minHeight: '40px' }}>
      {isEditing ? (
        <>
          <TextField
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            size="small"
            autoFocus
            disabled={updateTitleMutation.isPending}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            sx={{ flexGrow: 1, maxWidth: 300 }}
          />
          <IconButton onClick={handleSave} color="primary" disabled={updateTitleMutation.isPending}>
            <CheckIcon />
          </IconButton>
          <IconButton onClick={() => setIsEditing(false)} color="error" disabled={updateTitleMutation.isPending}>
            <CloseIcon />
          </IconButton>
        </>
      ) : (
        <>
          <Typography variant="h4" component="h1" sx={{ m: 0 }}>
            {playlist?.title || 'Loading...'}
          </Typography>
          {playlist && (
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <IconButton onClick={handleEditStart} size="small" aria-label="Edit playlist title">
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                onClick={handleDelete}
                size="small"
                color="error"
                aria-label="Delete playlist"
                disabled={deletePlaylistMutation.isPending}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </>
      )}
    </Box>
  );

  return (
    <Container component="main" maxWidth="md" sx={{ mt: 6, mb: 6 }}>
      <TracksList
        title={playlistTitleUI}
        tracks={tracks}
        isLoading={isLoading}
        error={error}
        playlistId={playlistId}
      />
    </Container>
  );
}
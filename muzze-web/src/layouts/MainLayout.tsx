import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, TextField } from '@mui/material';
import { TrackPlayer } from '../components/TrackPlayer';
import { TrackPlayerProvider } from '../context/TrackPlayerProvider';
import HomeIcon from '@mui/icons-material/Home';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PlaylistPlayIcon from '@mui/icons-material/PlaylistPlay';
import AddIcon from '@mui/icons-material/Add';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PlaylistsService } from '../api/services/playlists.service';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const DRAWER_WIDTH = 240;

export const MainLayout: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');

  const { data: playlistsData } = useQuery({
    queryKey: ['playlists'],
    queryFn: () => PlaylistsService.getPlaylists()
  });
  const playlists = playlistsData?.items ?? [];

  const createMutation = useMutation({
    mutationFn: () => PlaylistsService.createPlaylist(newPlaylistTitle),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      setIsDialogOpen(false);
      setNewPlaylistTitle('');
    }
  });

  const handleCreate = () => {
    if (newPlaylistTitle.trim()) createMutation.mutate();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <TrackPlayerProvider>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>

        {/* Бокова панель */}
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
          }}
        >
          {/* Обгортка для Flexbox, щоб розмістити профіль внизу */}
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

            <Box sx={{ p: 2 }}>
              <h2>Muzze</h2>
            </Box>

            <List>
              <ListItem disablePadding>
                <ListItemButton component={Link} to="/">
                  <ListItemIcon><HomeIcon /></ListItemIcon>
                  <ListItemText primary="All Tracks" />
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton component={Link} to="/favorites">
                  <ListItemIcon><FavoriteIcon /></ListItemIcon>
                  <ListItemText primary="Favorites" />
                </ListItemButton>
              </ListItem>
            </List>

            <Divider sx={{ my: 1 }} />

            <List sx={{ flexGrow: 1, overflowY: 'auto' }}>
              {playlists.map((playlist) => (
                <ListItem disablePadding key={playlist.id}>
                  <ListItemButton component={Link} to={`/playlist/${playlist.id}`}>
                    <ListItemIcon><PlaylistPlayIcon /></ListItemIcon>
                    <ListItemText primary={playlist.title} sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} />
                  </ListItemButton>
                </ListItem>
              ))}
              <ListItem disablePadding>
                <ListItemButton onClick={() => setIsDialogOpen(true)}>
                  <ListItemIcon><AddIcon /></ListItemIcon>
                  <ListItemText primary="Create Playlist" />
                </ListItemButton>
              </ListItem>
            </List>

            {/* Секція профілю/виходу притиснута донизу */}
            <Divider />
            <List>
              <ListItem disablePadding>
                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon><AccountCircleIcon /></ListItemIcon>
                  <ListItemText primary="Logout" />
                </ListItemButton>
              </ListItem>
            </List>

          </Box>
        </Drawer>

        {/* Головний контент */}
        <Box component="main" sx={{ flexGrow: 1, p: 3, pb: 12 }}>
          <Outlet />
        </Box>

        {/* Плеєр */}
        <Box
          component="footer"
          sx={{
            position: 'fixed',
            bottom: 0,
            left: DRAWER_WIDTH,
            right: 0,
            bgcolor: 'background.paper',
            boxShadow: 3,
            zIndex: 1100
          }}
        >
          <TrackPlayer />
        </Box>

        {/* Модалка створення плейліста */}
        <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
          <DialogTitle>Create New Playlist</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Playlist Title"
              fullWidth
              variant="outlined"
              value={newPlaylistTitle}
              onChange={(e) => setNewPlaylistTitle(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} variant="contained" disabled={createMutation.isPending}>Create</Button>
          </DialogActions>
        </Dialog>

      </Box>
    </TrackPlayerProvider>
  );
};
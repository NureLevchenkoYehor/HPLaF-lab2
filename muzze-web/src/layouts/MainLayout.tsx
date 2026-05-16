import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import { TrackPlayer } from '../components/TrackPlayer';
import { TrackPlayerProvider } from '../context/TrackPlayerProvider';

export const MainLayout: React.FC = () => {
  return (
    <TrackPlayerProvider>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

        <Box component="main" sx={{ flexGrow: 1, pb: 10 }}>
          <Outlet />
        </Box>

        <Box
          component="footer"
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            bgcolor: 'background.paper',
            boxShadow: 3,
            p: 2,
            zIndex: 1100
          }}
        >
          <TrackPlayer />
        </Box>
      </Box>
    </TrackPlayerProvider>
  );
};
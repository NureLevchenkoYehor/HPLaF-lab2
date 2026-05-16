import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Stack,
  Alert
} from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import { AuthService } from '../api/services/auth.service';
import axios from 'axios';

export const SigninPage: React.FC = () => {
  const navigate = useNavigate();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await AuthService.register({ login, password });
      localStorage.setItem('token', response.token);
      window.location.href = '/';
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error?.message) {
        setError(err.response.data.error.message);
      } else if (axios.isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('An unexpected error occurred during registration.');
      }
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography component="h1" variant="h4" gutterBottom>
          Signin
        </Typography>

        <Box component="form" onSubmit={handleSignin} sx={{ width: '100%', mt: 1 }}>
          <Stack spacing={2.5}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              id="login"
              label="Login"
              variant="outlined"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              fullWidth
              autoFocus
            />

            <TextField
              id="password"
              label="Password"
              type="password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              endIcon={<LoginIcon />}
              fullWidth
            >
              Signin
            </Button>

            <Button
              type="button"
              variant="text"
              fullWidth
              onClick={() => navigate('/login')}
            >
              Already have an account? Log in here
            </Button>
          </Stack>
        </Box>
      </Box>
    </Container>
  );
};
import React, { useRef, useEffect, useState } from 'react';
import { Box, Typography, IconButton, Slider, Stack } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import { usePlayer } from '../context/TrackPlayerContext';

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export const TrackPlayer: React.FC = () => {
  const { currentTrack, isPlaying, togglePlay, playNextTrack } = usePlayer();
  const audioRef = useRef<HTMLAudioElement>(null);
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [previousVolume, setPreviousVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  if (!currentTrack) {
    return null;
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const handleSeek = (_: Event, newValue: number | number[]) => {
    const time = newValue as number;
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (_: Event, newValue: number | number[]) => {
    const newVolume = newValue as number;
    setVolume(newVolume);
    if (audioRef.current) audioRef.current.volume = newVolume;
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      setVolume(previousVolume);
      if (audioRef.current) audioRef.current.volume = previousVolume;
    } else {
      setPreviousVolume(volume);
      setIsMuted(true);
      setVolume(0);
      if (audioRef.current) audioRef.current.volume = 0;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <audio
        ref={audioRef}
        src={`${SERVER_URL}${currentTrack.file.uri}`}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={playNextTrack}
      />

      <Stack direction="row" spacing={2} sx={{ width: '100%', mb: 1, alignItems: 'center' }}>
        <Typography variant="caption">{formatTime(currentTime)}</Typography>
        <Slider
          size="small"
          value={currentTime}
          max={duration || 100}
          onChange={handleSeek}
          aria-label="time-indicator"
          sx={{ flexGrow: 1 }}
        />
        <Typography variant="caption">{formatTime(duration)}</Typography>
      </Stack>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack sx={{ display: 'flex', minWidth: 200 }}>
          <Typography variant="subtitle2" noWrap sx={{ fontWeight: 'bold', mr: 1 }}>
            {currentTrack.title}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {currentTrack.artist}
          </Typography>
        </Stack>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={togglePlay} color="primary">
            {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
          </IconButton>
          <IconButton onClick={playNextTrack} color="inherit">
            <SkipNextIcon />
          </IconButton>
        </Box>

        <Stack direction="row" spacing={1} sx={{ minWidth: 150, alignItems: 'center' }}>
          <IconButton onClick={toggleMute} size="small">
            {isMuted || volume === 0 ? <VolumeOffIcon fontSize="small" /> : <VolumeUpIcon fontSize="small" />}
          </IconButton>
          <Slider
            size="small"
            value={volume}
            max={1}
            step={0.01}
            onChange={handleVolumeChange}
            aria-label="Volume"
          />
        </Stack>
      </Box>
    </Box>
  );
};
import { createContext, useContext } from 'react';
import type { Track } from '../api/types';

export interface PlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  queue: Track[];
  playTrack: (track: Track, currentQueue: Track[]) => void;
  togglePlay: () => void;
  playNextTrack: () => void;
}

export const TrackPlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const usePlayer = () => {
  const context = useContext(TrackPlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a TrackPlayerProvider');
  }
  return context;
};
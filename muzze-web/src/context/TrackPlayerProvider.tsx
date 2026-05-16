import React, { useState, type ReactNode } from 'react';
import { TrackPlayerContext } from './TrackPlayerContext';
import type { Track } from '../api/types';

export const TrackPlayerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState<Track[]>([]);

  const playTrack = (track: Track, currentQueue: Track[]) => {
    setCurrentTrack(track);
    setQueue(currentQueue);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (currentTrack) {
      setIsPlaying((prev) => !prev);
    }
  };

  const playNextTrack = () => {
    if (!currentTrack || queue.length === 0) return;
    
    const currentIndex = queue.findIndex(t => t.id === currentTrack.id);
    if (currentIndex !== -1 && currentIndex < queue.length - 1) {
      setCurrentTrack(queue[currentIndex + 1]);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setCurrentTrack(null);
    }
  };

  return (
    <TrackPlayerContext.Provider value={{ currentTrack, isPlaying, queue, playTrack, togglePlay, playNextTrack }}>
      {children}
    </TrackPlayerContext.Provider>
  );
};
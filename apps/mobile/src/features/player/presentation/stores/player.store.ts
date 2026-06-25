import { create } from 'zustand';

/**
 * UI mirror of the active audio player. expo-audio owns the real playback state;
 * this store holds a lightweight reflection so other surfaces (mini-player, tab bar)
 * can read "what's playing" without holding an AudioPlayer instance.
 */
interface PlayerState {
  currentTrackId: string | null;
  isPlaying: boolean;
  positionSec: number;
  setCurrentTrack: (id: string | null) => void;
  setPlaying: (isPlaying: boolean) => void;
  setPosition: (positionSec: number) => void;
  reset: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  currentTrackId: null,
  isPlaying: false,
  positionSec: 0,
  setCurrentTrack: (currentTrackId) => set({ currentTrackId }),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setPosition: (positionSec) => set({ positionSec }),
  reset: () => set({ currentTrackId: null, isPlaying: false, positionSec: 0 }),
}));

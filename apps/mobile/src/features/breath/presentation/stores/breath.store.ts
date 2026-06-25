import { create } from 'zustand';

/** The four breath phases plus the pre-start resting state. */
export type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'holdAfter' | 'idle';

/**
 * Pacer session state machine. The pacer screen owns the timers (per-phase durations
 * come from the preset pattern); this store holds the resulting position so the orb,
 * cycle dots, phase label and timer all read a single source of truth.
 */
interface BreathState {
  phase: BreathPhase;
  currentCycle: number;
  totalCycles: number;
  running: boolean;
  elapsedSec: number;
  /** Seed a fresh session for a preset (phase = inhale, cycle 1, not yet running). */
  start: (totalCycles: number) => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  /** Move to a specific phase; when wrapping into a new cycle the screen bumps currentCycle. */
  advancePhase: (phase: BreathPhase) => void;
  setCycle: (currentCycle: number) => void;
  tick: () => void;
}

export const useBreathStore = create<BreathState>((set) => ({
  phase: 'idle',
  currentCycle: 1,
  totalCycles: 0,
  running: false,
  elapsedSec: 0,
  start: (totalCycles) =>
    set({ phase: 'inhale', currentCycle: 1, totalCycles, running: true, elapsedSec: 0 }),
  pause: () => set({ running: false }),
  resume: () => set({ running: true }),
  reset: () =>
    set({ phase: 'idle', currentCycle: 1, totalCycles: 0, running: false, elapsedSec: 0 }),
  advancePhase: (phase) => set({ phase }),
  setCycle: (currentCycle) => set({ currentCycle }),
  tick: () => set((s) => ({ elapsedSec: s.elapsedSec + 1 })),
}));

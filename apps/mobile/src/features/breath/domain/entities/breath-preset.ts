/** The four-phase breath rhythm a preset drives the pacer with. All values in seconds. */
export interface BreathPattern {
  /** Inhale duration (orb expands 0.7 → 1.1). */
  inhaleSec: number;
  /** Hold after the inhale (orb stays expanded). */
  holdSec: number;
  /** Exhale duration (orb shrinks back). */
  exhaleSec: number;
  /** Hold after the exhale (orb stays small). 0 = skip this phase. */
  holdAfterSec: number;
  /** How many full in/hold/out/hold cycles make up a session. */
  cycles: number;
}

export type BreathPresetId = 'pyramid' | 'fire' | 'dna' | 'pineal' | 'custom';

/** The display + identity name; mirrors the kit's practice labels. */
export type BreathPresetName = 'Pyramid' | 'Fire' | 'DNA' | 'Pineal' | 'Custom';

export interface BreathPreset {
  id: BreathPresetId;
  name: BreathPresetName;
  /** Long-form title shown on the settings screen (e.g. "Pyramid Breathing"). */
  title: string;
  /** One-line description shown on the list + settings screens. */
  description: string;
  /** Lucide icon name for the list tile. */
  icon: string;
  pattern: BreathPattern;
  /** Accent ink used for this practice's chrome. */
  accent: string;
  /** Cover image (parchment / cosmos texture). */
  image: string;
}

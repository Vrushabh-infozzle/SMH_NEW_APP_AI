import type { BreathPresetDto } from '@/features/breath/data/dto/breath.dto';

const cover = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

/**
 * The breath practices offered in the pacer. Patterns are in seconds:
 * inhale · hold · exhale · holdAfter, repeated `cycles` times.
 * Pyramid mirrors the kit's 12·9·6·3 rhythm; the others are tuned to their intent.
 */
export const breathPresetsFixture: BreathPresetDto[] = [
  {
    id: 'pyramid',
    name: 'Pyramid',
    title: 'Pyramid Breathing',
    description: 'Rhythmic 12-9-6-3 breath to focus and center.',
    icon: 'Triangle',
    pattern: { inhale_sec: 12, hold_sec: 9, exhale_sec: 6, hold_after_sec: 3, cycles: 6 },
    accent: '#b8862f',
    image: cover('starmagic-breath-pyramid'),
  },
  {
    id: 'fire',
    name: 'Fire',
    title: 'Fire Breathing',
    description: 'Rapid breath to ignite and clear stagnant energy.',
    icon: 'Flame',
    pattern: { inhale_sec: 2, hold_sec: 0, exhale_sec: 2, hold_after_sec: 0, cycles: 20 },
    accent: '#e0533d',
    image: cover('starmagic-breath-fire'),
  },
  {
    id: 'dna',
    name: 'DNA',
    title: 'DNA Breathing',
    description: 'Spiral breathing for deep cellular renewal.',
    icon: 'Dna',
    pattern: { inhale_sec: 5, hold_sec: 2, exhale_sec: 7, hold_after_sec: 0, cycles: 8 },
    accent: '#3a8a86',
    image: cover('starmagic-breath-dna'),
  },
  {
    id: 'pineal',
    name: 'Pineal',
    title: 'Pineal Gland Activation',
    description: 'Awaken the third eye and inner sight.',
    icon: 'Eye',
    pattern: { inhale_sec: 4, hold_sec: 7, exhale_sec: 8, hold_after_sec: 4, cycles: 7 },
    accent: '#6abe3d',
    image: cover('starmagic-breath-pineal'),
  },
  {
    id: 'custom',
    name: 'Custom',
    title: 'Custom Timer',
    description: 'Design your own breath routine from scratch.',
    icon: 'Timer',
    pattern: { inhale_sec: 4, hold_sec: 4, exhale_sec: 4, hold_after_sec: 4, cycles: 8 },
    accent: '#b8862f',
    image: cover('starmagic-breath-custom'),
  },
];

/** Lookup used by the handler; defaults to the first (Pyramid) preset for unknown ids. */
export const breathPresetById = (id: string): BreathPresetDto =>
  breathPresetsFixture.find((p) => p.id === id) ?? breathPresetsFixture[0];

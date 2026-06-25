import type { TrackDto } from '@/features/player/data/dto/player.dto';

const art = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

/** Public domain sample loops (SoundHelix) stand in for real healing audio in mock mode. */
const SAMPLE = (n: number) => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`;

export const playerTracksFixture: TrackDto[] = [
  {
    id: 'freq-spa',
    kicker: 'SOUND HEALING',
    title: 'Frequency Spa',
    subtitle: '432Hz · Theta Descent',
    artwork: art('starmagic-garden'),
    audio_url: SAMPLE(1),
    duration_sec: 1800,
  },
  {
    id: 'pineal',
    kicker: 'ACTIVATION',
    title: 'Pineal Awakening',
    subtitle: '963Hz · Crown Opening',
    artwork: art('starmagic-yoga'),
    audio_url: SAMPLE(2),
    duration_sec: 1320,
  },
  {
    id: 'garden',
    kicker: 'SLEEP',
    title: 'The Magical Garden',
    subtitle: 'Delta Drift · Deep Rest',
    artwork: art('starmagic-garden2'),
    audio_url: SAMPLE(3),
    duration_sec: 3120,
  },
  {
    id: 'aura',
    kicker: 'HEALING',
    title: 'Aura Cleanse',
    subtitle: '528Hz · Field Reset',
    artwork: art('starmagic-aura'),
    audio_url: SAMPLE(4),
    duration_sec: 1320,
  },
];

/** Lookup used by the handler; defaults to the first (demo) track for unknown ids. */
export const playerTrackById = (id: string): TrackDto =>
  playerTracksFixture.find((t) => t.id === id) ?? playerTracksFixture[0];

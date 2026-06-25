import type {
  PlaylistDto,
  PlaylistDetailDto,
  VaultItemDto,
} from '@/features/playlist/data/dto/playlist.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/1000`;

export const playlistsFixture: PlaylistDto[] = [
  { id: 'liked', title: 'Liked Practices', cover_image: null, track_count: 24, icon: 'Heart' },
  { id: 'deep-sleep', title: 'Deep Sleep', cover_image: img('starmagic-sleep'), track_count: 12 },
  { id: 'morning-light', title: 'Morning Light', cover_image: null, track_count: 8, icon: 'ListMusic' },
  { id: 'forest-mind', title: 'Forest Mind', cover_image: img('starmagic-forest'), track_count: 16 },
  { id: 'focus-flow', title: 'Focus Flow', cover_image: null, track_count: 10, icon: 'ListMusic' },
];

const track = (
  id: string,
  title: string,
  duration: string,
  downloaded: boolean,
  seed: string,
): PlaylistDetailDto['tracks'][number] => ({
  id,
  title,
  artist: 'Star Magic',
  duration,
  artwork: img(seed),
  downloaded,
});

export const playlistDetailsFixture: Record<string, PlaylistDetailDto> = {
  'deep-sleep': {
    playlist: { id: 'deep-sleep', title: 'Evening Wind-Down', cover_image: img('starmagic-sleep'), track_count: 5 },
    tracks: [
      track('garden', 'The Magical Garden', '52 min', true, 'starmagic-garden2'),
      track('sleep-freq', 'Deep Sleep Frequency', '38 min', true, 'starmagic-aura'),
      track('light-language', 'Light Language for Inner Peace', '24 min', false, 'starmagic-mandala'),
      track('grounding', 'Grounding Meditation', '18 min', false, 'starmagic-forest'),
      track('abundance', 'Abundance Activation', '30 min', true, 'starmagic-yoga'),
    ],
  },
  liked: {
    playlist: { id: 'liked', title: 'Liked Practices', cover_image: img('starmagic-aura'), track_count: 3, icon: 'Heart' },
    tracks: [
      track('whispers', 'Whispers of Ancient Forest', '2:24', true, 'starmagic-forest'),
      track('celestial', 'Celestial Drift', '3:18', false, 'starmagic-mandala'),
      track('inner-sun', 'Inner Sun', '15 min', true, 'starmagic-garden'),
    ],
  },
  'morning-light': {
    playlist: { id: 'morning-light', title: 'Morning Light', cover_image: img('starmagic-garden'), track_count: 3, icon: 'ListMusic' },
    tracks: [
      track('sunrise', 'Sunrise Activation', '12 min', false, 'starmagic-garden'),
      track('clarity', 'Crystal Clarity', '20 min', true, 'starmagic-mandala'),
      track('breath', 'Morning Breathwork', '8 min', false, 'starmagic-aura'),
    ],
  },
};

export const vaultFixture: VaultItemDto[] = [
  { id: 'garden', title: 'The Magical Garden', image: img('starmagic-garden2'), size_label: '48 MB', downloaded: true },
  { id: 'sleep-freq', title: 'Deep Sleep Frequency', image: img('starmagic-aura'), size_label: '36 MB', downloaded: true },
  { id: 'abundance', title: 'Abundance Activation', image: img('starmagic-yoga'), size_label: '29 MB', downloaded: true },
  { id: 'pineal', title: 'Pineal Awakening', image: img('starmagic-mandala'), size_label: '0 MB', downloaded: false },
];

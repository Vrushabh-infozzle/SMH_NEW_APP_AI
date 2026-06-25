import type {
  CategoriesDto,
  ContentDetailDto,
  ContentItemDto,
} from '@/features/library/data/dto/library.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/1000`;

export const categoriesFixture: CategoriesDto = {
  categories: [
    { id: 'meditations', title: 'Meditations', icon: 'Sparkles', image: img('smh-cat-meditations'), count: 24 },
    { id: 'light', title: 'Light Language', icon: 'Sun', image: img('smh-cat-light'), count: 12 },
    { id: 'breathwork', title: 'Breathwork', icon: 'Wind', image: img('smh-cat-breath'), count: 8 },
    { id: 'yoga', title: 'Yoga', icon: 'Flower2', image: img('smh-cat-yoga'), count: 16 },
    { id: 'mystery', title: 'Mystery School', icon: 'BookOpen', image: img('smh-cat-mystery'), count: 10 },
  ],
};

// [id, title, kicker, duration, imageSeed, category, likeCount, unlocked]
const RAW: Array<[string, string, string, string, string, string, number, boolean]> = [
  ['inner-sun', 'Inner Sun', 'FOCUS', '15 min', 'smh-inner-sun', 'meditations', 142, true],
  ['lotus-calm', 'Lotus Calm', 'YOGA', '20 min', 'smh-lotus-calm', 'yoga', 88, true],
  ['magical-garden', 'The Magical Garden', 'SLEEP', '52 min', 'smh-magical-garden', 'meditations', 261, false],
  ['grounding', 'Grounding Meditation', 'HEAL', '18 min', 'smh-grounding', 'meditations', 73, true],
  ['light-inner-peace', 'Light Language for Inner Peace', 'ACTIVATION', '14 min', 'smh-light-peace', 'light', 54, true],
  ['cellular-awakening', 'Cellular Awakening', 'ACTIVATION', '22 min', 'smh-cellular', 'light', 39, false],
  ['morning-reset', 'Morning Reset', 'ENERGY', '5 min', 'smh-morning-reset', 'breathwork', 21, true],
  ['consciousness', 'The Nature of Consciousness', 'FOUNDATIONS', '34 min', 'smh-consciousness', 'mystery', 17, false],
];

export const contentFixture: ContentItemDto[] = RAW.map(
  ([id, title, kicker, duration, seed, category, like, unlocked]) => ({
    id,
    title,
    kicker,
    duration,
    image: img(seed),
    category,
    poster_image_medium: img(seed),
    like_count: like,
    liked: false,
    unlocked,
    video_url: '',
  }),
);

export const meditationsFixture: ContentItemDto[] = contentFixture.filter(
  (c) => c.category === 'meditations' || c.category === 'light',
);

const detailExtras: Record<
  string,
  Pick<ContentDetailDto, 'description' | 'movements' | 'author' | 'audio_url'>
> = {
  __default: {
    description:
      'A radiant focus meditation that draws light into your core, dissolving mental fog and igniting clear, grounded presence for the hours ahead.',
    author: 'Star Magic · Jerry Sargeant',
    audio_url: 'https://cdn.starmagic.dev/audio/default.mp3',
    movements: [
      { index: 1, title: 'Settling in', timestamp: '0:00' },
      { index: 2, title: 'Breath into the core', timestamp: '3:20' },
      { index: 3, title: 'Light visualization', timestamp: '7:10' },
      { index: 4, title: 'Return & ground', timestamp: '12:40' },
    ],
  },
};

export const contentDetailFixture = (id: string): ContentDetailDto => {
  const base =
    contentFixture.find((c) => c.id === id) ?? contentFixture[0];
  const extras = detailExtras[id] ?? detailExtras.__default;
  return { ...base, id, ...extras };
};

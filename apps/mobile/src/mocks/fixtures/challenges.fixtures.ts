import type { ChallengeDto, ChallengeDayDto } from '@/features/challenges/data/dto/challenges.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/400/400`;

const TOTAL = 14;
const REWARDS = [
  { id: 'r1', title: 'Cold Shower', detail: 'Deep focus tasks for 2+ hours', when: 'Today · 1:24 AM', amount: 150, currency: 'MGC' },
  { id: 'r2', title: 'Cold Shower', detail: '15-minute full-body stretch', when: 'Today · 3:45 AM', amount: 150, currency: 'MGC' },
  { id: 'r3', title: 'Cold Shower', detail: 'Nutritious meal, protein & fiber', when: 'Today · 7:12 AM', amount: 150, currency: 'MGC' },
];

/** Mutable so POST .../complete persists day progress across refetches in mock mode. */
export const challengeFixture: ChallengeDto = {
  id: 'healing-14',
  title: 'Healing 14 Days',
  description:
    'Embark on a 14-day journey to heal your mind, body, and soul. Daily guided meditation and mindful rituals help you build calm, focus, and lasting inner peace.',
  total_days: TOTAL,
  current_day: 3,
  days: Array.from({ length: TOTAL }, (_, i) => ({ day: i + 1, done: i + 1 <= 3 })),
  rewards: REWARDS,
};

const DAY_ITEMS: ChallengeDayDto['items'] = [
  { id: 'c1', title: 'Morning Intention Setting', meta: 'Meditation · 8 min', image: img('challenge-mandala'), done: false },
  { id: 'c2', title: 'Ancestral Release', meta: 'Healing · 18 min', image: img('challenge-forest'), done: false },
  { id: 'c3', title: 'Gratitude Reflection', meta: 'Journaling · 5 min', image: img('challenge-garden'), done: false },
];

export const challengeDayFixture = (day: number): ChallengeDayDto => ({
  day,
  challenge_title: 'HEALING 14 DAYS',
  title: 'Release & restore',
  subtitle: "Complete today's practices to continue your streak.",
  coins_reward: 25,
  items: DAY_ITEMS.map((i) => ({ ...i })),
});

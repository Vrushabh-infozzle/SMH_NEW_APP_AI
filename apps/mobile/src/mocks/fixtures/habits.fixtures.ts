import type { HabitDto, HabitDetailDto } from '@/features/habits/data/dto/habits.dto';

/** Mutable so POST /habits/:id/toggle persists across refetches in mock mode. */
export const habitsFixture: HabitDto[] = [
  { id: 'meditation', title: 'Morning meditation', icon: 'Moon', streak: 12, done_today: true, week_dots: [true, true, true, true, true, false, false] },
  { id: 'breathwork', title: 'Breathwork', icon: 'Wind', streak: 8, done_today: true, week_dots: [true, true, true, false, true, false, false] },
  { id: 'journaling', title: 'Evening journaling', icon: 'BookOpen', streak: 21, done_today: false, week_dots: [true, true, false, true, true, false, false] },
  { id: 'hydration', title: 'Hydration ritual', icon: 'Droplet', streak: 5, done_today: false, week_dots: [true, false, true, true, false, false, false] },
];

const NOTES: Record<string, string> = {
  meditation: 'Morning sit before checking my phone. Even 5 minutes resets the whole day.',
  breathwork: 'Three rounds of box breathing to soften the nervous system.',
  journaling: 'Three lines of gratitude before sleep keeps the mind clear.',
  hydration: 'Eight glasses through the day — start with one on waking.',
};

export const habitDetailFixture = (id: string): HabitDetailDto => {
  const base = habitsFixture.find((h) => h.id === id) ?? habitsFixture[0];
  return {
    id: base.id,
    title: base.title,
    icon: base.icon,
    frequency: 'Daily',
    streak: base.streak,
    done_today: base.done_today,
    grid_days: Array.from({ length: 14 }, (_, i) => i < Math.min(14, base.streak)),
    stats: [
      { label: 'Momentum', value: 'Strong' },
      { label: 'This week', value: '6 / 7' },
      { label: 'Coins', value: '+5 / day' },
    ],
    notes: NOTES[base.id] ?? NOTES.meditation,
    coins_reward: 5,
  };
};

import type { HabitDto, HabitDetailDto } from '../dto/habits.dto';
import type { Habit, HabitDetail } from '../../domain/entities/habit';

export const toHabit = (d: HabitDto): Habit => ({
  id: d.id,
  title: d.title,
  icon: d.icon,
  streak: d.streak,
  doneToday: d.done_today,
  weekDots: [...d.week_dots],
});

export const toHabitDetail = (d: HabitDetailDto): HabitDetail => ({
  id: d.id,
  title: d.title,
  icon: d.icon,
  frequency: d.frequency,
  streak: d.streak,
  doneToday: d.done_today,
  gridDays: [...d.grid_days],
  stats: d.stats.map((s) => ({ label: s.label, value: s.value })),
  notes: d.notes,
  coinsReward: d.coins_reward,
});

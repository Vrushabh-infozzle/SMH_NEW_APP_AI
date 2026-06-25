import type { AppResult } from '@/core/errors/app-error';
import type { Habit, HabitDetail } from '../entities/habit';

export interface HabitsRepository {
  getHabits(): Promise<AppResult<Habit[]>>;
  getHabit(id: string): Promise<AppResult<HabitDetail>>;
  toggleHabit(id: string): Promise<AppResult<Habit>>;
}

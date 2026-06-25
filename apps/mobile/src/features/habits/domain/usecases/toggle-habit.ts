import type { HabitsRepository } from '../repositories/habits.repository';

export const toggleHabit = (repo: HabitsRepository, id: string) => repo.toggleHabit(id);

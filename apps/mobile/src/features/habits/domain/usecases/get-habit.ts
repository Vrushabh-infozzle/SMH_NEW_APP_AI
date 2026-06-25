import type { HabitsRepository } from '../repositories/habits.repository';

export const getHabit = (repo: HabitsRepository, id: string) => repo.getHabit(id);

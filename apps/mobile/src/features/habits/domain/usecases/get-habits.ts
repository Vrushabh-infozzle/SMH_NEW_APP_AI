import type { HabitsRepository } from '../repositories/habits.repository';

export const getHabits = (repo: HabitsRepository) => repo.getHabits();

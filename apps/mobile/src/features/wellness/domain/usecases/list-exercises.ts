import type { WellnessRepository } from '../repositories/wellness.repository';

export const listExercises = (repo: WellnessRepository) => repo.listExercises();

import type { NutritionRepository } from '../repositories/nutrition.repository';

export const getToday = (repo: NutritionRepository) => repo.getToday();

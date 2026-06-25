import type { NutritionRepository } from '../repositories/nutrition.repository';
import type { MealInput } from '../entities/nutrition-day';

export const logMeal = (repo: NutritionRepository, meal: MealInput) => repo.logMeal(meal);

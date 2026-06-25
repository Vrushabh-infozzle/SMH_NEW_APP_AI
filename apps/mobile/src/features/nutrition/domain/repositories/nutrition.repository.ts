import type { AppResult } from '@/core/errors/app-error';
import type { NutritionDay, MealInput, MealAck } from '../entities/nutrition-day';

export interface NutritionRepository {
  getToday(): Promise<AppResult<NutritionDay>>;
  logMeal(meal: MealInput): Promise<AppResult<MealAck>>;
}

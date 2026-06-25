import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { NutritionRepository } from '../../domain/repositories/nutrition.repository';
import type { NutritionDay, MealInput, MealAck } from '../../domain/entities/nutrition-day';
import { NutritionRemoteDataSource } from '../datasources/nutrition.remote';
import { toNutritionDay, toMealAck } from '../mappers/nutrition.mapper';

export class NutritionRepositoryImpl implements NutritionRepository {
  constructor(private readonly remote: NutritionRemoteDataSource) {}

  async getToday(): Promise<AppResult<NutritionDay>> {
    try {
      return ok(toNutritionDay(await this.remote.getToday()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async logMeal(meal: MealInput): Promise<AppResult<MealAck>> {
    try {
      return ok(toMealAck(await this.remote.logMeal(meal)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}

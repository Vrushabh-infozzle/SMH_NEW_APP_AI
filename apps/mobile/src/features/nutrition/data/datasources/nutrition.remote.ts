import { httpClient } from '@/core/http/client';
import {
  NutritionDayDtoSchema,
  MealAckDtoSchema,
  type NutritionDayDto,
  type MealAckDto,
} from '../dto/nutrition.dto';
import { toLogMealDto } from '../mappers/nutrition.mapper';
import type { MealInput } from '../../domain/entities/nutrition-day';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class NutritionRemoteDataSource {
  async getToday(): Promise<NutritionDayDto> {
    const res = await httpClient.get('/nutrition/today');
    return NutritionDayDtoSchema.parse(res.data);
  }

  async logMeal(meal: MealInput): Promise<MealAckDto> {
    const res = await httpClient.post('/nutrition/meals', toLogMealDto(meal));
    return MealAckDtoSchema.parse(res.data);
  }
}

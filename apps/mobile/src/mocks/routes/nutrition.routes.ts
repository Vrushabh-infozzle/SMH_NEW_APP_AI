import { type Route, path } from './types';
import type { LogMealDto } from '@/features/nutrition/data/dto/nutrition.dto';
import { nutritionDayFixture, mealAckFixture } from '../fixtures/nutrition.fixtures';

export const nutritionRoutes: Route[] = [
  { method: 'GET', pattern: path('/nutrition/today'), handle: () => ({ data: nutritionDayFixture }) },
  {
    method: 'POST',
    pattern: path('/nutrition/meals'),
    handle: (ctx) => ({ status: 201, data: mealAckFixture(ctx.body as LogMealDto) }),
  },
];

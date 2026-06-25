import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import type { LogMealDto } from '@/features/nutrition/data/dto/nutrition.dto';
import { scenarios, delay, LATENCY } from '../scenarios';
import { nutritionDayFixture, mealAckFixture } from '../fixtures/nutrition.fixtures';

const base = env.apiUrl;

export const nutritionHandlers = [
  http.get(`${base}/nutrition/today`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty')
      return HttpResponse.json({
        ...nutritionDayFixture,
        calories_consumed: 0,
        macros: {
          protein: { current: 0, goal: nutritionDayFixture.macros.protein.goal },
          carbs: { current: 0, goal: nutritionDayFixture.macros.carbs.goal },
          fat: { current: 0, goal: nutritionDayFixture.macros.fat.goal },
        },
        meals: [],
      });
    return HttpResponse.json(nutritionDayFixture);
  }),

  http.post(`${base}/nutrition/meals`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not log your meal.' }, { status: 500 });
    const body = (await request.json()) as LogMealDto;
    return HttpResponse.json(mealAckFixture(body), { status: 201 });
  }),
];

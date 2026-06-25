import type { NutritionDayDto, MealAckDto, LogMealDto } from '@/features/nutrition/data/dto/nutrition.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

export const nutritionDayFixture: NutritionDayDto = {
  calorie_goal: 2000,
  calories_consumed: 1400,
  macros: {
    protein: { current: 112, goal: 140 },
    carbs: { current: 112, goal: 250 },
    fat: { current: 58, goal: 70 },
  },
  meals: [
    { id: 'm1', name: 'Oatmeal with Blueberries', kcal: 320, time: '08:00 AM', image: img('smh-oatmeal') },
    { id: 'm2', name: 'Grilled Chicken Salad with Avocado', kcal: 480, time: '12:30 PM', image: img('smh-salad') },
    { id: 'm3', name: 'Salmon, Quinoa & Steamed Broccoli', kcal: 600, time: '07:00 PM', image: img('smh-salmon') },
  ],
};

let seq = 0;

/** Builds an ack for a freshly logged meal, echoing the posted body with a server-assigned id + time. */
export function mealAckFixture(body: LogMealDto): MealAckDto {
  seq += 1;
  return {
    id: `m-new-${seq}`,
    name: body.name,
    kcal: body.kcal,
    time: '09:30 AM',
    image: body.image,
  };
}

import type {
  MealDto,
  MacroProgressDto,
  NutritionDayDto,
  MealAckDto,
  LogMealDto,
} from '../dto/nutrition.dto';
import type {
  Meal,
  MacroProgress,
  NutritionDay,
  MealAck,
  MealInput,
} from '../../domain/entities/nutrition-day';

export const toMeal = (d: MealDto): Meal => ({
  id: d.id,
  name: d.name,
  kcal: d.kcal,
  time: d.time,
  image: d.image,
});

const toMacroProgress = (d: MacroProgressDto): MacroProgress => ({
  current: d.current,
  goal: d.goal,
});

export const toNutritionDay = (d: NutritionDayDto): NutritionDay => ({
  calorieGoal: d.calorie_goal,
  caloriesConsumed: d.calories_consumed,
  macros: {
    protein: toMacroProgress(d.macros.protein),
    carbs: toMacroProgress(d.macros.carbs),
    fat: toMacroProgress(d.macros.fat),
  },
  meals: d.meals.map(toMeal),
});

export const toMealAck = (d: MealAckDto): MealAck => ({
  id: d.id,
  name: d.name,
  kcal: d.kcal,
  time: d.time,
  image: d.image,
});

/** Domain → snake_case request body for POST /nutrition/meals. */
export const toLogMealDto = (meal: MealInput): LogMealDto => ({
  name: meal.name,
  kcal: meal.kcal,
  meal_type: meal.mealType,
  protein: meal.protein,
  carbs: meal.carbs,
  fat: meal.fat,
  image: meal.image,
});

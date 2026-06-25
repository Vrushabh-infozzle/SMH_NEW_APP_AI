/** A single logged meal in the day's intake. */
export interface Meal {
  id: string;
  name: string;
  kcal: number;
  time: string;
  image: string;
}

/** One macro nutrient's progress toward its daily goal (grams). */
export interface MacroProgress {
  current: number;
  goal: number;
}

/** The three tracked macronutrients. */
export interface Macros {
  protein: MacroProgress;
  carbs: MacroProgress;
  fat: MacroProgress;
}

/** Today's nutrition: the calorie goal, what's been consumed, macro rings and meal log. */
export interface NutritionDay {
  calorieGoal: number;
  caloriesConsumed: number;
  macros: Macros;
  meals: Meal[];
}

/** A meal the user wants to log (no id yet — the server assigns one). */
export interface MealInput {
  name: string;
  kcal: number;
  mealType: string;
  protein: number;
  carbs: number;
  fat: number;
  image: string;
}

/** The server's acknowledgement of a logged meal. */
export interface MealAck {
  id: string;
  name: string;
  kcal: number;
  time: string;
  image: string;
}

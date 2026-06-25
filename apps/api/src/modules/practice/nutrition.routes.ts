import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { todayKey, clockLabel } from '../../lib/dates';

const DEFAULT_GOAL = { calorieGoal: 2000, proteinGoal: 140, carbsGoal: 250, fatGoal: 70 };

export async function nutritionRoutes(app: FastifyInstance) {
  app.get('/nutrition/today', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const [goal, meals] = await Promise.all([
      prisma.nutritionGoal.findUnique({ where: { userId } }),
      prisma.meal.findMany({ where: { userId, logDate: todayKey() }, orderBy: { loggedAt: 'asc' } }),
    ]);
    const g = goal ?? DEFAULT_GOAL;
    const sum = (k: 'kcal' | 'protein' | 'carbs' | 'fat') => meals.reduce((a, m) => a + m[k], 0);
    return {
      calorie_goal: g.calorieGoal,
      calories_consumed: sum('kcal'),
      macros: {
        protein: { current: sum('protein'), goal: g.proteinGoal },
        carbs: { current: sum('carbs'), goal: g.carbsGoal },
        fat: { current: sum('fat'), goal: g.fatGoal },
      },
      meals: meals.map((m) => ({
        id: m.id,
        name: m.name,
        kcal: m.kcal,
        time: clockLabel(m.loggedAt),
        image: m.image,
      })),
    };
  });

  app.post('/nutrition/meals', { preHandler: requireAuth }, async (req, reply) => {
    const userId = req.authUser!.id;
    const b = (req.body ?? {}) as {
      name?: string;
      kcal?: number;
      meal_type?: string;
      protein?: number;
      carbs?: number;
      fat?: number;
      image?: string;
    };
    const meal = await prisma.meal.create({
      data: {
        userId,
        logDate: todayKey(),
        name: b.name ?? 'Meal',
        kcal: Math.max(0, Math.trunc(b.kcal ?? 0)),
        mealType: b.meal_type ?? 'snack',
        protein: Math.max(0, Math.trunc(b.protein ?? 0)),
        carbs: Math.max(0, Math.trunc(b.carbs ?? 0)),
        fat: Math.max(0, Math.trunc(b.fat ?? 0)),
        image: b.image ?? '',
      },
    });
    return reply.status(201).send({
      id: meal.id,
      name: meal.name,
      kcal: meal.kcal,
      time: clockLabel(meal.loggedAt),
      image: meal.image,
    });
  });
}

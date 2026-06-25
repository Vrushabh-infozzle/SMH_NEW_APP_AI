import { type Route, path } from './types';
import { habitsFixture, habitDetailFixture } from '../fixtures/habits.fixtures';

export const habitsRoutes: Route[] = [
  {
    method: 'POST',
    pattern: path('/habits/:id/toggle'),
    handle: (ctx) => {
      const habit = habitsFixture.find((h) => h.id === ctx.params.id) ?? habitsFixture[0];
      habit.done_today = !habit.done_today;
      habit.streak = Math.max(0, habit.streak + (habit.done_today ? 1 : -1));
      return { data: habit };
    },
  },
  {
    method: 'GET',
    pattern: path('/habits/:id'),
    handle: (ctx) => ({ data: habitDetailFixture(ctx.params.id) }),
  },
  {
    method: 'GET',
    pattern: path('/habits'),
    handle: () => ({ data: { habits: habitsFixture } }),
  },
];

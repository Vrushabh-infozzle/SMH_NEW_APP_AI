import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { habitsFixture, habitDetailFixture } from '../fixtures/habits.fixtures';

const base = env.apiUrl;

export const habitsHandlers = [
  http.get(`${base}/habits`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ habits: [] });
    return HttpResponse.json({ habits: habitsFixture });
  }),

  http.get(`${base}/habits/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const id = String(params.id);
    if (!habitsFixture.some((h) => h.id === id))
      return HttpResponse.json({ message: 'Habit not found' }, { status: 404 });
    return HttpResponse.json(habitDetailFixture(id));
  }),

  http.post(`${base}/habits/:id/toggle`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not update ritual.' }, { status: 500 });
    const id = String(params.id);
    const habit = habitsFixture.find((h) => h.id === id);
    if (!habit) return HttpResponse.json({ message: 'Habit not found' }, { status: 404 });
    habit.done_today = !habit.done_today;
    habit.streak = Math.max(0, habit.streak + (habit.done_today ? 1 : -1));
    return HttpResponse.json(habit);
  }),
];

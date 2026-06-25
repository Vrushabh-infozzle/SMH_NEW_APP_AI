import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { challengeFixture, challengeDayFixture } from '../fixtures/challenges.fixtures';

const base = env.apiUrl;

export const challengesHandlers = [
  http.get(`${base}/challenges/active`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty')
      return HttpResponse.json({
        ...challengeFixture,
        current_day: 0,
        days: challengeFixture.days.map((d) => ({ day: d.day, done: false })),
        rewards: [],
      });
    return HttpResponse.json(challengeFixture);
  }),

  http.get(`${base}/challenges/active/days/:day`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const day = Number(params.day);
    if (!Number.isFinite(day) || day < 1 || day > challengeFixture.total_days)
      return HttpResponse.json({ message: 'Day not found' }, { status: 404 });
    return HttpResponse.json(challengeDayFixture(day));
  }),

  http.post(`${base}/challenges/active/days/:day/complete`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not complete this day.' }, { status: 500 });
    const day = Number(params.day);
    const entry = challengeFixture.days.find((d) => d.day === day);
    if (!entry) return HttpResponse.json({ message: 'Day not found' }, { status: 404 });
    entry.done = true;
    challengeFixture.current_day = challengeFixture.days.filter((d) => d.done).length;
    return HttpResponse.json(challengeFixture);
  }),
];

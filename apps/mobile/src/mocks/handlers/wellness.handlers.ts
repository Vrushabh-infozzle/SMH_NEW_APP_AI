import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { exercisesFixture, yogaFixture } from '../fixtures/wellness.fixtures';

const base = env.apiUrl;

export const wellnessHandlers = [
  http.get(`${base}/wellness/exercises`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ items: [] });
    return HttpResponse.json({ items: exercisesFixture });
  }),

  http.get(`${base}/wellness/yoga`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ items: [] });
    return HttpResponse.json({ items: yogaFixture });
  }),
];

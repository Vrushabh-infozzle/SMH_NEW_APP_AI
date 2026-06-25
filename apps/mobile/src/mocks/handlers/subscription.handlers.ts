import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { plansFixture } from '../fixtures/subscription.fixtures';

const base = env.apiUrl;

export const subscriptionHandlers = [
  http.get(`${base}/plans`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ plans: [] });
    return HttpResponse.json(plansFixture);
  }),
];

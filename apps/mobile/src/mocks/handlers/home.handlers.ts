import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { homeFeedFixture } from '../fixtures/home.fixtures';

const base = env.apiUrl;

export const homeHandlers = [
  http.get(`${base}/home/feed`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty')
      return HttpResponse.json({ ...homeFeedFixture, continue: null, rail: [], quiet_practices: [] });
    return HttpResponse.json(homeFeedFixture);
  }),
];

import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { sessionFixture } from '../fixtures/auth.fixtures';

const base = env.apiUrl;

export const authHandlers = [
  http.post(`${base}/auth/login`, async () => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
    return HttpResponse.json(sessionFixture);
  }),
  http.post(`${base}/auth/register`, async () => {
    await delay(LATENCY[scenarios.get()]);
    return HttpResponse.json(sessionFixture);
  }),
  http.post(`${base}/auth/forgot-password`, async () => {
    await delay(LATENCY[scenarios.get()]);
    return HttpResponse.json({ ok: true });
  }),
];

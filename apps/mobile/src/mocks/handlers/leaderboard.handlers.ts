import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { leaderboardFixture } from '../fixtures/leaderboard.fixtures';

const base = env.apiUrl;

export const leaderboardHandlers = [
  http.get(`${base}/leaderboard`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ entries: [] });
    return HttpResponse.json(leaderboardFixture);
  }),
];

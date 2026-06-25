import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { playerTrackById } from '../fixtures/player.fixtures';

const base = env.apiUrl;

export const playerHandlers = [
  http.get(`${base}/tracks/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const id = String(params.id);
    return HttpResponse.json(playerTrackById(id));
  }),
];

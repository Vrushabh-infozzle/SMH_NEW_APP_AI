import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import {
  playlistsFixture,
  playlistDetailsFixture,
  vaultFixture,
} from '../fixtures/playlist.fixtures';

const base = env.apiUrl;

export const playlistHandlers = [
  http.get(`${base}/playlists`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ playlists: [] });
    return HttpResponse.json({ playlists: playlistsFixture });
  }),

  http.get(`${base}/playlists/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const id = String(params.id);
    const detail = playlistDetailsFixture[id] ?? playlistDetailsFixture['deep-sleep'];
    if (s === 'empty') return HttpResponse.json({ ...detail, tracks: [] });
    return HttpResponse.json(detail);
  }),

  http.get(`${base}/vault`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ items: [] });
    return HttpResponse.json({ items: vaultFixture });
  }),
];

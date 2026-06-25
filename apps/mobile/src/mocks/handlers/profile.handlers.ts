import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import {
  profileFixture,
  applyProfilePatch,
  notificationsFixture,
} from '../fixtures/profile.fixtures';

const base = env.apiUrl;

export const profileHandlers = [
  http.get(`${base}/me`, async () => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    return HttpResponse.json(profileFixture);
  }),

  http.put(`${base}/me`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: "Couldn't save your changes." }, { status: 500 });
    const body = (await request.json()) as { name?: string; email?: string } | null;
    const name = (body?.name ?? '').trim();
    if (!name) return HttpResponse.json({ message: 'Name cannot be empty' }, { status: 422 });
    return HttpResponse.json(applyProfilePatch({ name, email: body?.email }));
  }),

  http.post(`${base}/me/change-password`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: "Couldn't update your password." }, { status: 500 });
    const body = (await request.json()) as { current_password?: string; new_password?: string } | null;
    if (!body?.current_password || !body?.new_password)
      return HttpResponse.json({ message: 'Both passwords are required' }, { status: 422 });
    return new HttpResponse(null, { status: 204 });
  }),

  http.delete(`${base}/me`, async () => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: "Couldn't delete your account." }, { status: 500 });
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${base}/notifications`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ notifications: [] });
    return HttpResponse.json({ notifications: notificationsFixture });
  }),
];

import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';

const base = env.apiUrl;

/** OTP verification handlers (split from auth.handlers to avoid touching the base file). */
export const authExtraHandlers = [
  http.post(`${base}/auth/verify-otp`, async () => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'That code is invalid or expired.' }, { status: 422 });
    return HttpResponse.json({ ok: true });
  }),
  http.post(`${base}/auth/resend-otp`, async () => {
    await delay(LATENCY[scenarios.get()]);
    return HttpResponse.json({ ok: true });
  }),
];

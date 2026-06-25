import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { onboardingConfigFixture, guidesFixture } from '../fixtures/onboarding.fixtures';

const base = env.apiUrl;

export const onboardingHandlers = [
  http.get(`${base}/onboarding/config`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty')
      return HttpResponse.json({
        ...onboardingConfigFixture,
        goals: [],
        practices: [],
        experience_levels: [],
        guidance_styles: [],
        reminder_options: [],
      });
    return HttpResponse.json(onboardingConfigFixture);
  }),

  http.get(`${base}/guides`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ guides: [] });
    return HttpResponse.json(guidesFixture);
  }),

  http.post(`${base}/onboarding`, async () => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not save your answers.' }, { status: 500 });
    return HttpResponse.json({ ok: true });
  }),
];

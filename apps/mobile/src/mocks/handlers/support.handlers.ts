import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { faqFixture, termsFixture, privacyFixture } from '../fixtures/support.fixtures';

const base = env.apiUrl;

export const supportHandlers = [
  // FAQ list.
  http.get(`${base}/support/faq`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ items: [] });
    return HttpResponse.json(faqFixture);
  }),

  // Legal documents — terms | privacy.
  http.get(`${base}/support/legal/:kind`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });

    if (params.kind === 'terms') return HttpResponse.json(termsFixture);
    if (params.kind === 'privacy') return HttpResponse.json(privacyFixture);
    return HttpResponse.json({ message: 'Document not found' }, { status: 404 });
  }),
];

import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { eventsFixture, workshopsFixture, bookingFixture } from '../fixtures/events.fixtures';

const base = env.apiUrl;

export const eventsHandlers = [
  // Marketplace list — supports an optional ?type= filter.
  http.get(`${base}/events`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ events: [] });

    const type = new URL(request.url).searchParams.get('type');
    const events =
      type && type !== 'All' ? eventsFixture.filter((e) => e.type === type) : eventsFixture;
    return HttpResponse.json({ events });
  }),

  // Event detail.
  http.get(`${base}/events/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });

    const event = eventsFixture.find((e) => e.id === params.id);
    if (!event) return HttpResponse.json({ message: 'Event not found' }, { status: 404 });
    return HttpResponse.json(event);
  }),

  // Reserve a place — returns the booking acknowledgement.
  http.post(`${base}/events/:id/book`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not complete your booking.' }, { status: 500 });

    const event = eventsFixture.find((e) => e.id === params.id);
    if (!event) return HttpResponse.json({ message: 'Event not found' }, { status: 404 });
    return HttpResponse.json(bookingFixture(event), { status: 201 });
  }),

  // Live workshops list.
  http.get(`${base}/workshops`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ workshops: [] });
    return HttpResponse.json({ workshops: workshopsFixture });
  }),
];

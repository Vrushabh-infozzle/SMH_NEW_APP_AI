import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import {
  categoriesFixture,
  contentDetailFixture,
  contentFixture,
  meditationsFixture,
} from '../fixtures/library.fixtures';

const base = env.apiUrl;

export const libraryHandlers = [
  http.get(`${base}/categories`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ categories: [] });
    return HttpResponse.json(categoriesFixture);
  }),

  http.get(`${base}/content`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ content: [] });
    const category = new URL(request.url).searchParams.get('category');
    const content = category
      ? contentFixture.filter((c) => c.category === category)
      : contentFixture;
    return HttpResponse.json({ content });
  }),

  http.get(`${base}/content/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const id = String(params.id);
    if (!contentFixture.some((c) => c.id === id))
      return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    return HttpResponse.json(contentDetailFixture(id));
  }),

  http.get(`${base}/meditations`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ content: [] });
    return HttpResponse.json({ content: meditationsFixture });
  }),
];

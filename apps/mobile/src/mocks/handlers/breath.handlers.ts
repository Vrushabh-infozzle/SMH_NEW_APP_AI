import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { breathPresetsFixture, breathPresetById } from '../fixtures/breath.fixtures';

const base = env.apiUrl;

export const breathHandlers = [
  http.get(`${base}/breath/presets`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ presets: [] });
    return HttpResponse.json({ presets: breathPresetsFixture });
  }),

  http.get(`${base}/breath/presets/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const id = String(params.id);
    return HttpResponse.json(breathPresetById(id));
  }),

  http.post(`${base}/breath/sessions`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not save session.' }, { status: 500 });
    const body = (await request.json().catch(() => ({}))) as {
      preset_id?: string;
      duration_sec?: number;
    };
    return HttpResponse.json({
      id: `bs_${Date.now()}`,
      preset_id: body.preset_id ?? 'pyramid',
      duration_sec: body.duration_sec ?? 0,
    });
  }),
];

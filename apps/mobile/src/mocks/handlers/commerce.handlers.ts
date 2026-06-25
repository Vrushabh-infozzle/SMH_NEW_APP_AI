import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { cartFixture, ordersFixture, SERVICE_FEE } from '../fixtures/commerce.fixtures';
import type { CartItemDto } from '@/features/commerce/data/dto/commerce.dto';

const base = env.apiUrl;

export const commerceHandlers = [
  http.get(`${base}/cart`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ items: [] });
    return HttpResponse.json(cartFixture);
  }),

  http.get(`${base}/orders`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ orders: [] });
    return HttpResponse.json(ordersFixture);
  }),

  http.post(`${base}/orders`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not place order.' }, { status: 500 });

    const body = (await request.json().catch(() => ({}))) as {
      items?: { id?: string; qty?: number }[];
    };
    const reqItems = body.items ?? [];

    // Resolve each requested line against the known cart catalogue; fall back to a stub.
    const known = cartFixture.items;
    const items: CartItemDto[] = reqItems.map((r, i) => {
      const match = known.find((k) => k.id === r.id);
      const qty = r.qty ?? 1;
      if (match) return { ...match, qty };
      return {
        id: r.id ?? `line_${i}`,
        title: 'Star Magic Event',
        subtitle: 'Live Session',
        price: 0,
        qty,
        image: 'https://picsum.photos/seed/order-line/240/240',
      };
    });

    const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    const total = subtotal + SERVICE_FEE;

    return HttpResponse.json({
      id: `ord_${Date.now()}`,
      items,
      total,
      status: 'confirmed',
      date: new Date().toISOString(),
    });
  }),
];

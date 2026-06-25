import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import { managedSubscriptionFixture, paymentMethodsFixture } from '../fixtures/payments.fixtures';
import type { PaymentMethodDto } from '@/features/payments/data/dto/payments.dto';

const base = env.apiUrl;

/** Infer a card brand from the leading digits (Visa 4, Mastercard 5, Amex 3). */
function inferBrand(number: string): PaymentMethodDto['brand'] {
  const n = number.replace(/\D/g, '');
  if (n.startsWith('4')) return 'visa';
  if (n.startsWith('5') || n.startsWith('2')) return 'mastercard';
  if (n.startsWith('34') || n.startsWith('37')) return 'amex';
  if (n.startsWith('6')) return 'discover';
  return 'visa';
}

export const paymentsHandlers = [
  http.get(`${base}/subscription/manage`, async () => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    return HttpResponse.json(managedSubscriptionFixture);
  }),

  http.get(`${base}/payment-methods`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ methods: [] });
    return HttpResponse.json(paymentMethodsFixture);
  }),

  http.post(`${base}/payment-methods`, async ({ request }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not add card.' }, { status: 500 });

    const body = (await request.json().catch(() => ({}))) as {
      number?: string;
      expiry?: string;
    };
    const number = body.number ?? '4242424242424242';
    const expiry = (body.expiry ?? '09/28').replace(/\s/g, '');

    const method: PaymentMethodDto = {
      id: `pm_${Date.now()}`,
      brand: inferBrand(number),
      last4: number.replace(/\D/g, '').slice(-4) || '4242',
      expiry,
      is_default: true,
    };
    return HttpResponse.json(method);
  }),
];

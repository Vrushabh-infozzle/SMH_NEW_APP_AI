import { type Route, path } from './types';
import { managedSubscriptionFixture, paymentMethodsFixture } from '../fixtures/payments.fixtures';
import type { PaymentMethodDto } from '@/features/payments/data/dto/payments.dto';

/** Infer a card brand from the leading digits (Visa 4, Mastercard 5, Amex 3). */
function inferBrand(number: string): PaymentMethodDto['brand'] {
  const n = number.replace(/\D/g, '');
  if (n.startsWith('4')) return 'visa';
  if (n.startsWith('5') || n.startsWith('2')) return 'mastercard';
  if (n.startsWith('34') || n.startsWith('37')) return 'amex';
  if (n.startsWith('6')) return 'discover';
  return 'visa';
}

export const paymentsRoutes: Route[] = [
  {
    method: 'GET',
    pattern: path('/subscription/manage'),
    handle: () => ({ data: managedSubscriptionFixture }),
  },

  { method: 'GET', pattern: path('/payment-methods'), handle: () => ({ data: paymentMethodsFixture }) },

  // Add a card — derives the new payment method from the request body.
  {
    method: 'POST',
    pattern: path('/payment-methods'),
    handle: (ctx) => {
      const body = (ctx.body ?? {}) as { number?: string; expiry?: string };
      const number = body.number ?? '4242424242424242';
      const expiry = (body.expiry ?? '09/28').replace(/\s/g, '');

      const method: PaymentMethodDto = {
        id: `pm_${Date.now()}`,
        brand: inferBrand(number),
        last4: number.replace(/\D/g, '').slice(-4) || '4242',
        expiry,
        is_default: true,
      };
      return { data: method };
    },
  },
];

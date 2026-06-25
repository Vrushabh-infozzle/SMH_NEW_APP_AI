import { type Route, path } from './types';
import { cartFixture, ordersFixture, SERVICE_FEE } from '../fixtures/commerce.fixtures';
import type { CartItemDto } from '@/features/commerce/data/dto/commerce.dto';

export const commerceRoutes: Route[] = [
  { method: 'GET', pattern: path('/cart'), handle: () => ({ data: cartFixture }) },

  { method: 'GET', pattern: path('/orders'), handle: () => ({ data: ordersFixture }) },

  // Place order — resolves requested lines against the cart catalogue, computes the total.
  {
    method: 'POST',
    pattern: path('/orders'),
    handle: (ctx) => {
      const body = (ctx.body ?? {}) as { items?: { id?: string; qty?: number }[] };
      const reqItems = body.items ?? [];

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

      return {
        data: {
          id: `ord_${Date.now()}`,
          items,
          total,
          status: 'confirmed',
          date: new Date().toISOString(),
        },
      };
    },
  },
];

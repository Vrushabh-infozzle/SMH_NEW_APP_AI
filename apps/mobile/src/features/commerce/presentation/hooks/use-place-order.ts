import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';
import type { CartItem } from '../../domain/entities/cart-item';

/**
 * Place-order mutation. The use-case returns Result (never throws); callers branch on result.ok.
 * On success we invalidate the orders list (and the cart) so they refetch.
 */
export function usePlaceOrder() {
  const { commerce } = useServices();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: CartItem[]) => commerce.placeOrder(items),
    onSuccess: (r) => {
      if (r.ok) {
        void qc.invalidateQueries({ queryKey: qk.commerce.orders });
        void qc.invalidateQueries({ queryKey: qk.commerce.cart });
      }
    },
  });
}

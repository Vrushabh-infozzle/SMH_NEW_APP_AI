import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useCart() {
  const { commerce } = useServices();
  return useQuery({
    queryKey: qk.commerce.cart,
    queryFn: async () => {
      const r = await commerce.getCart();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

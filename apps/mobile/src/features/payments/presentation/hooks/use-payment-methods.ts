import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function usePaymentMethods() {
  const { payments } = useServices();
  return useQuery({
    queryKey: qk.payments.methods,
    queryFn: async () => {
      const r = await payments.getPaymentMethods();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

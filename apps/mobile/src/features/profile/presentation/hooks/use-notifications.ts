import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hook unwraps Result → throws on error so react-query's error state drives the UI. */
export function useNotifications() {
  const { profile } = useServices();
  return useQuery({
    queryKey: qk.profile.notifications,
    queryFn: async () => {
      const r = await profile.getNotifications();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

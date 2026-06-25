import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hook — unwraps Result → throws on error so react-query's error state drives the UI. */
export function useTrack(id: string) {
  const { player } = useServices();
  return useQuery({
    queryKey: qk.player.track(id),
    queryFn: async () => {
      const r = await player.getTrack(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
    enabled: id.length > 0,
  });
}

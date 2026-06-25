import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function usePlaylist(id: string) {
  const { playlist } = useServices();
  return useQuery({
    queryKey: qk.playlist.detail(id),
    enabled: !!id,
    queryFn: async () => {
      const r = await playlist.getPlaylist(id);
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

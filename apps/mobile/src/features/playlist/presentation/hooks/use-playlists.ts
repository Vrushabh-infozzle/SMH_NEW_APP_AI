import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function usePlaylists() {
  const { playlist } = useServices();
  return useQuery({
    queryKey: qk.playlist.list,
    queryFn: async () => {
      const r = await playlist.getPlaylists();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

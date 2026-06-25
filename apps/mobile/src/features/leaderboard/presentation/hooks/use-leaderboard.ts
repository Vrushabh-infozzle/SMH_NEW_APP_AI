import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useLeaderboard() {
  const { leaderboard } = useServices();
  return useQuery({
    queryKey: qk.leaderboard.board,
    queryFn: async () => {
      const r = await leaderboard.getLeaderboard();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

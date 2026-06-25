import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';

/**
 * Stories strip. Uses qk.community.stories once added to keys.ts
 * (report instructs: stories: ['community','stories']). Falls back to the
 * same literal tuple so the hook is functional in the meantime.
 */
const STORIES_KEY = ['community', 'stories'] as const;

/** Query hooks unwrap Result → throw on error so react-query's error state drives the UI. */
export function useStories() {
  const { community } = useServices();
  return useQuery({
    queryKey: STORIES_KEY,
    queryFn: async () => {
      const r = await community.getStories();
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

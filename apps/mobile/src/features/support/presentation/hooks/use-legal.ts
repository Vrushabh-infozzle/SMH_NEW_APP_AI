import { useQuery } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import { qk } from '@/core/query/keys';
import type { LegalKind } from '../../domain/entities/support';

/** Fetches a legal document (terms | privacy). Result is unwrapped → throws to react-query. */
export function useLegal(kind: LegalKind) {
  const { support } = useServices();
  return useQuery({
    queryKey: qk.support.legal(kind),
    queryFn: async () => {
      const r = await support.getLegal(kind);
      if (!r.ok) throw r.error;
      return r.value;
    },
  });
}

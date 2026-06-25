import { useMutation } from '@tanstack/react-query';
import { useServices } from '@/core/di';
import type { BreathSessionLog } from '../../domain/entities/breath-session-log';

/** Save mutation. The use-case returns Result (never throws); callers branch on result.ok. */
export function useSaveSession() {
  const { breath } = useServices();
  return useMutation({
    mutationFn: (log: BreathSessionLog) => breath.saveSession(log),
  });
}

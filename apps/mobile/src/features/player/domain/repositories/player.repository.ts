import type { AppResult } from '@/core/errors/app-error';
import type { Track } from '../entities/track';
import type { SessionComplete } from '../entities/session-complete';

export type CompleteSessionInput = { durationSec: number; idempotencyKey: string };

export interface PlayerRepository {
  getTrack(id: string): Promise<AppResult<Track>>;
  completeSession(id: string, input: CompleteSessionInput): Promise<AppResult<SessionComplete>>;
}

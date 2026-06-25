import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type {
  PlayerRepository,
  CompleteSessionInput,
} from '../../domain/repositories/player.repository';
import type { Track } from '../../domain/entities/track';
import type { SessionComplete } from '../../domain/entities/session-complete';
import { PlayerRemoteDataSource } from '../datasources/player.remote';
import { toTrack, toSessionComplete } from '../mappers/player.mapper';

export class PlayerRepositoryImpl implements PlayerRepository {
  constructor(private readonly remote: PlayerRemoteDataSource) {}

  async getTrack(id: string): Promise<AppResult<Track>> {
    try {
      return ok(toTrack(await this.remote.getTrack(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async completeSession(
    id: string,
    input: CompleteSessionInput,
  ): Promise<AppResult<SessionComplete>> {
    try {
      return ok(toSessionComplete(await this.remote.completeSession(id, input)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}

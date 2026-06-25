import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { BreathRepository } from '../../domain/repositories/breath.repository';
import type { BreathPreset } from '../../domain/entities/breath-preset';
import type {
  BreathSessionAck,
  BreathSessionLog,
} from '../../domain/entities/breath-session-log';
import { BreathRemoteDataSource } from '../datasources/breath.remote';
import { toBreathPreset, toBreathSessionAck } from '../mappers/breath.mapper';

export class BreathRepositoryImpl implements BreathRepository {
  constructor(private readonly remote: BreathRemoteDataSource) {}

  async getPresets(): Promise<AppResult<BreathPreset[]>> {
    try {
      return ok((await this.remote.getPresets()).map(toBreathPreset));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getPreset(id: string): Promise<AppResult<BreathPreset>> {
    try {
      return ok(toBreathPreset(await this.remote.getPreset(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async saveSession(log: BreathSessionLog): Promise<AppResult<BreathSessionAck>> {
    try {
      return ok(toBreathSessionAck(await this.remote.saveSession(log)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}

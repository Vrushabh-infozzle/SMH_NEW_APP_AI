import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { WellnessRepository } from '../../domain/repositories/wellness.repository';
import type { WellnessItem } from '../../domain/entities/wellness-item';
import { WellnessRemoteDataSource } from '../datasources/wellness.remote';
import { toWellnessItem } from '../mappers/wellness.mapper';

export class WellnessRepositoryImpl implements WellnessRepository {
  constructor(private readonly remote: WellnessRemoteDataSource) {}

  async listExercises(): Promise<AppResult<WellnessItem[]>> {
    try {
      return ok((await this.remote.listExercises()).map(toWellnessItem));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async listYoga(): Promise<AppResult<WellnessItem[]>> {
    try {
      return ok((await this.remote.listYoga()).map(toWellnessItem));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}

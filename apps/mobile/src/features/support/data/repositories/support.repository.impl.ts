import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { SupportRepository } from '../../domain/repositories/support.repository';
import type { FaqItem, LegalDoc, LegalKind } from '../../domain/entities/support';
import { SupportRemoteDataSource } from '../datasources/support.remote';
import { toFaq, toLegalDoc } from '../mappers/support.mapper';

export class SupportRepositoryImpl implements SupportRepository {
  constructor(private readonly remote: SupportRemoteDataSource) {}

  async getFaq(): Promise<AppResult<FaqItem[]>> {
    try {
      return ok(toFaq(await this.remote.getFaq()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getLegal(kind: LegalKind): Promise<AppResult<LegalDoc>> {
    try {
      return ok(toLegalDoc(await this.remote.getLegal(kind)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}

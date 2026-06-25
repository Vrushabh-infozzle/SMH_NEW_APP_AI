import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { SubscriptionRepository } from '../../domain/repositories/subscription.repository';
import type { Plan } from '../../domain/entities/plan';
import { SubscriptionRemoteDataSource } from '../datasources/subscription.remote';
import { toPlan } from '../mappers/subscription.mapper';

export class SubscriptionRepositoryImpl implements SubscriptionRepository {
  constructor(private readonly remote: SubscriptionRemoteDataSource) {}

  async getPlans(): Promise<AppResult<Plan[]>> {
    try {
      return ok((await this.remote.getPlans()).map(toPlan));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}

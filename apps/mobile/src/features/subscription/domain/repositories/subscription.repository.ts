import type { AppResult } from '@/core/errors/app-error';
import type { Plan } from '../entities/plan';

export interface SubscriptionRepository {
  getPlans(): Promise<AppResult<Plan[]>>;
}

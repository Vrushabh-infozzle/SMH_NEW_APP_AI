import type { SubscriptionRepository } from '../repositories/subscription.repository';

export const getPlans = (repo: SubscriptionRepository) => repo.getPlans();

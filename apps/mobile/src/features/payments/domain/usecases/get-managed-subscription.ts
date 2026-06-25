import type { PaymentsRepository } from '../repositories/payments.repository';

export const getManagedSubscription = (repo: PaymentsRepository) =>
  repo.getManagedSubscription();

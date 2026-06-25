import type { PaymentsRepository } from '../repositories/payments.repository';

export const getPaymentMethods = (repo: PaymentsRepository) =>
  repo.getPaymentMethods();

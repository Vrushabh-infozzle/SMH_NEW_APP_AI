import type { PaymentsRepository } from '../repositories/payments.repository';
import type { CardInput } from '../entities/card-input';

export const addCard = (repo: PaymentsRepository, card: CardInput) =>
  repo.addCard(card);

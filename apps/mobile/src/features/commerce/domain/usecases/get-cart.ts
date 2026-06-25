import type { CommerceRepository } from '../repositories/commerce.repository';

export const getCart = (repo: CommerceRepository) => repo.getCart();

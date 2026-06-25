import type { CommerceRepository } from '../repositories/commerce.repository';

export const getOrders = (repo: CommerceRepository) => repo.getOrders();

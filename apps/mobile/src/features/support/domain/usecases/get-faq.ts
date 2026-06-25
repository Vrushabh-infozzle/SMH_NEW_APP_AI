import type { SupportRepository } from '../repositories/support.repository';

export const getFaq = (repo: SupportRepository) => repo.getFaq();

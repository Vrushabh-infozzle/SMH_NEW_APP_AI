import type { BreathRepository } from '../repositories/breath.repository';

export const getPresets = (repo: BreathRepository) => repo.getPresets();

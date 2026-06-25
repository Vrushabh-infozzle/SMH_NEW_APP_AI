import type { BreathRepository } from '../repositories/breath.repository';

export const getPreset = (repo: BreathRepository, id: string) => repo.getPreset(id);

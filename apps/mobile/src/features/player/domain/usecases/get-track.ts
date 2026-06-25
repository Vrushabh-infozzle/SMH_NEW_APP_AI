import type { PlayerRepository } from '../repositories/player.repository';

export const getTrack = (repo: PlayerRepository, id: string) => repo.getTrack(id);

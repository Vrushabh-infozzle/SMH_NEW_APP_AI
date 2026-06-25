import type { PlaylistRepository } from '../repositories/playlist.repository';

export const getVault = (repo: PlaylistRepository) => repo.getVault();

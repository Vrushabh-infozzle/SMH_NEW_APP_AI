import type { PlaylistRepository } from '../repositories/playlist.repository';

export const getPlaylists = (repo: PlaylistRepository) => repo.getPlaylists();

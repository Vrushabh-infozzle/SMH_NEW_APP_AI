import type { PlaylistRepository } from '../repositories/playlist.repository';

export const getPlaylist = (repo: PlaylistRepository, id: string) => repo.getPlaylist(id);

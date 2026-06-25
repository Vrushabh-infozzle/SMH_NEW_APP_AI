import type { AppResult } from '@/core/errors/app-error';
import type { Playlist } from '../entities/playlist';
import type { PlaylistDetail } from '../entities/playlist-detail';
import type { VaultItem } from '../entities/vault';

export interface PlaylistRepository {
  getPlaylists(): Promise<AppResult<Playlist[]>>;
  getPlaylist(id: string): Promise<AppResult<PlaylistDetail>>;
  getVault(): Promise<AppResult<VaultItem[]>>;
}

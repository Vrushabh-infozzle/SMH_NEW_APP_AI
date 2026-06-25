import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { PlaylistRepository } from '../../domain/repositories/playlist.repository';
import type { Playlist } from '../../domain/entities/playlist';
import type { PlaylistDetail } from '../../domain/entities/playlist-detail';
import type { VaultItem } from '../../domain/entities/vault';
import { PlaylistRemoteDataSource } from '../datasources/playlist.remote';
import { toPlaylist, toPlaylistDetail, toVaultItem } from '../mappers/playlist.mapper';

export class PlaylistRepositoryImpl implements PlaylistRepository {
  constructor(private readonly remote: PlaylistRemoteDataSource) {}

  async getPlaylists(): Promise<AppResult<Playlist[]>> {
    try {
      return ok((await this.remote.getPlaylists()).map(toPlaylist));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getPlaylist(id: string): Promise<AppResult<PlaylistDetail>> {
    try {
      return ok(toPlaylistDetail(await this.remote.getPlaylist(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getVault(): Promise<AppResult<VaultItem[]>> {
    try {
      return ok((await this.remote.getVault()).map(toVaultItem));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}

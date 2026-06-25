import { httpClient } from '@/core/http/client';
import {
  PlaylistsDtoSchema,
  PlaylistDetailDtoSchema,
  VaultDtoSchema,
  type PlaylistDto,
  type PlaylistDetailDto,
  type VaultItemDto,
} from '../dto/playlist.dto';

export class PlaylistRemoteDataSource {
  async getPlaylists(): Promise<PlaylistDto[]> {
    const res = await httpClient.get('/playlists');
    return PlaylistsDtoSchema.parse(res.data).playlists;
  }

  async getPlaylist(id: string): Promise<PlaylistDetailDto> {
    const res = await httpClient.get(`/playlists/${id}`);
    return PlaylistDetailDtoSchema.parse(res.data);
  }

  async getVault(): Promise<VaultItemDto[]> {
    const res = await httpClient.get('/vault');
    return VaultDtoSchema.parse(res.data).items;
  }
}

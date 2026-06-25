import type {
  PlaylistDto,
  PlaylistTrackDto,
  PlaylistDetailDto,
  VaultItemDto,
} from '../dto/playlist.dto';
import type { Playlist } from '../../domain/entities/playlist';
import type { PlaylistTrack } from '../../domain/entities/playlist-track';
import type { PlaylistDetail } from '../../domain/entities/playlist-detail';
import type { VaultItem } from '../../domain/entities/vault';

export const toPlaylist = (d: PlaylistDto): Playlist => ({
  id: d.id,
  title: d.title,
  coverImage: d.cover_image,
  trackCount: d.track_count,
  ...(d.icon ? { icon: d.icon } : {}),
});

export const toPlaylistTrack = (d: PlaylistTrackDto): PlaylistTrack => ({
  id: d.id,
  title: d.title,
  artist: d.artist,
  duration: d.duration,
  artwork: d.artwork,
  downloaded: d.downloaded,
});

export const toPlaylistDetail = (d: PlaylistDetailDto): PlaylistDetail => ({
  playlist: toPlaylist(d.playlist),
  tracks: d.tracks.map(toPlaylistTrack),
});

export const toVaultItem = (d: VaultItemDto): VaultItem => ({
  id: d.id,
  title: d.title,
  image: d.image,
  sizeLabel: d.size_label,
  downloaded: d.downloaded,
});

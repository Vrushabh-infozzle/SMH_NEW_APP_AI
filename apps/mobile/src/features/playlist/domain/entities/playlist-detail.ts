import type { Playlist } from './playlist';
import type { PlaylistTrack } from './playlist-track';

export interface PlaylistDetail {
  playlist: Playlist;
  tracks: PlaylistTrack[];
}

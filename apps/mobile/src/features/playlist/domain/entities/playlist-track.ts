export interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  duration: string; // display label, e.g. '2:24' or '52 min'
  artwork: string | null;
  downloaded: boolean;
}

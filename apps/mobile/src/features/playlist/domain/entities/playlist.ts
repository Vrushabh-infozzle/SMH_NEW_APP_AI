export interface Playlist {
  id: string;
  title: string;
  coverImage: string | null; // null → render a gold-tile glyph instead of artwork
  trackCount: number;
  icon?: string; // optional Lucide glyph for tile-style rows (e.g. 'Heart', 'ListMusic')
}

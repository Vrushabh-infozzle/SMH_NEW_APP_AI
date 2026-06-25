import { z } from 'zod';

export const PlaylistDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  cover_image: z.string().nullable(),
  track_count: z.number(),
  icon: z.string().nullable().optional(),
});

export const PlaylistsDtoSchema = z.object({
  playlists: z.array(PlaylistDtoSchema),
});

export const PlaylistTrackDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  artist: z.string(),
  duration: z.string(),
  artwork: z.string().nullable(),
  downloaded: z.boolean(),
});

export const PlaylistDetailDtoSchema = z.object({
  playlist: PlaylistDtoSchema,
  tracks: z.array(PlaylistTrackDtoSchema),
});

export const VaultItemDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  image: z.string(),
  size_label: z.string(),
  downloaded: z.boolean(),
});

export const VaultDtoSchema = z.object({
  items: z.array(VaultItemDtoSchema),
});

export type PlaylistDto = z.infer<typeof PlaylistDtoSchema>;
export type PlaylistTrackDto = z.infer<typeof PlaylistTrackDtoSchema>;
export type PlaylistDetailDto = z.infer<typeof PlaylistDetailDtoSchema>;
export type VaultItemDto = z.infer<typeof VaultItemDtoSchema>;

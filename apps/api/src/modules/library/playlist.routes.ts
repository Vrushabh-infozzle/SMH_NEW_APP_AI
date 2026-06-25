import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { cmsPlaylists, cmsFindPlaylist, cmsVault, toPlaylistDto, toPlaylistTrackDto, toVaultItemDto } from '../../lib/cms';

export async function playlistRoutes(app: FastifyInstance) {
  app.get('/playlists', { preHandler: requireAuth }, async () => {
    const playlists = await cmsPlaylists();
    return { playlists: playlists.map(toPlaylistDto) };
  });

  app.get('/playlists/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const p = await cmsFindPlaylist(id);
    if (!p) return reply.status(404).send({ message: 'Playlist not found' });
    const tracks = (p.tracks ?? []).map(toPlaylistTrackDto);
    return { playlist: { ...toPlaylistDto(p), track_count: tracks.length }, tracks };
  });

  // Downloadable catalogue (authored in the CMS). Per-user download state would be operational.
  app.get('/vault', { preHandler: requireAuth }, async () => {
    const items = await cmsVault();
    return { items: items.map(toVaultItemDto) };
  });
}

import { type Route, path } from './types';
import {
  playlistsFixture,
  playlistDetailsFixture,
  vaultFixture,
} from '../fixtures/playlist.fixtures';

export const playlistRoutes: Route[] = [
  {
    method: 'GET',
    pattern: path('/playlists/:id'),
    handle: (ctx) => ({
      data: playlistDetailsFixture[ctx.params.id] ?? playlistDetailsFixture['deep-sleep'],
    }),
  },
  { method: 'GET', pattern: path('/playlists'), handle: () => ({ data: { playlists: playlistsFixture } }) },
  { method: 'GET', pattern: path('/vault'), handle: () => ({ data: { items: vaultFixture } }) },
];

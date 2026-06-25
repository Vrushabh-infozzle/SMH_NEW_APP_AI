import { type Route, path } from './types';
import { playerTrackById } from '../fixtures/player.fixtures';

export const playerRoutes: Route[] = [
  {
    method: 'GET',
    pattern: path('/tracks/:id'),
    handle: (ctx) => ({ data: playerTrackById(ctx.params.id) }),
  },
];

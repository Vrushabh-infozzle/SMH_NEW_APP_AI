import { type Route, path } from './types';
import { breathPresetsFixture, breathPresetById } from '../fixtures/breath.fixtures';

export const breathRoutes: Route[] = [
  {
    method: 'GET',
    pattern: path('/breath/presets/:id'),
    handle: (ctx) => ({ data: breathPresetById(ctx.params.id) }),
  },
  {
    method: 'GET',
    pattern: path('/breath/presets'),
    handle: () => ({ data: { presets: breathPresetsFixture } }),
  },
  {
    method: 'POST',
    pattern: path('/breath/sessions'),
    handle: (ctx) => {
      const body = (ctx.body ?? {}) as { preset_id?: string; duration_sec?: number };
      return {
        data: {
          id: `bs_${Date.now()}`,
          preset_id: body.preset_id ?? 'pyramid',
          duration_sec: body.duration_sec ?? 0,
        },
      };
    },
  },
];

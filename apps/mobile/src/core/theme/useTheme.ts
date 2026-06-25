import { theme } from '@starmagic/ui';

/** The premium design tokens. The app uses per-screen light/dark tones, not a global toggle. */
export const useTheme = () => theme;
export type AppTheme = typeof theme;

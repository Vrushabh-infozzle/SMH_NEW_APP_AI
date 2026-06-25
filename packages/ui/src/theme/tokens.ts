/**
 * Star Magic — design tokens (RN), derived from the design system's
 * tokens/{colors,typography,spacing}.css. Single source of truth for the app theme.
 *
 * Premium kit type: Instrument Serif (display) + Hanken Grotesk (UI) + Space Grotesk (numerics).
 * Palette: cosmic navy · luminary gold · sage green · healing teal · warm parchment.
 */

export const palette = {
  navy: { 900: '#03101f', 800: '#041a2d', 700: '#052b4a', 600: '#0a3a5e', 500: '#14507a' },
  gold: { 700: '#a8762f', 600: '#d39c49', 500: '#e8bc76', 400: '#f1cf9c', 300: '#f0d6a3', 100: '#faf1de' },
  sage: { 700: '#1b4332', 600: '#2f6d4a', 500: '#6abe3d', 300: '#aedc8f' },
  teal: { 600: '#3a8a86', 500: '#5aa9a6', 300: '#a7d3d1' },
  cream: { 50: '#fcfcfc', 100: '#f7f5f2', 200: '#efece6', 300: '#e2ded6' },
  ink: { 900: '#101010', 700: '#323232', 500: '#6f7178', 400: '#aab0bb', 200: '#d3d9e0' },
  white: '#ffffff',
  black: '#000000',
  // premium screen tones (observed in the kit's screens)
  page: '#faf6ec', // warm ivory body
  cardLine: '#efe7d6', // hairline on ivory
  state: { success: '#6abe3d', warning: '#e8bc76', error: '#e0533d', info: '#5aa9a6' },
} as const;

export const colors = {
  // surfaces
  surfaceApp: palette.page,
  surfaceCard: palette.white,
  surfaceCardEdge: palette.cardLine,
  surfaceDark: palette.navy[800],
  surfaceDarkRaised: palette.navy[700],
  surfaceOverlay: 'rgba(4,26,45,0.72)',
  // text on light
  textStrong: '#1f1a12',
  textBody: palette.ink[700],
  textMuted: '#8c8270',
  textFaint: palette.ink[400],
  // text on dark
  textOnDark: palette.white,
  textOnDarkMuted: 'rgba(255,255,255,0.66)',
  textOnDarkFaint: 'rgba(255,255,255,0.40)',
  // brand roles
  brandPrimary: palette.gold[600],
  brandDeep: palette.navy[800],
  actionPrimary: palette.sage[500],
  actionDeep: palette.sage[700],
  accentHeal: palette.teal[500],
  gold: '#b8862f', // premium accent ink (links, small glyphs)
  // lines & focus
  borderLight: palette.cream[200],
  borderStrong: palette.ink[200],
  borderDark: 'rgba(255,255,255,0.14)',
  focusRing: 'rgba(211,156,73,0.42)',
} as const;

/** Gradients for expo-linear-gradient ({ colors, locations, start, end }). */
export const gradients = {
  gold: {
    colors: ['#f1b170', '#e8bc76', '#d39c49', '#a8762f'],
    locations: [0, 0.38, 0.72, 1],
    start: { x: 0.1, y: 0 },
    end: { x: 0.9, y: 1 },
  },
  goldTile: {
    colors: ['#f1cf9c', '#e8bc76', '#c98a36'],
    locations: [0, 0.46, 1],
    start: { x: 0.1, y: 0 },
    end: { x: 0.9, y: 1 },
  },
  navy: {
    colors: ['#0a3a5e', '#041a2d', '#03101f'],
    locations: [0, 0.6, 1],
    start: { x: 0.2, y: 0 },
    end: { x: 0.8, y: 1 },
  },
  cosmos: {
    colors: ['#0a3a5e', '#052b4a', '#041a2d'],
    locations: [0, 0.4, 1],
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
  },
  aura: {
    colors: ['#f1b170', '#e8bc76', '#a8762f', '#041a2d'],
    locations: [0, 0.3, 0.62, 1],
    start: { x: 0.5, y: 0.2 },
    end: { x: 0.5, y: 1 },
  },
} as const;

export const fonts = {
  serif: 'InstrumentSerif', // display headlines (italic variant available)
  sans: 'HankenGrotesk', // UI / body
  grotesk: 'SpaceGrotesk', // numerics, timers, eyebrow labels
} as const;

export const fontSize = {
  xs: 11, sm: 13, base: 15, md: 17, lg: 20, xl: 24,
  '2xl': 30, '3xl': 38, '4xl': 48, '5xl': 64,
} as const;

export const fontWeight = {
  regular: '400', medium: '500', semibold: '600', bold: '700', extra: '800',
} as const;

export const lineHeight = { tight: 1.1, snug: 1.25, normal: 1.45, relaxed: 1.6 } as const;

/** RN letterSpacing is absolute px. Use tracking(em, size) for em-based values. */
export const trackingEm = { tight: -0.02, normal: 0, wide: 0.04, eyebrow: 0.16 } as const;
export const tracking = (em: number, size: number): number => em * size;

export const space = {
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64,
} as const;

export const radius = {
  xs: 8, sm: 12, md: 16, lg: 22, xl: 28, '2xl': 36, pill: 999,
} as const;

/** RN shadow presets (warm, navy-tinted). iOS uses shadow*, Android uses elevation. */
export const shadow = {
  xs: { shadowColor: '#041a2d', shadowOpacity: 0.06, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  sm: { shadowColor: '#041a2d', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  md: { shadowColor: '#041a2d', shadowOpacity: 0.1, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  lg: { shadowColor: '#041a2d', shadowOpacity: 0.12, shadowRadius: 44, shadowOffset: { width: 0, height: 18 }, elevation: 10 },
  gold: { shadowColor: '#d39c49', shadowOpacity: 0.3, shadowRadius: 28, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  goldStrong: { shadowColor: '#d39c49', shadowOpacity: 0.5, shadowRadius: 22, shadowOffset: { width: 0, height: 16 }, elevation: 14 },
  sage: { shadowColor: '#6abe3d', shadowOpacity: 0.28, shadowRadius: 26, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  navy: { shadowColor: '#041a2d', shadowOpacity: 0.3, shadowRadius: 36, shadowOffset: { width: 0, height: 14 }, elevation: 10 },
} as const;

/**
 * Colored drop-shadows via the CSS-like `boxShadow` / `filter` style props.
 * RN 0.81+ on the New Architecture renders these on Android too (unlike `elevation`,
 * which can only draw a monochrome shadow). Use `glow.gold` on rounded boxes (pills,
 * cards) and `filter: dropShadow(...)` on alpha shapes (icons, the StarMark).
 */
export const glow = {
  gold: '0px 16px 42px rgba(211,156,73,0.55), 0px 5px 16px rgba(211,156,73,0.42)',
  goldSoft: '0px 12px 30px rgba(211,156,73,0.4)',
  sage: '0px 14px 36px rgba(106,190,61,0.45)',
  navy: '0px 16px 40px rgba(4,26,45,0.45)',
  // Warm amber card shadows (the design's `rgba(120,90,30,*)` family) — render colored on Android via boxShadow.
  warmSoft: '0px 8px 22px rgba(120,90,30,0.06)',
  warm: '0px 10px 26px rgba(120,90,30,0.08)',
  warmMd: '0px 10px 24px rgba(120,90,30,0.12)',
  warmStrong: '0px 14px 32px rgba(120,90,30,0.16)',
} as const;

export const motion = {
  durFast: 140, durBase: 240, durSlow: 420,
  easeOut: [0.22, 1, 0.36, 1] as const,
  easeInOut: [0.65, 0, 0.35, 1] as const,
  easeSpring: [0.34, 1.56, 0.64, 1] as const,
} as const;

export const layout = { screenWidth: 390, gutter: 20 } as const;

export const theme = {
  palette, colors, gradients,
  fonts, fontSize, fontWeight, lineHeight, trackingEm, tracking,
  space, radius, shadow, glow, motion, layout,
} as const;

export type Theme = typeof theme;

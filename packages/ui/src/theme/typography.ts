import type { TextStyle } from 'react-native';
import { fontSize } from './tokens';

/**
 * RN custom fonts do not synthesize weight — each weight is a distinct registered
 * family. These names must match the keys registered via useFonts() in the app.
 */
export const fontFamilies = {
  serif: 'InstrumentSerif',
  serifItalic: 'InstrumentSerif_Italic',
  sans: {
    400: 'HankenGrotesk',
    500: 'HankenGrotesk_Medium',
    600: 'HankenGrotesk_SemiBold',
    700: 'HankenGrotesk_Bold',
    800: 'HankenGrotesk_Extra',
  },
  grotesk: {
    400: 'SpaceGrotesk',
    500: 'SpaceGrotesk_Medium',
    700: 'SpaceGrotesk_Bold',
  },
} as const;

export type SansWeight = keyof typeof fontFamilies.sans;
export type GroteskWeight = keyof typeof fontFamilies.grotesk;

export const sans = (weight: SansWeight = 400): string => fontFamilies.sans[weight];
export const grotesk = (weight: GroteskWeight = 400): string => fontFamilies.grotesk[weight];
export const serif = (italic = false): string =>
  italic ? fontFamilies.serifItalic : fontFamilies.serif;

/** Premium text presets (return TextStyle objects). */
export const textStyles = {
  heroSerif: { fontFamily: fontFamilies.serif, fontSize: 46, lineHeight: 46 } as TextStyle,
  displaySerif: { fontFamily: fontFamilies.serif, fontSize: fontSize['3xl'], lineHeight: 42 } as TextStyle,
  h1: { fontFamily: fontFamilies.serif, fontSize: fontSize['2xl'], lineHeight: 38 } as TextStyle,
  sectionSerif: { fontFamily: fontFamilies.serif, fontSize: 22, lineHeight: 28 } as TextStyle,
  h2: { fontFamily: fontFamilies.sans[700], fontSize: fontSize.xl } as TextStyle,
  h3: { fontFamily: fontFamilies.sans[700], fontSize: fontSize.md } as TextStyle,
  bodyMedium: { fontFamily: fontFamilies.sans[500], fontSize: fontSize.base } as TextStyle,
  body: { fontFamily: fontFamilies.sans[400], fontSize: fontSize.base } as TextStyle,
  bodySm: { fontFamily: fontFamilies.sans[400], fontSize: fontSize.sm } as TextStyle,
  label: { fontFamily: fontFamilies.sans[600], fontSize: fontSize.sm } as TextStyle,
  button: { fontFamily: fontFamilies.sans[700], fontSize: fontSize.base } as TextStyle,
  eyebrow: {
    fontFamily: fontFamilies.grotesk[500],
    fontSize: fontSize.xs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  } as TextStyle,
  numeric: { fontFamily: fontFamilies.grotesk[500], fontSize: fontSize['4xl'] } as TextStyle,
  meta: { fontFamily: fontFamilies.grotesk[500], fontSize: fontSize.xs } as TextStyle,
} as const;

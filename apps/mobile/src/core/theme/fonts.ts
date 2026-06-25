import { useFonts } from 'expo-font';
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import {
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_700Bold,
  HankenGrotesk_800ExtraBold,
} from '@expo-google-fonts/hanken-grotesk';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';

/** Registers the premium type system. Family keys match @starmagic/ui typography. */
export function useAppFonts(): { loaded: boolean; error: Error | null } {
  const [loaded, error] = useFonts({
    InstrumentSerif: InstrumentSerif_400Regular,
    InstrumentSerif_Italic: InstrumentSerif_400Regular_Italic,
    HankenGrotesk: HankenGrotesk_400Regular,
    HankenGrotesk_Medium: HankenGrotesk_500Medium,
    HankenGrotesk_SemiBold: HankenGrotesk_600SemiBold,
    HankenGrotesk_Bold: HankenGrotesk_700Bold,
    HankenGrotesk_Extra: HankenGrotesk_800ExtraBold,
    SpaceGrotesk: SpaceGrotesk_400Regular,
    SpaceGrotesk_Medium: SpaceGrotesk_500Medium,
    SpaceGrotesk_Bold: SpaceGrotesk_700Bold,
  });
  return { loaded, error };
}

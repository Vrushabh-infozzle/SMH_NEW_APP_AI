import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts } from '@starmagic/ui';
import { Screen } from './Screen';

/** Placeholder for screens not yet built in the current wave. */
export function ComingSoon({ title, tone = 'dark' }: { title: string; tone?: 'light' | 'dark' }) {
  const router = useRouter();
  const dark = tone === 'dark';
  return (
    <Screen tone={tone} background={dark ? colors.surfaceDark : colors.surfaceApp}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 }}>
        <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 30, color: dark ? '#fff' : colors.textStrong }}>
          {title}
        </Text>
        <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 1.6, color: dark ? 'rgba(255,255,255,0.6)' : colors.textMuted }}>
          COMING IN A LATER WAVE
        </Text>
        {router.canGoBack() ? (
          <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.gold }}>Go back</Text>
          </Pressable>
        ) : null}
      </View>
    </Screen>
  );
}

import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { usePresets } from '../hooks/use-presets';
import type { BreathPreset } from '../../domain/entities/breath-preset';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270';

export function BreathListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = usePresets();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load breath practices." onRetry={() => void refetch()} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER BAR */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 22,
            paddingTop: insets.top + 8,
            paddingBottom: 6,
          }}
        >
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.glass}>
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>
            Breath Pacer
          </Text>
          <View style={{ width: 42 }} />
        </View>

        {/* INTRO */}
        <View style={{ paddingHorizontal: 22, paddingTop: 14 }}>
          <Animated.Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 28, color: INK, marginBottom: 6 }}>
            Breathe with intention
          </Animated.Text>
          <Animated.Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginBottom: 22 }}>
            Choose a guided practice to calm the mind, energize the body, or deepen your spiritual work.
          </Animated.Text>

          {/* PRACTICE CARDS */}
          <View style={{ gap: 13 }}>
            {data.map((p: BreathPreset, i: number) => (
              <Rise key={p.id} duration={420} delay={i * 60}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={p.title}
                  onPress={() => router.push(`/breath-settings?type=${p.id}`)}
                  style={[styles.card, { boxShadow: glow.warmSoft }]}
                >
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={[styles.iconTile, { boxShadow: glow.goldSoft }]}
                  >
                    <Icon name={p.icon} size={23} color="#241804" />
                  </LinearGradient>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>
                      {p.title}
                    </Text>
                    <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: MUTE, marginTop: 3 }}>
                      {p.description}
                    </Text>
                  </View>
                  <Icon name="ChevronRight" size={18} color="#c9bfa8" />
                </Pressable>
              </Rise>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  glass: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: LINE,
    backgroundColor: CARD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    paddingVertical: 16,
    paddingHorizontal: 17,
    borderRadius: 20,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: LINE,
  },
  iconTile: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

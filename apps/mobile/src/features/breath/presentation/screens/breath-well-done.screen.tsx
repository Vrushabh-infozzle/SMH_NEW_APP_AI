import { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { fonts, gradients } from '@starmagic/ui';
import { Icon, Starfield, Rise } from '@/shared/ui';
import { useSaveSession } from '../hooks/use-save-session';

const fmt = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  const m = Math.floor(v / 60);
  const sec = v % 60;
  return m > 0 ? `${m} min ${sec}s` : `${sec}s`;
};

export function BreathWellDoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    type?: string | string[];
    cyclesCompleted?: string;
    totalCycles?: string;
    durationSec?: string;
  }>();

  const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const type = pick(params.type) ?? 'pyramid';
  const num = (v: string | string[] | undefined) => {
    const n = Number(pick(v));
    return Number.isFinite(n) ? n : 0;
  };
  const cyclesCompleted = num(params.cyclesCompleted);
  const totalCycles = num(params.totalCycles);
  const durationSec = num(params.durationSec);

  // Persist the session once when the results land.
  const { mutate } = useSaveSession();
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    mutate({
      presetId: type,
      cyclesCompleted,
      totalCycles,
      durationSec,
      completedAt: new Date().toISOString(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows: [string, string][] = [
    ['Total duration', fmt(durationSec)],
    ['Cycles completed', `${cyclesCompleted}${totalCycles ? ` of ${totalCycles}` : ''}`],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#06192c' }}>
      <StatusBar style="light" />
      <LinearGradient
        colors={gradients.cosmos.colors}
        locations={gradients.cosmos.locations}
        start={gradients.cosmos.start}
        end={gradients.cosmos.end}
        style={StyleSheet.absoluteFill}
      />
      <Starfield density={40} width={390} height={844} style={{ opacity: 0.5 }} />

      <View
        style={{
          flex: 1,
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, 16) + 14,
        }}
      >
        {/* RESULTS */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 }}>
          <Rise duration={500} dy={0} style={styles.halo}>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={styles.haloInner}
            >
              <Icon name="Check" size={50} color="#241804" />
            </LinearGradient>
          </Rise>

          <Animated.Text
            style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 36, color: '#fff', marginTop: 28, marginBottom: 10 }}
          >
            Well done
          </Animated.Text>
          <Text
            style={{
              fontFamily: fonts.sans,
              fontSize: 15,
              lineHeight: 24,
              color: 'rgba(255,255,255,0.7)',
              textAlign: 'center',
              maxWidth: 280,
            }}
          >
            Take a deep breath and return to your natural rhythm.
          </Text>

          {/* SUMMARY CARD */}
          <View style={styles.card}>
            {rows.map(([k, v], i) => (
              <View
                key={k}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 14,
                  borderBottomWidth: i < rows.length - 1 ? 1 : 0,
                  borderBottomColor: 'rgba(255,255,255,0.1)',
                }}
              >
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{k}</Text>
                <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 14, color: '#fff' }}>{v}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ACTIONS */}
        <View style={{ paddingHorizontal: 24, gap: 11 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start again"
            onPress={() => router.replace(`/breath-pacer?type=${type}`)}
          >
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={styles.primary}
            >
              <Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 15, color: '#241804' }}>
                Start again
              </Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go home"
            onPress={() => router.dismissAll()}
            style={styles.secondary}
          >
            <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 14, color: '#fff' }}>Go home</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#d9a843',
    shadowOpacity: 0.6,
    shadowRadius: 60,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  haloInner: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 320,
    marginTop: 28,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 20,
  },
  primary: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView } from '@/shared/ui';
import { usePreset } from '../hooks/use-preset';
import type { BreathPattern, BreathPreset } from '../../domain/entities/breath-preset';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const DEFAULT_TYPE = 'pyramid';

export function BreathSettingsScreen() {
  const params = useLocalSearchParams<{ type?: string | string[] }>();
  const raw = Array.isArray(params.type) ? params.type[0] : params.type;
  const type = raw && raw.length > 0 ? raw : DEFAULT_TYPE;
  const { data, isLoading, isError, refetch } = usePreset(type);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this practice." onRetry={() => void refetch()} />
      </View>
    );

  return <SettingsForm key={data.id} preset={data} />;
}

/** Bounds for each tunable, keyed by pattern field. */
const STEP: Record<keyof BreathPattern, { min: number; max: number; step: number; unit: string }> = {
  inhaleSec: { min: 1, max: 20, step: 1, unit: 's' },
  holdSec: { min: 0, max: 20, step: 1, unit: 's' },
  exhaleSec: { min: 1, max: 20, step: 1, unit: 's' },
  holdAfterSec: { min: 0, max: 20, step: 1, unit: 's' },
  cycles: { min: 1, max: 30, step: 1, unit: '' },
};

const ROWS: { key: keyof BreathPattern; label: string }[] = [
  { key: 'inhaleSec', label: 'Inhale' },
  { key: 'holdSec', label: 'Hold' },
  { key: 'exhaleSec', label: 'Exhale' },
  { key: 'holdAfterSec', label: 'Hold after' },
  { key: 'cycles', label: 'Cycles' },
];

function SettingsForm({ preset }: { preset: BreathPreset }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [pattern, setPattern] = useState<BreathPattern>(preset.pattern);

  // Reset edits if the underlying preset changes.
  useEffect(() => setPattern(preset.pattern), [preset.pattern]);

  const set = (key: keyof BreathPattern, delta: number) =>
    setPattern((p) => {
      const b = STEP[key];
      const next = Math.min(b.max, Math.max(b.min, p[key] + delta * b.step));
      return { ...p, [key]: next };
    });

  const oneCycleSec = pattern.inhaleSec + pattern.holdSec + pattern.exhaleSec + pattern.holdAfterSec;
  const totalSec = oneCycleSec * pattern.cycles;
  const totalLabel = `${Math.floor(totalSec / 60)} min ${totalSec % 60}s`;

  const start = () => {
    const { inhaleSec, holdSec, exhaleSec, holdAfterSec, cycles } = pattern;
    router.push(
      `/breath-pacer?type=${preset.id}&inhale=${inhaleSec}&hold=${holdSec}` +
        `&exhale=${exhaleSec}&holdAfter=${holdAfterSec}&cycles=${cycles}`,
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* HEADER */}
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
            Settings
          </Text>
          <View style={styles.glass}>
            <Icon name="Music" size={17} color={INK} />
          </View>
        </View>

        <View style={{ paddingHorizontal: 22, paddingTop: 14 }}>
          <Animated.Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 28, color: INK, marginBottom: 6 }}>
            {preset.title}
          </Animated.Text>
          <Animated.Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginBottom: 20 }}>
            {preset.description}
          </Animated.Text>

          {/* SUMMARY PILL */}
          <View style={styles.summary}>
            <View>
              <Text style={styles.eyebrow}>ONE CYCLE</Text>
              <Text style={styles.summaryValue}>{oneCycleSec}s</Text>
            </View>
            <View style={{ width: 1, height: 34, backgroundColor: LINE }} />
            <View>
              <Text style={styles.eyebrow}>TOTAL</Text>
              <Text style={styles.summaryValue}>{totalLabel}</Text>
            </View>
          </View>

          {/* STEPPER ROWS */}
          <Text style={[styles.eyebrow, { marginTop: 22, marginBottom: 9 }]}>BREATH RHYTHM</Text>
          <View style={{ gap: 10 }}>
            {ROWS.map(({ key, label }) => {
              const b = STEP[key];
              const value = pattern[key];
              return (
                <View key={key} style={styles.row}>
                  <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_Medium', fontSize: 14, color: INK }}>
                    {label}
                  </Text>
                  <Stepper
                    label={label}
                    value={value}
                    unit={b.unit}
                    canDec={value > b.min}
                    canInc={value < b.max}
                    onDec={() => set(key, -1)}
                    onInc={() => set(key, +1)}
                  />
                </View>
              );
            })}
          </View>

          {/* SAVE ROUTINE */}
          <Pressable accessibilityRole="button" accessibilityLabel="Save routine" style={styles.saveBtn}>
            <Icon name="Bookmark" size={16} color={GOLD} />
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: GOLD }}>
              Save routine
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* STICKY CTA */}
      <LinearGradient
        colors={['rgba(250,246,236,0)', PAGE]}
        locations={[0, 0.3]}
        style={[styles.ctaWrap, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}
      >
        <Pressable accessibilityRole="button" accessibilityLabel="Start breathing" onPress={start}>
          <LinearGradient
            colors={gradients.gold.colors}
            locations={gradients.gold.locations}
            start={gradients.gold.start}
            end={gradients.gold.end}
            style={[styles.cta, { boxShadow: glow.gold }]}
          >
            <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: '#241804' }}>
              Start breathing
            </Text>
          </LinearGradient>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

function Stepper({
  label,
  value,
  unit,
  canDec,
  canInc,
  onDec,
  onInc,
}: {
  label: string;
  value: number;
  unit: string;
  canDec: boolean;
  canInc: boolean;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label}`}
        disabled={!canDec}
        onPress={onDec}
        style={[styles.stepBtn, !canDec && { opacity: 0.35 }]}
      >
        <Icon name="Minus" size={16} color={INK} />
      </Pressable>
      <Text style={{ minWidth: 44, textAlign: 'center', fontFamily: fonts.grotesk, fontSize: 16, color: INK }}>
        {value}
        {unit}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label}`}
        disabled={!canInc}
        onPress={onInc}
        style={[styles.stepBtn, !canInc && { opacity: 0.35 }]}
      >
        <Icon name="Plus" size={16} color={INK} />
      </Pressable>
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
  eyebrow: {
    fontFamily: 'SpaceGrotesk_Medium',
    fontSize: 12,
    letterSpacing: 0.6,
    color: MUTE,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderRadius: 20,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: LINE,
    boxShadow: glow.warmSoft,
  },
  summaryValue: {
    fontFamily: 'InstrumentSerif',
    fontSize: 24,
    color: INK,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: LINE,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: LINE,
    backgroundColor: '#fcf6e8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    marginTop: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: GOLD,
    backgroundColor: '#fcf2dd',
  },
  ctaWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  cta: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

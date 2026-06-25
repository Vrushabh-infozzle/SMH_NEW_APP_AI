import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, AccessibilityInfo } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { fonts } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView } from '@/shared/ui';
import { usePreset } from '../hooks/use-preset';
import { useBreathStore, type BreathPhase } from '../stores/breath.store';
import type { BreathPattern, BreathPreset } from '../../domain/entities/breath-preset';

const PAGE = '#faf6ec', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const RING = 300, ORB = 180;
const DEFAULT_TYPE = 'pyramid';

/** Orb scale per phase — inhale grows to full, holds keep size, exhale shrinks. */
const SCALE_SMALL = 0.7;
const SCALE_LARGE = 1.1;
const REDUCED_SCALE = 0.9;

const PHASE_LABEL: Record<Exclude<BreathPhase, 'idle'>, string> = {
  inhale: 'Breathe in',
  hold: 'Hold',
  exhale: 'Breathe out',
  holdAfter: 'Hold',
};

const fmt = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};

/** Build the ordered, non-zero phases of a single cycle from a pattern. */
function phasesOf(p: BreathPattern): { phase: Exclude<BreathPhase, 'idle'>; sec: number }[] {
  const all: { phase: Exclude<BreathPhase, 'idle'>; sec: number }[] = [
    { phase: 'inhale', sec: p.inhaleSec },
    { phase: 'hold', sec: p.holdSec },
    { phase: 'exhale', sec: p.exhaleSec },
    { phase: 'holdAfter', sec: p.holdAfterSec },
  ];
  return all.filter((x) => x.sec > 0);
}

export function BreathPacerScreen() {
  const params = useLocalSearchParams<{
    type?: string | string[];
    inhale?: string;
    hold?: string;
    exhale?: string;
    holdAfter?: string;
    cycles?: string;
  }>();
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

  // Pattern overrides come from the settings screen via query params.
  const num = (v: string | string[] | undefined, fallback: number) => {
    const s = Array.isArray(v) ? v[0] : v;
    const n = s != null ? Number(s) : NaN;
    return Number.isFinite(n) ? n : fallback;
  };
  const pattern: BreathPattern = {
    inhaleSec: num(params.inhale, data.pattern.inhaleSec),
    holdSec: num(params.hold, data.pattern.holdSec),
    exhaleSec: num(params.exhale, data.pattern.exhaleSec),
    holdAfterSec: num(params.holdAfter, data.pattern.holdAfterSec),
    cycles: num(params.cycles, data.pattern.cycles),
  };

  return <Pacer key={data.id} preset={data} pattern={pattern} />;
}

function Pacer({ preset, pattern }: { preset: BreathPreset; pattern: BreathPattern }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const phase = useBreathStore((s) => s.phase);
  const currentCycle = useBreathStore((s) => s.currentCycle);
  const running = useBreathStore((s) => s.running);
  const elapsedSec = useBreathStore((s) => s.elapsedSec);
  const start = useBreathStore((s) => s.start);
  const pause = useBreathStore((s) => s.pause);
  const resume = useBreathStore((s) => s.resume);
  const reset = useBreathStore((s) => s.reset);
  const advancePhase = useBreathStore((s) => s.advancePhase);
  const setCycle = useBreathStore((s) => s.setCycle);
  const tick = useBreathStore((s) => s.tick);

  const [reduceMotion, setReduceMotion] = useState(false);

  // Orb scale shared value, animated per phase.
  const scale = useSharedValue(SCALE_SMALL);

  const cycle = phasesOf(pattern);
  const totalCycles = pattern.cycles;

  // Refs to drive the phase machine without re-subscribing effects each tick.
  const phaseIdx = useRef(0);
  const cycleNo = useRef(1);
  const phaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const finished = useRef(false);

  const clearTimers = useCallback(() => {
    if (phaseTimer.current) clearTimeout(phaseTimer.current);
    if (secTimer.current) clearInterval(secTimer.current);
    phaseTimer.current = null;
    secTimer.current = null;
  }, []);

  // Animate the orb toward the target scale for a given phase over `sec` seconds.
  const animateOrb = useCallback(
    (p: Exclude<BreathPhase, 'idle'>, sec: number) => {
      if (reduceMotion) {
        scale.value = withTiming(REDUCED_SCALE, { duration: 280 });
        return;
      }
      const target =
        p === 'inhale'
          ? SCALE_LARGE
          : p === 'exhale'
            ? SCALE_SMALL
            : scale.value; // holds keep current size
      const easing =
        p === 'inhale' || p === 'exhale' ? Easing.inOut(Easing.ease) : Easing.linear;
      scale.value = withTiming(target, { duration: Math.max(200, sec * 1000), easing });
    },
    [reduceMotion, scale],
  );

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    clearTimers();
    const elapsed = useBreathStore.getState().elapsedSec;
    router.replace(
      `/breath-well-done?type=${preset.id}&cyclesCompleted=${totalCycles}` +
        `&totalCycles=${totalCycles}&durationSec=${elapsed}`,
    );
  }, [clearTimers, preset.id, router, totalCycles]);

  // Schedule the next phase transition. Pulls duration from the current phase.
  const scheduleNext = useCallback(() => {
    if (phaseTimer.current) clearTimeout(phaseTimer.current);
    const cur = cycle[phaseIdx.current];
    if (!cur) return;
    phaseTimer.current = setTimeout(() => {
      const nextIdx = phaseIdx.current + 1;
      if (nextIdx >= cycle.length) {
        // Cycle complete → advance to next cycle or finish.
        if (cycleNo.current >= totalCycles) {
          finish();
          return;
        }
        cycleNo.current += 1;
        phaseIdx.current = 0;
        setCycle(cycleNo.current);
      } else {
        phaseIdx.current = nextIdx;
      }
      const np = cycle[phaseIdx.current];
      advancePhase(np.phase);
      animateOrb(np.phase, np.sec);
      scheduleNext();
    }, Math.max(200, cur.sec * 1000));
  }, [advancePhase, animateOrb, cycle, finish, setCycle, totalCycles]);

  // Respect reduced-motion.
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => mounted && setReduceMotion(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) =>
      setReduceMotion(v),
    );
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  // Seed the session on mount; tear everything down on unmount.
  useEffect(() => {
    finished.current = false;
    phaseIdx.current = 0;
    cycleNo.current = 1;
    start(totalCycles);
    const first = cycle[0];
    if (first) {
      advancePhase(first.phase);
      animateOrb(first.phase, first.sec);
    }
    return () => {
      clearTimers();
      cancelAnimation(scale);
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run / pause the timers in response to the store's running flag.
  useEffect(() => {
    if (phase === 'idle') return;
    if (running) {
      scheduleNext();
      secTimer.current = setInterval(() => tick(), 1000);
    } else {
      clearTimers();
    }
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase === 'idle']);

  const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const auraStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: 0.5 + (scale.value - SCALE_SMALL) * 0.6,
  }));

  const label = phase === 'idle' ? PHASE_LABEL.inhale : PHASE_LABEL[phase];

  const toggle = () => (running ? pause() : resume());
  const restart = () => {
    clearTimers();
    cancelAnimation(scale);
    finished.current = false;
    phaseIdx.current = 0;
    cycleNo.current = 1;
    start(totalCycles);
    const first = cycle[0];
    if (first) {
      advancePhase(first.phase);
      animateOrb(first.phase, first.sec);
    }
  };
  const stop = () => {
    clearTimers();
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      {/* radial parchment glow behind the orb */}
      <View pointerEvents="none" style={styles.bgWrap}>
        <Svg width={460} height={460}>
          <Defs>
            <RadialGradient id="pacer-bg" cx="50%" cy="40%" r="60%">
              <Stop offset="0%" stopColor="#fffaf0" />
              <Stop offset="52%" stopColor="#faf4e6" stopOpacity={0.6} />
              <Stop offset="100%" stopColor="#f3ead7" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={230} cy={230} r={230} fill="url(#pacer-bg)" />
        </Svg>
      </View>

      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 12,
          paddingBottom: Math.max(insets.bottom, 16) + 20,
          paddingHorizontal: 26,
        }}
      >
        {/* TOP BAR */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={stop} style={styles.glass}>
            <Icon name="ChevronLeft" size={20} color={INK} />
          </Pressable>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, letterSpacing: 2, color: GOLD }}>
              BREATH PACER
            </Text>
            <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: INK, marginTop: 2 }}>
              {preset.title}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.back()} style={styles.glass}>
            <Icon name="Settings" size={19} color={INK} />
          </Pressable>
        </View>

        {/* ORB + CYCLES */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 36 }}>
          <View style={{ width: RING, height: RING, alignItems: 'center', justifyContent: 'center' }}>
            {/* expanding aura petal */}
            <Animated.View style={[styles.auraDisc, auraStyle]}>
              <Svg width={260} height={260}>
                <Defs>
                  <RadialGradient id="pacer-aura" cx="50%" cy="50%" r="50%">
                    <Stop offset="0%" stopColor="#fcb614" stopOpacity={0.22} />
                    <Stop offset="68%" stopColor="#fcb614" stopOpacity={0} />
                    <Stop offset="100%" stopColor="#fcb614" stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Circle cx={130} cy={130} r={130} fill="url(#pacer-aura)" />
              </Svg>
            </Animated.View>
            {/* faint guide ring that scales with the breath */}
            <Animated.View style={[styles.guideRing, orbStyle]} />
            {/* the orb */}
            <Animated.View style={[styles.orb, orbStyle]}>
              <Svg width={ORB} height={ORB} style={StyleSheet.absoluteFill}>
                <Defs>
                  <RadialGradient id="pacer-orb" cx="50%" cy="40%" r="62%">
                    <Stop offset="0%" stopColor="#ffeac4" />
                    <Stop offset="55%" stopColor="#d9a843" />
                    <Stop offset="100%" stopColor="#ad7e26" />
                  </RadialGradient>
                </Defs>
                <Circle cx={ORB / 2} cy={ORB / 2} r={ORB / 2} fill="url(#pacer-orb)" />
              </Svg>
              <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: '#241804' }}>{label}</Text>
            </Animated.View>
          </View>

          {/* CYCLE COUNTER + DOTS + TIMER */}
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 1.68, color: MUTE }}>
              CYCLE {Math.min(currentCycle, totalCycles)} OF {totalCycles}
            </Text>
            <View style={{ flexDirection: 'row', gap: 7, marginTop: 12 }}>
              {Array.from({ length: totalCycles }).map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: i < currentCycle ? GOLD : '#e3dac6',
                  }}
                />
              ))}
            </View>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 13, color: MUTE, marginTop: 14 }}>
              {fmt(elapsedSec)}
            </Text>
          </View>
        </View>

        {/* TRANSPORT */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Restart" onPress={restart} style={styles.ghost}>
            <Icon name="RotateCcw" size={22} color="#6b6250" />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={running ? 'Pause' : 'Play'} onPress={toggle} style={styles.playBtnShadow}>
            <LinearGradient
              colors={['#f1b170', '#e8bc76', '#d39c49', '#a8762f']}
              locations={[0, 0.38, 0.72, 1]}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={styles.playBtn}
            >
              <Icon name={running ? 'Pause' : 'Play'} size={26} color="#241804" fill="#241804" />
            </LinearGradient>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Stop" onPress={stop} style={styles.ghost}>
            <Icon name="Square" size={20} color="#6b6250" fill="#6b6250" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bgWrap: {
    position: 'absolute',
    top: 90,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  glass: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#ece3d0',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 14px rgba(120,90,30,0.08)',
  },
  ghost: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnShadow: {
    borderRadius: 39,
    boxShadow: '0px 16px 36px rgba(184,134,47,0.5)',
  },
  auraDisc: {
    position: 'absolute',
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideRing: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: 'rgba(184,134,47,0.3)',
  },
  orb: {
    width: ORB,
    height: ORB,
    borderRadius: ORB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 16px 44px rgba(184,134,47,0.45)',
  },
});

import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView, EmptyView, Rise } from '@/shared/ui';
import { useHabits } from '../hooks/use-habits';
import { useToggleHabit } from '../hooks/use-toggle-habit';
import type { Habit } from '../../domain/entities/habit';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const RING = 168, R = 76, STROKE = 12;
const CIRC = 2 * Math.PI * R;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Animated gold streak ring (SVG circle stroke-dash, eased fill). */
function StreakRing({ pct, streak }: { pct: number; streak: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(pct, { duration: 600, easing: Easing.out(Easing.cubic) });
  }, [pct, progress]);
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRC * (1 - progress.value),
  }));

  return (
    <View style={{ width: RING, height: RING, flexShrink: 0 }}>
      <Svg width={RING} height={RING} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <SvgLinearGradient id="streakGold" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#f0d6a3" />
            <Stop offset="1" stopColor="#c8932f" />
          </SvgLinearGradient>
        </Defs>
        <Circle cx={RING / 2} cy={RING / 2} r={R} fill="none" stroke="#f0e6d2" strokeWidth={STROKE} />
        <AnimatedCircle
          cx={RING / 2}
          cy={RING / 2}
          r={R}
          fill="none"
          stroke="url(#streakGold)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          animatedProps={animatedProps}
        />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.serif, fontSize: 46, lineHeight: 46, color: INK }}>{streak}</Text>
        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 1.5, color: GOLD, marginTop: 2 }}>DAY STREAK</Text>
      </View>
    </View>
  );
}

export function HabitTrackerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useHabits();
  const toggle = useToggleHabit();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load your rituals." onRetry={() => void refetch()} />
      </View>
    );

  const completed = data.filter((h) => h.doneToday).length;
  const pct = data.length ? completed / data.length : 0;
  const streak = data.reduce((m, h) => Math.max(m, h.streak), 0);
  // Week strip = union of every ritual's completion dots for the week.
  const weekDots = WEEK.map((_, i) => data.some((h) => h.weekDots[i]));

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22, paddingTop: insets.top + 12, paddingBottom: 130 }}>
        {/* HEADER */}
        <Rise duration={500} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 16, color: INK }}>Daily Rituals</Text>
          <Pressable style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="Plus" size={19} color={INK} />
          </Pressable>
        </Rise>

        {/* STREAK RING CARD — shadow on outer wrapper, gradient clipped on inner */}
        <Rise
          duration={500}
          delay={60}
          style={{ marginTop: 22, borderRadius: 28, boxShadow: '0px 14px 34px rgba(184,134,47,0.12)' }}
        >
          <View style={{ borderRadius: 28, borderWidth: 1, borderColor: LINE, padding: 24, flexDirection: 'row', alignItems: 'center', gap: 22, overflow: 'hidden' }}>
            <LinearGradient colors={['#fffaf0', '#fff']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
            <StreakRing pct={pct} streak={streak} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 16, color: INK }}>You're glowing ✦</Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19.5, color: MUTE, marginTop: 6 }}>
                {completed} of {data.length} rituals complete today. Keep the thread unbroken.
              </Text>
            </View>
          </View>
        </Rise>

        {/* WEEK STRIP */}
        <View style={{ marginTop: 18, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: CARD, borderWidth: 1, borderColor: LINE, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 14 }}>
          {WEEK.map((d, i) => {
            const on = weekDots[i];
            return (
              <View key={i} style={{ alignItems: 'center' }}>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginBottom: 8 }}>{d}</Text>
                {on ? (
                  <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="Check" size={14} color="#241804" strokeWidth={3} />
                  </LinearGradient>
                ) : (
                  <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#f2ebda', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#d8cfba' }} />
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* TODAY'S RITUALS */}
        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2, color: GOLD, marginTop: 24, marginBottom: 14 }}>TODAY'S RITUALS</Text>
        {data.length === 0 ? (
          <View style={{ height: 200 }}><EmptyView message="No rituals yet. Add your first one." /></View>
        ) : (
          <View style={{ gap: 12 }}>
            {data.map((h: Habit) => (
              <View
                key={h.id}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, borderRadius: 18, padding: 16, boxShadow: '0px 6px 16px rgba(120,90,30,0.05)' }}
              >
                <Pressable
                  onPress={() => router.push(('/habit-detail?id=' + h.id) as never)}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 }}
                >
                  <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: '#f5eedd', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={h.icon} size={21} color={GOLD} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: INK }}>{h.title}</Text>
                    <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: h.doneToday ? '#5a9a55' : MUTE, marginTop: 2 }}>
                      {h.doneToday ? '✓ Complete' : 'Not yet'}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => toggle.mutate(h.id)}
                  disabled={toggle.isPending}
                  hitSlop={8}
                  style={
                    h.doneToday
                      ? { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }
                      : { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: '#d8cfba', alignItems: 'center', justifyContent: 'center' }
                  }
                >
                  {h.doneToday ? (
                    <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="Check" size={15} color="#241804" strokeWidth={3} />
                    </LinearGradient>
                  ) : null}
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, palette, shadow } from '@starmagic/ui';
import { Icon, Starfield, GoldButton, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useActiveChallenge } from '../hooks/use-active-challenge';
import type { ChallengeDayStatus, ChallengeReward } from '../../domain/entities/challenge';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function ChallengeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useActiveChallenge();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this challenge." onRetry={() => void refetch()} />
      </View>
    );

  const { totalDays, currentDay, days, rewards, description, title } = data;
  const pct = totalDays ? Math.round((currentDay / totalDays) * 100) : 0;
  const nextDay = Math.min(currentDay + 1, totalDays);
  const goDay = (n: number) => router.push(('/challenge-day?day=' + n) as never);

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* HEADER */}
        <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 22, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>{title}</Text>
          <View style={{ width: 42 }} />
        </View>

        <View style={{ paddingHorizontal: 22, paddingTop: 14 }}>
          {/* NAVY PROGRESS CARD — shadow on outer wrapper, gradient/starfield clipped on inner */}
          <Rise duration={500} style={[{ borderRadius: 26 }, shadow.navy]}>
            <View style={{ borderRadius: 26, overflow: 'hidden', paddingVertical: 24, paddingHorizontal: 22 }}>
              <LinearGradient colors={['#0d2f4d', '#06192c']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
              <Starfield density={20} width={346} height={170} style={{ opacity: 0.5 }} />
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2, color: palette.gold[300] }}>YOUR PROGRESS</Text>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 8 }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 46, lineHeight: 46, color: '#fff' }}>
                  {currentDay}
                  <Text style={{ color: 'rgba(255,255,255,0.5)' }}>/{totalDays}</Text>
                </Text>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 6 }}>days completed</Text>
              </View>
              <View style={{ marginTop: 16, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' }}>
                <View style={{ width: `${pct}%`, height: 8, borderRadius: 999, overflow: 'hidden' }}>
                  <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={StyleSheet.absoluteFill} />
                </View>
              </View>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: palette.gold[300], marginTop: 8 }}>{pct}% complete</Text>
            </View>
          </Rise>

          {/* DAY GRID */}
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK, marginTop: 22, marginBottom: 14 }}>Your days</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
            {days.map((d: ChallengeDayStatus) => {
              const complete = d.done;
              const current = d.day === currentDay + 1;
              const tappable = complete || current;
              const cellW = (390 - 22 * 2 - 9 * 6) / 7;
              return (
                <Pressable
                  key={d.day}
                  onPress={() => tappable && goDay(d.day)}
                  disabled={!tappable}
                  style={{ width: cellW, height: cellW, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: complete ? 'transparent' : CARD, borderWidth: complete ? 0 : 1, borderColor: current ? GOLD : LINE, overflow: 'hidden' }}
                >
                  {complete ? (
                    <>
                      <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={StyleSheet.absoluteFill} />
                      <Icon name="Check" size={16} color="#241804" strokeWidth={2.5} />
                    </>
                  ) : (
                    <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: current ? GOLD : '#bdb39c' }}>{d.day}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* ABOUT */}
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK, marginTop: 26, marginBottom: 8 }}>About this challenge</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 22.3, color: MUTE }}>{description}</Text>

          {/* REWARDS HISTORY */}
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 26 }}>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>Rewards history</Text>
            <Pressable hitSlop={8}><Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: GOLD }}>View more</Text></Pressable>
          </View>
          <View style={{ marginTop: 12, gap: 10 }}>
            {rewards.map((r: ChallengeReward) => (
              <View key={r.id} style={{ borderRadius: 16, boxShadow: '0px 6px 16px rgba(120,90,30,0.05)' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 13, paddingHorizontal: 15, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="Snowflake" size={17} color={GOLD} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK }}>{r.title}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.sans, fontSize: 11.5, color: MUTE, marginTop: 2 }}>{r.detail}</Text>
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, color: '#bdb39c', marginTop: 3 }}>{r.when}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: GOLD }}>+{r.amount}</Text>
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 9, color: MUTE }}>{r.currency}</Text>
                </View>
              </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* STICKY CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.38]} style={StyleSheet.absoluteFill} />
        <GoldButton label="Continue challenge" icon="ArrowRight" onPress={() => goDay(nextDay)} height={56} />
      </View>
    </View>
  );
}

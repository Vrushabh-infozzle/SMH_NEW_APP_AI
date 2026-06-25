import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, palette } from '@starmagic/ui';
import { Icon, Starfield, GoldButton, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useChallengeDay } from '../hooks/use-challenge-day';
import { useCompleteDay } from '../hooks/use-complete-day';
import type { ChallengeContentItem } from '../../domain/entities/challenge';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function ChallengeDayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { day } = useLocalSearchParams<{ day?: string }>();
  const dayNum = Number(day ?? '1');
  const { data, isLoading, isError, refetch } = useChallengeDay(dayNum);
  const complete = useCompleteDay();
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [celebrate, setCelebrate] = useState(false);

  const goChallenge = () => (router.canGoBack() ? router.back() : router.replace('/challenges'));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this day." onRetry={() => void refetch()} />
      </View>
    );

  const isDone = (i: ChallengeContentItem) => i.done || doneIds.has(i.id);
  const allDone = data.items.every(isDone);

  const onMarkComplete = () => {
    complete.mutate(data.day, { onSuccess: (r) => { if (r.ok) setCelebrate(true); } });
  };

  // CELEBRATION STATE
  if (celebrate) {
    return (
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <StatusBar style="light" />
        <LinearGradient colors={['#0d2f4d', '#06192c']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
        <Starfield density={44} width={390} height={844} style={{ opacity: 0.5 }} />
        <Rise duration={500} dy={0} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, paddingTop: insets.top }}>
          <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 0px 60px rgba(217,168,67,0.6)' }}>
            <Icon name="Trophy" size={50} color="#241804" />
          </LinearGradient>
          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 2, color: palette.gold[300], marginTop: 28 }}>DAY {data.day} COMPLETED</Text>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 34, color: '#fff', marginTop: 8, marginBottom: 12, textAlign: 'center' }}>You are healing</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: 'rgba(255,255,255,0.7)', textAlign: 'center', maxWidth: 290 }}>
            Awesome work — you're becoming your best self, one day at a time.
          </Text>
          <View style={{ marginTop: 26, paddingVertical: 16, paddingHorizontal: 28, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="Sparkles" size={18} color="#241804" />
            </LinearGradient>
            <View>
              <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: '#fff' }}>+{data.coinsReward} Magic Coins</Text>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>added to your wallet</Text>
            </View>
          </View>
        </Rise>
        <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 18, gap: 11 }}>
          <GoldButton label="View progress" icon="TrendingUp" onPress={goChallenge} height={56} />
          <Pressable onPress={() => router.replace('/(tabs)')} style={{ height: 52, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: '#fff' }}>Go home</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // IN-PROGRESS STATE
  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* HEADER */}
        <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 22, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={goChallenge} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Day {data.day}</Text>
          <Pressable style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="Search" size={18} color={INK} />
          </Pressable>
        </View>

        <Rise duration={500} style={{ paddingHorizontal: 22, paddingTop: 14 }}>
          <View style={{ alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 999, backgroundColor: '#fcf2dd' }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 0.6, color: GOLD }}>{data.challengeTitle}</Text>
          </View>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 28, color: INK, marginTop: 12, marginBottom: 6 }}>{data.title}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22.4, color: MUTE, marginBottom: 22 }}>{data.subtitle}</Text>

          {/* CONTENT LIST */}
          <View style={{ gap: 13 }}>
            {data.items.map((item: ChallengeContentItem) => {
              const on = isDone(item);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setDoneIds((prev) => new Set(prev).add(item.id))}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: on ? GOLD : LINE, boxShadow: '0px 6px 16px rgba(120,90,30,0.05)' }}
                >
                  <View style={{ width: 64, height: 64, borderRadius: 14, overflow: 'hidden' }}>
                    <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    {!on ? (
                      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
                        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="Play" size={12} color={GOLD} fill={GOLD} />
                        </View>
                      </View>
                    ) : null}
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>{item.title}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 3 }}>{item.meta}</Text>
                  </View>
                  {on ? (
                    <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="Check" size={15} color="#241804" strokeWidth={2.5} />
                    </LinearGradient>
                  ) : (
                    <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#f0e8d6', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="Check" size={15} color="#c9bfa8" strokeWidth={2.5} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </Rise>
      </ScrollView>

      {/* STICKY CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.30]} style={StyleSheet.absoluteFill} />
        <View style={{ opacity: allDone ? 1 : 0.85 }}>
          <GoldButton label={allDone ? 'Mark day complete' : 'Mark as complete'} icon="Check" onPress={onMarkComplete} height={56} />
        </View>
      </View>
    </View>
  );
}

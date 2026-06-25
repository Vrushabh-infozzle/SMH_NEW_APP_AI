import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, palette } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView, EmptyView, Rise } from '@/shared/ui';
import { useLeaderboard } from '../hooks/use-leaderboard';
import type { LeaderboardEntry } from '../../domain/entities/leaderboard-entry';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

const fmt = (n: number) => n.toLocaleString('en-US');
const first = (name: string) => name.split(' ')[0];

function Podium({ entry, place, size }: { entry: LeaderboardEntry; place: number; size: number }) {
  const isFirst = place === 1;
  return (
    <View style={{ alignItems: 'center' }}>
      <LinearGradient
        colors={isFirst ? gradients.gold.colors : ['#e3dac6', '#e3dac6']}
        locations={isFirst ? gradients.gold.locations : undefined}
        start={gradients.gold.start}
        end={gradients.gold.end}
        style={{ width: size, height: size, borderRadius: size / 2, padding: 3 }}
      >
        <Image source={{ uri: entry.avatar }} style={{ flex: 1, borderRadius: size / 2, borderWidth: 2, borderColor: '#fff' }} contentFit="cover" />
        <View style={{ position: 'absolute', bottom: -6, left: 0, right: 0, alignItems: 'center' }}>
          {isFirst ? (
            <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 12, color: '#241804' }}>{place}</Text>
            </LinearGradient>
          ) : (
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 12, color: MUTE }}>{place}</Text>
            </View>
          )}
        </View>
      </LinearGradient>
      <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: INK, marginTop: 12 }}>{first(entry.name)}</Text>
      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: GOLD }}>{fmt(entry.points)}</Text>
    </View>
  );
}

type TabView = 'leaderboard' | 'starcoins';
type Period = 'Today' | 'This Week' | 'All Time';

export function LeaderboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<TabView>('leaderboard');
  const [period, setPeriod] = useState<Period>('This Week');
  const { data, isLoading, isError, refetch } = useLeaderboard();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load the leaderboard." onRetry={() => void refetch()} />
      </View>
    );

  const sorted = [...data].sort((a, b) => a.rank - b.rank);
  const top3 = sorted.slice(0, 3);
  const rest = sorted.slice(3);
  // podium order: 2nd · 1st · 3rd
  const podium = [top3[1], top3[0], top3[2]].filter(Boolean) as LeaderboardEntry[];
  const sizes: Record<number, number> = { 1: 82, 2: 64, 3: 56 };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER */}
        <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 22, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>
            {view === 'starcoins' ? 'Star Coins' : 'Leaderboard'}
          </Text>
          <View style={{ width: 42 }} />
        </View>

        {/* SUB-TOGGLE */}
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 4 }}>
          {(['leaderboard', 'starcoins'] as const).map((v) => {
            const label = v === 'leaderboard' ? 'Leaderboard' : 'Star Coins';
            const active = view === v;
            return (
              <Pressable
                key={v}
                onPress={() => {
                  if (v === 'starcoins') {
                    router.push('/magic-coins' as never);
                  } else {
                    setView(v);
                  }
                }}
                style={{ flex: 1, height: 42, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: active ? 0 : 1, borderColor: LINE, backgroundColor: active ? undefined : CARD }}
              >
                {active ? (
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 999 }}
                  />
                ) : null}
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: active ? '#241804' : MUTE }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* PERIOD FILTER */}
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 22, paddingTop: 14, marginBottom: 20 }}>
          {(['Today', 'This Week', 'All Time'] as const).map((p) => {
            const active = period === p;
            return (
              <Pressable
                key={p}
                onPress={() => setPeriod(p)}
                style={{ flex: 1, height: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: active ? GOLD : LINE, backgroundColor: active ? '#fcf2dd' : CARD }}
              >
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: active ? GOLD : MUTE }}>{p}</Text>
              </Pressable>
            );
          })}
        </View>

        {data.length === 0 ? (
          <View style={{ height: 360 }}><EmptyView message="No one on the board yet. Begin a practice to join." /></View>
        ) : (
          <View style={{ paddingHorizontal: 22 }}>
            {/* PODIUM */}
            <Rise duration={500} style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 12, marginBottom: 22 }}>
              {podium.map((e) => (
                <Podium key={e.rank} entry={e} place={e.rank} size={sizes[e.rank] ?? 56} />
              ))}
            </Rise>

            {/* RANKED LIST */}
            <View style={{ gap: 9 }}>
              {rest.map((e: LeaderboardEntry) =>
                e.isMe ? (
                  // navy colored shadow → boxShadow (Android-safe)
                  <View key={e.rank} style={{ borderRadius: 16, boxShadow: '0px 10px 24px rgba(6,25,44,0.28)' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, paddingHorizontal: 14, borderRadius: 16, overflow: 'hidden' }}>
                      <LinearGradient colors={['#0d2f4d', '#06192c']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
                      <Text style={{ width: 22, textAlign: 'center', fontFamily: 'SpaceGrotesk_Bold', fontSize: 14, color: palette.gold[300] }}>{e.rank}</Text>
                      <Image source={{ uri: e.avatar }} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: palette.gold[400] }} contentFit="cover" />
                      <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: '#fff' }}>{e.name}</Text>
                      <Text style={{ fontFamily: fonts.serif, fontSize: 14, color: palette.gold[300] }}>{fmt(e.points)}</Text>
                    </View>
                  </View>
                ) : (
                  <View key={e.rank} style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                    <Text style={{ width: 22, textAlign: 'center', fontFamily: 'SpaceGrotesk_Bold', fontSize: 14, color: MUTE }}>{e.rank}</Text>
                    <Image source={{ uri: e.avatar }} style={{ width: 38, height: 38, borderRadius: 19 }} contentFit="cover" />
                    <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{e.name}</Text>
                    <Text style={{ fontFamily: fonts.serif, fontSize: 14, color: GOLD }}>{fmt(e.points)}</Text>
                  </View>
                ),
              )}
            </View>

            <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 19.2, color: MUTE, textAlign: 'center', marginTop: 18 }}>
              Rise together — every practice lifts the whole circle.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

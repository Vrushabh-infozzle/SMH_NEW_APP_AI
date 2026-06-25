import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow, glow } from '@starmagic/ui';
import { Icon, KenBurnsImage, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useContentList } from '../hooks/use-content-list';
import type { ContentItem } from '../../domain/entities/content';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

// Warm gold-tinted card shadows matching the kit (rgba(120,90,30,*)).
const shadowFeatured = { shadowColor: '#785a1e', shadowOpacity: 0.16, shadowRadius: 22, shadowOffset: { width: 0, height: 14 }, elevation: 10 } as const;
const shadowTile = { shadowColor: '#785a1e', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 6 } as const;

const CHIPS = ['All', 'Meditation', 'Breathwork', 'Sleep', 'Sound'] as const;
// Maps a UI chip to the kicker tag(s) used by content items.
const CHIP_MATCH: Record<string, (c: ContentItem) => boolean> = {
  All: () => true,
  Meditation: (c) => c.category === 'meditations',
  Breathwork: (c) => c.category === 'breathwork',
  Sleep: (c) => c.kicker === 'SLEEP',
  Sound: (c) => c.kicker === 'HEAL' || c.kicker === 'ACTIVATION',
};

export function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useContentList();
  const [chip, setChip] = useState<string>('All');

  const list = useMemo(
    () => (data ?? []).filter(CHIP_MATCH[chip] ?? CHIP_MATCH.All),
    [data, chip],
  );

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load the library." onRetry={() => void refetch()} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER — no bottom divider */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 12 }}>
          <Rise duration={500} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: GOLD }}>INFINITY LIBRARY</Text>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 38, color: INK, marginTop: 6 }}>Explore</Text>
            </View>
            <Pressable
              onPress={() => router.push('/meditations')}
              style={[{ width: 44, height: 44, borderRadius: 22, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }, { boxShadow: '0px 4px 14px rgba(120,90,30,0.08)' }]}
            >
              <Icon name="Search" size={19} color={INK} />
            </Pressable>
          </Rise>

          {/* CHIPS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -22, marginTop: 20 }}
            contentContainerStyle={{ gap: 9, paddingHorizontal: 22, paddingBottom: 4 }}
          >
            {CHIPS.map((c) => {
              const on = c === chip;
              const inner = (
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: on ? '#241804' : MUTE }}>{c}</Text>
              );
              return (
                <Pressable key={c} onPress={() => setChip(c)}>
                  {on ? (
                    <LinearGradient
                      colors={gradients.gold.colors}
                      locations={gradients.gold.locations}
                      start={gradients.gold.start}
                      end={gradients.gold.end}
                      style={{ height: 38, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}
                    >
                      {inner}
                    </LinearGradient>
                  ) : (
                    <View style={{ height: 38, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                      {inner}
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          {/* FEATURED — editor's choice (outer shadow wrapper / inner clip) */}
          <Rise duration={600} delay={120} style={[{ marginTop: 22, borderRadius: 26, backgroundColor: CARD }, shadowFeatured, { boxShadow: glow.warmStrong }]}>
            <Pressable
              onPress={() => data?.[0] && router.push('/content/' + data[0].id)}
              style={{ height: 180, borderRadius: 26, overflow: 'hidden' }}
            >
              <KenBurnsImage source={{ uri: data?.[0]?.image ?? 'https://picsum.photos/seed/smh-magical-garden/800/1000' }} style={StyleSheet.absoluteFill} contentFit="cover" />
              <LinearGradient
                colors={['rgba(26,18,6,0.7)', 'rgba(26,18,6,0.1)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.6 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ position: 'absolute', left: 20, top: 0, bottom: 0, width: '64%', justifyContent: 'center' }}>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, letterSpacing: 1.8, color: '#f0d6a3' }}>EDITOR'S CHOICE</Text>
                <Text style={{ fontFamily: fonts.serif, fontSize: 26, lineHeight: 27, color: '#fff', marginTop: 6, marginBottom: 10 }}>Frequency Spa</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                  <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="Play" size={13} color="#241804" fill="#241804" />
                  </LinearGradient>
                  <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: '#fff' }}>30 min · Live</Text>
                </View>
              </View>
            </Pressable>
          </Rise>

          {/* GRID HEADER */}
          <View style={{ marginTop: 26, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK }}>All practices</Text>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>{list.length} sessions</Text>
          </View>
        </View>

        {/* 2-COL GRID */}
        {list.length === 0 ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyView message="No practices in this filter yet." />
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {list.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push('/content/' + item.id)}
                style={{ width: '48%', marginBottom: 16 }}
              >
                <View style={[{ borderRadius: 20, backgroundColor: CARD }, shadowTile, { boxShadow: glow.warmMd }]}>
                  <View style={{ height: 150, borderRadius: 20, overflow: 'hidden' }}>
                    <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                  </View>
                </View>
                <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: INK, marginTop: 9 }}>{item.title}</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 1 }}>
                  {cap(item.kicker)} · {item.duration}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function cap(s: string): string {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

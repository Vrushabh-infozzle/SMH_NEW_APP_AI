import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, KenBurnsImage, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useContentList } from '../hooks/use-content-list';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

// Warm gold-tinted colored shadows — use boxShadow so Android renders the tint correctly.
// Hero: rgba(120,90,30,0.16) → glow.warmStrong; Row: exact design value 0 6px 16px rgba(120,90,30,0.05).
const boxShadowHero = glow.warmStrong;
const boxShadowRow = '0px 6px 16px rgba(120,90,30,0.05)';

interface CatMeta {
  title: string;
  eyebrow: string;
  lead: string;
  blurb: string;
}

const CATS: Record<string, CatMeta> = {
  meditations: {
    title: 'Meditations',
    eyebrow: 'STILLNESS',
    lead: 'Find Your Inner Stillness',
    blurb: 'Guided journeys to quiet the mind, restore balance and return you to presence.',
  },
  light: {
    title: 'Light Language',
    eyebrow: 'TRANSMISSIONS',
    lead: 'Light Language for Inner Peace',
    blurb: 'Channelled sound and frequency to bypass the mind and speak directly to your cells.',
  },
  breathwork: {
    title: 'Breathwork',
    eyebrow: 'THE BREATH',
    lead: 'Breathe Into Aliveness',
    blurb: 'Conscious breathing practices to release tension and energise the body.',
  },
  yoga: {
    title: 'Yoga',
    eyebrow: 'EMBODIMENT',
    lead: 'Move With Intention',
    blurb: 'Flowing sequences that unite breath and body for grounded, open presence.',
  },
  mystery: {
    title: 'Mystery School',
    eyebrow: 'MYSTERY SCHOOL',
    lead: 'The Nature of Consciousness',
    blurb: 'Deep teachings from the Mystery School to expand awareness and understanding.',
  },
  healing: {
    title: 'Remote Healing',
    eyebrow: 'HEALING',
    lead: 'Healing Across Space & Time',
    blurb: 'Remote healing transmissions to clear, recalibrate and restore your energy field.',
  },
  'high-vibration': {
    title: 'High Vibration',
    eyebrow: 'FREQUENCY',
    lead: 'Raise Your Frequency',
    blurb: 'High-frequency activations to elevate your state and amplify your light.',
  },
};

export function CategoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cat } = useLocalSearchParams<{ cat?: string }>();
  const catKey = cat ?? 'meditations';
  const meta = CATS[catKey] ?? CATS.meditations;

  const { data, isLoading, isError, refetch } = useContentList(catKey);
  const [filter, setFilter] = useState<string>('All');

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/explore'));

  const filters = useMemo(() => {
    const kickers = Array.from(new Set((data ?? []).map((c) => cap(c.kicker))));
    return ['All', ...kickers];
  }, [data]);

  const list = useMemo(
    () => (data ?? []).filter((c) => filter === 'All' || cap(c.kicker) === filter),
    [data, filter],
  );

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this category." onRetry={() => void refetch()} />
      </View>
    );

  const hero = data[0]?.image ?? 'https://picsum.photos/seed/smh-cat/800/1000';

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      {/* HEADER — no bottom divider */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 22, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={goBack} style={circle}>
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>{meta.title}</Text>
        <Pressable onPress={() => router.push('/meditations')} style={circle}>
          <Icon name="Search" size={17} color={INK} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 8, paddingBottom: 130 }}>
        {/* HERO (outer shadow wrapper / inner clip) */}
        <Rise duration={500} style={{ paddingHorizontal: 22 }}>
          <View style={{ borderRadius: 26, backgroundColor: CARD, boxShadow: boxShadowHero }}>
            <Pressable
              onPress={() => data[0] && router.push('/content/' + data[0].id)}
              style={{ height: 188, borderRadius: 26, overflow: 'hidden' }}
            >
              <KenBurnsImage source={{ uri: hero }} style={StyleSheet.absoluteFill} contentFit="cover" />
              <LinearGradient
                colors={['rgba(26,18,6,0.78)', 'rgba(26,18,6,0.12)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.6 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ position: 'absolute', left: 22, top: 0, bottom: 0, width: '70%', justifyContent: 'center' }}>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, letterSpacing: 2, color: '#f0d6a3' }}>{meta.eyebrow}</Text>
                <Text style={{ fontFamily: fonts.serif, fontSize: 25, lineHeight: 28, color: '#fff', marginTop: 9, marginBottom: 8 }}>{meta.lead}</Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, color: 'rgba(255,255,255,0.82)' }}>{meta.blurb}</Text>
              </View>
            </Pressable>
          </View>
        </Rise>

        {/* FILTERS */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9, paddingHorizontal: 22, paddingTop: 20 }}>
          {filters.map((f) => {
            const on = filter === f;
            const inner = <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: on ? '#241804' : MUTE }}>{f}</Text>;
            return (
              <Pressable key={f} onPress={() => setFilter(f)}>
                {on ? (
                  <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ height: 38, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}>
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

        {/* LIST */}
        {list.length === 0 ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyView message="Nothing here in this filter yet." />
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, marginTop: 20, gap: 13 }}>
            {list.map((item, idx) => {
              const done = idx % 3 === 1;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => router.push('/content/' + item.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 11, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: boxShadowRow }}
                >
                  <View style={{ width: 88, height: 88, borderRadius: 15, overflow: 'hidden' }}>
                    <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(26,18,6,0.18)', alignItems: 'center', justifyContent: 'center' }]}>
                      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name={item.unlocked ? 'Play' : 'Lock'} size={13} color={GOLD} fill={item.unlocked ? GOLD : 'none'} />
                      </View>
                    </View>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 5 }}>
                      <View style={{ backgroundColor: '#fbf3e3', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, letterSpacing: 0.8, color: GOLD }}>{item.kicker}</Text>
                      </View>
                      {done ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                          <Icon name="Check" size={10} color={GOLD} strokeWidth={3} />
                          <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 9, color: MUTE }}>DONE</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text numberOfLines={2} style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK, lineHeight: 18 }}>{item.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                      <Icon name="Clock" size={12} color={MUTE} />
                      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>{item.duration}</Text>
                      {item.likeCount > 0 ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8 }}>
                          <Icon name="Heart" size={12} color={MUTE} fill={item.liked ? GOLD : 'none'} />
                          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>{item.likeCount}</Text>
                        </View>
                      ) : null}
                      {!item.unlocked ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: 8 }}>
                          <Icon name="Lock" size={11} color={GOLD} />
                          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: GOLD }}>Infinity</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <Icon name="ChevronRight" size={18} color="#c9bfa8" />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const circle = { width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center' as const, justifyContent: 'center' as const };

function cap(s: string): string {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

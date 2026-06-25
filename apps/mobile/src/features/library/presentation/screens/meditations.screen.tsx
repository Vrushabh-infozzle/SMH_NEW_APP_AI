import { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, KenBurnsImage, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useMeditations } from '../hooks/use-meditations';
import type { ContentItem } from '../../domain/entities/content';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

// Warm gold-tinted shadows matching the kit (rgba(120,90,30,*)).
const shadowFeatured = { shadowColor: '#785a1e', shadowOpacity: 0.16, shadowRadius: 22, shadowOffset: { width: 0, height: 14 }, elevation: 10 } as const;
const shadowTile = { shadowColor: '#785a1e', shadowOpacity: 0.1, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 5 } as const;
const shadowSearch = { shadowColor: '#785a1e', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 2 } as const;

const SECTION_TITLES = ['Most Liked', '5 Minute Meditations', 'Abundance', 'Healing'];

export function MeditationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useMeditations();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/explore'));

  // Group fetched items into editorial rails (deterministic round-robin so every
  // section is populated even from a small fixture set).
  const sections = useMemo(() => {
    const items = data ?? [];
    return SECTION_TITLES.map((title, i) => ({
      title,
      items: items.length
        ? Array.from({ length: Math.min(3, items.length) }, (_, j) => items[(i + j) % items.length])
        : ([] as ContentItem[]),
    }));
  }, [data]);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load meditations." onRetry={() => void refetch()} />
      </View>
    );

  const empty = data.length === 0;
  const featured = data[0];

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      {/* HEADER — no bottom divider */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 22, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={goBack} style={circle}>
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Meditations</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 8, paddingBottom: 130 }}>
        <Rise duration={500} style={{ paddingHorizontal: 22 }}>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 34, color: INK, marginTop: 6, marginBottom: 14 }}>Find your stillness</Text>
          <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: '0px 6px 16px rgba(120,90,30,0.05)' }, shadowSearch]}>
            <Icon name="Search" size={17} color={MUTE} />
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: MUTE }}>Search meditations…</Text>
          </View>
        </Rise>

        {/* FEATURED BANNER (outer shadow wrapper / inner clip) */}
        <View style={[{ marginHorizontal: 22, marginTop: 20, borderRadius: 26, backgroundColor: CARD, boxShadow: glow.warmStrong }, shadowFeatured]}>
          <Pressable
            onPress={() => featured && router.push('/content/' + featured.id)}
            style={{ height: 170, borderRadius: 26, overflow: 'hidden' }}
          >
            <KenBurnsImage source={{ uri: featured?.image ?? 'https://picsum.photos/seed/smh-inner-sun/800/1000' }} style={StyleSheet.absoluteFill} contentFit="cover" />
            <LinearGradient
              colors={['rgba(26,18,6,0.72)', 'rgba(26,18,6,0.1)']}
              locations={[0, 0.72]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.6 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={{ position: 'absolute', left: 20, top: 0, bottom: 0, width: '66%', justifyContent: 'center' }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, letterSpacing: 2, color: '#f0d6a3' }}>RECORDED LIVE</Text>
              <Text numberOfLines={2} style={{ fontFamily: fonts.serif, fontSize: 24, lineHeight: 26, color: '#fff', marginTop: 8, marginBottom: 10 }}>{featured?.title ?? 'Deep Sleep Frequency'}</Text>
              <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, alignSelf: 'flex-start' }}>
                <Icon name="Play" size={13} color="#241804" fill="#241804" />
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: '#241804' }}>Play now</Text>
              </LinearGradient>
            </View>
          </Pressable>
        </View>

        {empty ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyView message="No meditations available yet." />
          </View>
        ) : (
          sections.map((section) => (
            <View key={section.title} style={{ marginTop: 26 }}>
              <View style={{ paddingHorizontal: 22, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
                <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 21, color: INK }}>{section.title}</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: GOLD }}>See all</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingHorizontal: 22, paddingBottom: 6 }}>
                {section.items.map((item, idx) => {
                  const done = idx === 2;
                  return (
                    <Pressable key={`${section.title}-${item.id}-${idx}`} onPress={() => router.push('/content/' + item.id)} style={{ width: 150 }}>
                      <View style={[{ borderRadius: 20, backgroundColor: CARD, boxShadow: glow.warmMd }, shadowTile]}>
                      <View style={{ height: 150, borderRadius: 20, overflow: 'hidden' }}>
                        <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                        <LinearGradient colors={['rgba(26,18,6,0)', 'rgba(26,18,6,0.62)']} locations={[0.45, 1]} style={StyleSheet.absoluteFill} />
                        <View style={{ position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="Heart" size={14} color={GOLD} fill={done ? GOLD : 'none'} />
                        </View>
                        {done ? (
                          <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.92)' }}>
                            <Icon name="Check" size={9} color={GOLD} strokeWidth={3} />
                            <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 8, letterSpacing: 0.32, color: GOLD }}>DONE</Text>
                          </View>
                        ) : null}
                        <View style={{ position: 'absolute', left: 12, right: 12, bottom: 11 }}>
                          <Text numberOfLines={1} style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, lineHeight: 16, color: '#fff' }}>{item.title}</Text>
                          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, color: 'rgba(255,255,255,0.78)', marginTop: 3 }}>{cap(item.kicker)} · {item.duration}</Text>
                        </View>
                      </View>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const circle = { width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center' as const, justifyContent: 'center' as const };

function cap(s: string): string {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

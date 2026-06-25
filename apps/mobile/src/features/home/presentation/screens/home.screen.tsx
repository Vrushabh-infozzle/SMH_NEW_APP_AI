import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, Starfield, GoldButton, KenBurnsImage, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useHomeFeed } from '../hooks/use-home-feed';
import { useDrawerStore } from '@/features/menu/presentation/stores/drawer.store';
import type { LiveSession, RecItem } from '../../domain/entities/home-feed';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

// Infinity Library grid — [icon, label, tintBg, route]
const LIBRARY: Array<[string, string, string, string]> = [
  ['Headphones', 'Meditation', '#fbf3e3', '/meditations'],
  ['Languages', 'Light Language', '#f3eef6', '/category/light'],
  ['BookOpen', 'Mystery School', '#eef1f6', '/category/mystery'],
  ['Wind', 'Breathwork', '#eef4ef', '/breathlist'],
  ['Flower2', 'Cosmic Yoga', '#fbeee6', '/yoga'],
  ['HandHeart', 'Remote Healing', '#f6eef0', '/category/healing'],
  ['Dumbbell', 'Exercise', '#eef3f4', '/exercise'],
  ['Salad', 'Nutrition', '#eff4ec', '/nutrition'],
  ['Zap', 'High Vibration', '#f6eef0', '/category/high-vibration'],
  ['Newspaper', 'Blogs', '#eef3f4', '/blog'],
  ['ListMusic', 'Curated Playlists', '#fbf3e3', '/playlist'],
  ['GraduationCap', 'Resources', '#eff4ec', '/courses'],
];

const TOOLS: Array<[string, string, string, string]> = [
  ['Wind', 'Breath Pacer', 'Start breathing', '/breathlist'],
  ['CircleCheckBig', 'Habit Tracker', 'Start tracking', '/habits'],
];

export function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { data, isLoading, isError, refetch } = useHomeFeed();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load your home." onRetry={() => void refetch()} />
      </View>
    );

  const { featured, greetingName, stats, upcomingLive, recommended, activeChallenge } = data;
  const cont = data.continue;
  const tileW = (width - 44 - 36) / 4;

  const glass = {
    width: 42, height: 42, borderRadius: 21,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center' as const, justifyContent: 'center' as const,
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HERO */}
        <View style={{ height: 520 }}>
          <KenBurnsImage source={{ uri: featured.image }} style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(26,18,6,0.42)', 'rgba(26,18,6,0)', 'rgba(26,18,6,0.5)', 'rgba(26,18,6,0.74)']}
            locations={[0, 0.28, 0.72, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Starfield density={26} width={width} height={520} style={{ opacity: 0.4 }} />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8 }}>
            <Pressable onPress={() => useDrawerStore.getState().setOpen(true)} style={glass}><Icon name="Menu" size={19} color="#fff" /></Pressable>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 2.2, color: 'rgba(255,255,255,0.7)' }}>WELCOME BACK</Text>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: '#fff', marginTop: 2 }}>{greetingName}</Text>
            </View>
            <Pressable onPress={() => router.push('/notifications')} style={glass}>
              <Icon name="Bell" size={19} color="#fff" />
              <View style={{ position: 'absolute', top: 9, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: GOLD }} />
            </Pressable>
          </View>

          {/* stat chips */}
          <Rise duration={500} delay={120} style={{ flexDirection: 'row', justifyContent: 'center', gap: 9, flexWrap: 'wrap', paddingHorizontal: 22, paddingTop: 18 }}>
            <StatChip icon="Crown" label={stats.member} />
            <StatChip icon="Sparkles" label={String(stats.magicScore)} />
            <StatChip icon="Coins" label={stats.magicCoins.toLocaleString()} />
          </Rise>

          {/* hero bottom (staggered rise) */}
          <View style={{ position: 'absolute', left: 22, right: 22, bottom: 44 }}>
            <Rise duration={600} delay={200} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <View style={{ width: 22, height: 1, backgroundColor: '#f1cf9c' }} />
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 2, color: '#f0d6a3' }}>{featured.kicker}</Text>
            </Rise>
            <Animated.Text style={{ fontFamily: fonts.serif, fontSize: 44, lineHeight: 44, color: '#fff' }}>{featured.title}</Animated.Text>
            <Animated.Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: 'rgba(255,255,255,0.82)', marginTop: 12, marginBottom: 18, maxWidth: 280 }}>{featured.subtitle}</Animated.Text>
            <Rise duration={600} delay={500} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <GoldButton label="Begin" icon="Play" onPress={() => router.push('/events')} height={52} />
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>{featured.duration}{featured.live ? ' · Live' : ''}</Text>
            </Rise>
          </View>
        </View>

        {/* BODY */}
        <View style={{ marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: PAGE, paddingTop: 18 }}>
          {/* 1 · Infinity Library */}
          <Rise duration={500} delay={120} style={{ paddingHorizontal: 22, paddingTop: 30 }}>
            <SectionLabel action="See all" onAction={() => router.push('/(tabs)/explore')}>Infinity Library</SectionLabel>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {LIBRARY.map(([icn, t, bg, route]) => (
                <Pressable key={t} onPress={() => router.push(route as never)} style={{ width: tileW, alignItems: 'center', gap: 9, paddingVertical: 16, paddingHorizontal: 4, borderRadius: 20, backgroundColor: bg, borderWidth: 1, borderColor: LINE }}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon name={icn} size={21} color={GOLD} /></View>
                  <Text numberOfLines={2} style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 11, color: INK, textAlign: 'center', lineHeight: 14 }}>{t}</Text>
                </Pressable>
              ))}
            </View>
          </Rise>

          {/* 2 · Upcoming live */}
          <Rise duration={500} delay={220} style={{ paddingTop: 30 }}>
            <View style={{ paddingHorizontal: 22 }}><SectionLabel action="All events" onAction={() => router.push('/events')}>Upcoming live</SectionLabel></View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingHorizontal: 22, paddingBottom: 6 }}>
              {upcomingLive.map((l: LiveSession) => (
                <Pressable key={l.id} onPress={() => router.push('/events')} style={{ width: 252, borderRadius: 22, boxShadow: glow.warm }}>
                  <View style={{ borderRadius: 22, overflow: 'hidden', backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                  <View style={{ height: 116 }}>
                    <Image source={{ uri: l.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <View style={{ position: 'absolute', left: 12, top: 12, flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4, paddingHorizontal: 9, borderRadius: 999, overflow: 'hidden' }}>
                      <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={StyleSheet.absoluteFill} />
                      <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#241804' }} />
                      <Text style={{ fontFamily: fonts.grotesk, fontWeight: '700', fontSize: 9, letterSpacing: 1, color: '#241804' }}>{l.kind.toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={{ padding: 15, paddingTop: 13 }}>
                    <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: INK }}>{l.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="Clock" size={13} color={MUTE} /><Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: MUTE }}>{l.when}</Text></View>
                      <View style={{ borderRadius: 999, overflow: 'hidden' }}><LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ paddingVertical: 7, paddingHorizontal: 14 }}><Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 12, color: '#241804' }}>Book</Text></LinearGradient></View>
                    </View>
                  </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </Rise>

          {/* 3 · Recommended */}
          <Rise duration={500} delay={300} style={{ paddingTop: 30 }}>
            <View style={{ paddingHorizontal: 22 }}><SectionLabel action="See all" onAction={() => router.push('/(tabs)/explore')}>Recommended for you</SectionLabel></View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingHorizontal: 22, paddingBottom: 6 }}>
              {recommended.map((r: RecItem) => (
                <Pressable key={r.id} onPress={() => router.push('/session/' + r.id)} style={{ width: 150 }}>
                  <View style={{ height: 150, borderRadius: 22, boxShadow: glow.warmMd }}>
                    <View style={{ flex: 1, borderRadius: 22, overflow: 'hidden' }}>
                      <Image source={{ uri: r.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    </View>
                  </View>
                  <Text style={{ fontFamily: fonts.grotesk, fontWeight: '600', fontSize: 10, letterSpacing: 1.4, color: GOLD, marginTop: 11 }}>{r.kicker}</Text>
                  <Text style={{ fontFamily: fonts.serif, fontSize: 17, lineHeight: 19, color: INK, marginTop: 4 }}>{r.title}</Text>
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 4 }}>{r.meta}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Rise>

          {/* 4 · Continue */}
          {cont ? (
            <Rise duration={500} delay={380} style={{ paddingHorizontal: 22, paddingTop: 30 }}>
              <SectionLabel>Continue your journey</SectionLabel>
              <Pressable onPress={() => router.push('/player')} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 14, borderRadius: 22, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: glow.warm }}>
                <Image source={{ uri: cont.image }} style={{ width: 64, height: 64, borderRadius: 16 }} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 15, color: INK }}>{cont.title}</Text>
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: MUTE, marginTop: 3 }}>{cont.minutesLeft} min left</Text>
                  <View style={{ marginTop: 8, height: 3, borderRadius: 3, backgroundColor: LINE }}><View style={{ width: `${Math.round(cont.progress * 100)}%`, height: 3, borderRadius: 3, backgroundColor: GOLD }} /></View>
                </View>
                <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', boxShadow: glow.goldSoft }}><Icon name="Play" size={16} color="#241804" /></LinearGradient>
              </Pressable>
            </Rise>
          ) : null}

          {/* 5 · Active challenge */}
          {activeChallenge ? (
            <Rise duration={500} delay={460} style={{ paddingHorizontal: 22, paddingTop: 30 }}>
              <SectionLabel>Active challenge</SectionLabel>
              <View style={{ borderRadius: 24, boxShadow: '0px 14px 30px rgba(6,25,44,0.24)' }}>
              <Pressable onPress={() => router.push('/challenges')} style={{ borderRadius: 24, overflow: 'hidden' }}>
                <LinearGradient colors={['#143a5e', '#06192c']} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ padding: 22, paddingVertical: 24 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontFamily: fonts.grotesk, fontWeight: '600', fontSize: 11, letterSpacing: 1.6, color: '#f0d6a3' }}>{activeChallenge.journeyLabel}</Text>
                    <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{activeChallenge.dayLabel}</Text>
                  </View>
                  <Text style={{ fontFamily: fonts.serif, fontSize: 26, color: '#fff', marginTop: 10, marginBottom: 16 }}>{activeChallenge.title}</Text>
                  <View style={{ height: 6, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.16)' }}><View style={{ width: `${Math.round(activeChallenge.progress * 100)}%`, height: 6, borderRadius: 6, backgroundColor: GOLD }} /></View>
                  <View style={{ marginTop: 18, alignSelf: 'flex-start', borderRadius: 999, overflow: 'hidden' }}>
                    <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ flexDirection: 'row', alignItems: 'center', gap: 9, height: 46, paddingHorizontal: 22 }}>
                      <Icon name="Play" size={14} color="#241804" /><Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 13, color: '#241804' }}>Continue Day 4</Text>
                    </LinearGradient>
                  </View>
                </LinearGradient>
              </Pressable>
              </View>
            </Rise>
          ) : null}

          {/* 6 · Daily tools */}
          <Rise duration={500} delay={540} style={{ paddingHorizontal: 22, paddingTop: 30 }}>
            <SectionLabel>Daily tools</SectionLabel>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              {TOOLS.map(([icn, t, cta, route]) => (
                <Pressable key={t} onPress={() => router.push(route as never)} style={{ flex: 1, alignItems: 'flex-start', gap: 14, padding: 18, borderRadius: 22, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: glow.warm }}>
                  <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}><Icon name={icn} size={22} color={GOLD} /></View>
                  <View>
                    <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: INK }}>{t}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 }}><Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 12, color: GOLD }}>{cta}</Text><Icon name="ArrowRight" size={13} color={GOLD} /></View>
                  </View>
                </Pressable>
              ))}
            </View>
          </Rise>
        </View>
      </ScrollView>
    </View>
  );
}

function StatChip({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, height: 34, paddingHorizontal: 13, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.26)', backgroundColor: 'rgba(255,255,255,0.14)' }}>
      <Icon name={icon} size={14} color="#f0d6a3" />
      <Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 13, color: '#fff' }}>{label}</Text>
    </View>
  );
}

function SectionLabel({ children, action, onAction }: { children: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
      <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK }}>{children}</Text>
      {action ? (<Pressable onPress={onAction}><Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: GOLD }}>{action}</Text></Pressable>) : null}
    </View>
  );
}

import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@starmagic/ui';
import { Icon, GoldButton, KenBurnsImage, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useContent } from '../hooks/use-content';

const PAGE = '#faf6ec', INK = '#1f1a12', LINE = '#efe7d6';

export function SessionDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const contentId = id ?? '';
  const { data, isLoading, isError, refetch } = useContent(contentId);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/explore'));
  // Play the SELECTED track (live mode resolves /tracks/:id by this id), not the default.
  const play = () => router.push(contentId ? `/player?id=${contentId}` : '/player');

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this session." onRetry={() => void refetch()} />
      </View>
    );

  const meta: Array<[string, string]> = [
    ['Clock', data.duration],
    ['Headphones', 'Headphones'],
    ['Star', '4.9'],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
        {/* FULL-BLEED COVER → navy */}
        <View style={{ height: 440 }}>
          <KenBurnsImage source={{ uri: data.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(26,18,6,0.42)', 'rgba(26,18,6,0)', 'rgba(26,18,6,0.62)', 'rgba(26,18,6,0.8)']}
            locations={[0, 0.36, 0.78, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Starfield density={22} width={390} height={440} style={{ opacity: 0.35 }} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8 }}>
            <Pressable onPress={goBack} style={glass}><Icon name="ChevronLeft" size={20} color="#fff" /></Pressable>
            <Pressable style={glass}><Icon name="Bookmark" size={19} color="#fff" /></Pressable>
          </View>

          <View style={{ position: 'absolute', left: 22, right: 22, bottom: 46 }}>
            <Rise duration={600} delay={120} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <View style={{ width: 22, height: 1, backgroundColor: '#f1cf9c' }} />
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: '#f0d6a3' }}>{data.kicker} HEALING</Text>
            </Rise>
            <Animated.Text style={{ fontFamily: fonts.serif, fontSize: 42, color: '#fff', includeFontPadding: true }}>{data.title}</Animated.Text>
            <Rise duration={600} delay={360} style={{ flexDirection: 'row', gap: 20, marginTop: 14 }}>
              {meta.map(([icon, label]) => (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name={icon} size={14} color="#f0d6a3" />
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{label}</Text>
                </View>
              ))}
            </Rise>
          </View>
        </View>

        {/* BODY SHEET */}
        <View style={{ marginTop: -24, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: PAGE, paddingHorizontal: 22, paddingTop: 28 }}>
          <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 25, color: '#544c3c', marginBottom: 28 }}>{data.description}</Text>

          {/* GUIDED BY */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 30 }}>
            <Image source={{ uri: data.image }} style={{ width: 48, height: 48, borderRadius: 24 }} contentFit="cover" />
            <View>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 1.32, color: '#9a9079' }}>GUIDED BY</Text>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 17, color: INK }}>{authorName(data.author)}</Text>
            </View>
          </View>

          {/* FOUR MOVEMENTS */}
          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 1.76, color: '#b8862f', marginBottom: 14 }}>FOUR MOVEMENTS</Text>
          <View>
            {data.movements.map((m, i) => (
              <View
                key={m.index}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 15, borderBottomWidth: i < data.movements.length - 1 ? 1 : 0, borderBottomColor: LINE }}
              >
                <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: '#c9a24f', width: 24 }}>{String(m.index).padStart(2, '0')}</Text>
                <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_Medium', fontSize: 15, color: INK }}>{m.title}</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: '#9a9079' }}>{m.timestamp}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* STICKY CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 18, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.38]} style={StyleSheet.absoluteFill} />
        <GoldButton label="Begin Session" icon="Play" onPress={play} height={60} />
      </View>
    </View>
  );
}

/** "Star Magic · Jerry Sargeant" → "Jerry Sargeant" */
function authorName(author: string): string {
  const parts = author.split('·');
  return (parts[parts.length - 1] ?? author).trim();
}

const glass = {
  width: 42,
  height: 42,
  borderRadius: 21,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.18)',
  backgroundColor: 'rgba(255,255,255,0.12)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

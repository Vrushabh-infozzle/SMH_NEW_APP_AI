import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@starmagic/ui';
import { Icon, GoldButton, KenBurnsImage, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useContent } from '../hooks/use-content';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

// Floating play orb — deep neutral drop shadow per the kit (0 12px 32px rgba(0,0,0,0.32)).
const shadowOrb = { shadowColor: '#000', shadowOpacity: 0.32, shadowRadius: 16, shadowOffset: { width: 0, height: 12 }, elevation: 12 } as const;

export function ContentDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const contentId = id ?? '';
  const { data, isLoading, isError, refetch } = useContent(contentId);

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dl, setDl] = useState(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/explore'));
  const play = () => router.push(((data?.videoUrl ? '/watch?id=' : '/player?id=') + contentId) as never);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this session." onRetry={() => void refetch()} />
      </View>
    );

  const unlocked = data.unlocked;
  const onPrimary = () => (unlocked ? play() : router.push('/plans' as never));

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* FULL-BLEED COVER */}
        <View style={{ height: 360 }}>
          <KenBurnsImage source={{ uri: data.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(20,12,2,0.4)', 'rgba(20,12,2,0)', 'rgba(250,246,236,0.25)', PAGE]}
            locations={[0, 0.36, 0.86, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable onPress={goBack} style={glass}><Icon name="ChevronLeft" size={19} color="#fff" /></Pressable>
            <Pressable style={glass}><Icon name="Share2" size={18} color="#fff" /></Pressable>
          </View>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 170, alignItems: 'center' }}>
            <Pressable
              onPress={onPrimary}
              style={[{ width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' }, shadowOrb]}
            >
              <Icon name={unlocked ? 'Play' : 'Lock'} size={28} color={GOLD} fill={unlocked ? GOLD : 'none'} />
            </Pressable>
          </View>
        </View>

        {/* BODY */}
        <View style={{ paddingHorizontal: 24, paddingTop: 4 }}>
          <Rise duration={600} delay={120} style={{ alignSelf: 'flex-start', backgroundColor: '#fcf2dd', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 0.6, color: GOLD }}>{data.kicker} · {data.videoUrl ? 'VIDEO' : 'AUDIO'}</Text>
          </Rise>
          <Animated.Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 32, color: INK, marginTop: 12, marginBottom: 6 }}>{data.title}</Animated.Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 20 }}>
            <Image source={{ uri: data.image }} style={{ width: 30, height: 30, borderRadius: 15 }} contentFit="cover" />
            <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 13, color: MUTE }}>{data.author}</Text>
            <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="Clock" size={14} color={GOLD} />
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 13, color: MUTE }}>{data.duration}</Text>
            </View>
          </View>

          <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 25.5, color: '#3f3a30' }}>{data.description}</Text>

          {/* ACTIONS */}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
            <ActionButton icon="Heart" label={data.likeCount > 0 ? String(data.likeCount) : liked ? 'Liked' : 'Like'} on={liked || data.liked} fillable onPress={() => setLiked((v) => !v)} />
            <ActionButton icon="ListPlus" label="Playlist" on={saved} onPress={() => setSaved((v) => !v)} />
            <ActionButton icon={dl ? 'CircleCheck' : 'ArrowDownToLine'} label={dl ? 'Saved' : 'Download'} on={dl} onPress={() => setDl((v) => !v)} />
          </View>

          {/* MOVEMENTS */}
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 20, color: INK, marginTop: 26, marginBottom: 12 }}>In this session</Text>
          <View>
            {data.movements.map((m, i) => (
              <View
                key={m.index}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, borderBottomWidth: i < data.movements.length - 1 ? 1 : 0, borderBottomColor: LINE }}
              >
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#fcf2dd', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 12, color: GOLD }}>{m.index}</Text>
                </View>
                <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{m.title}</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: MUTE }}>{m.timestamp}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* STICKY CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.3]} style={StyleSheet.absoluteFill} />
        <GoldButton label={unlocked ? (data.videoUrl ? 'Watch teaching' : 'Start meditation') : 'Unlock with Infinity'} icon={unlocked ? 'Play' : 'Lock'} onPress={onPrimary} height={56} />
      </View>
    </View>
  );
}

function ActionButton({
  icon,
  label,
  on,
  fillable,
  onPress,
}: {
  icon: string;
  label: string;
  on: boolean;
  fillable?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{ flex: 1, alignItems: 'center', gap: 7, paddingVertical: 14, paddingHorizontal: 4, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: on ? GOLD : LINE }}
    >
      <Icon name={icon} size={20} color={on ? GOLD : INK} fill={on && fillable ? GOLD : 'none'} />
      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: on ? GOLD : MUTE }}>{label}</Text>
    </Pressable>
  );
}

const glass = {
  width: 42,
  height: 42,
  borderRadius: 21,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.28)',
  backgroundColor: 'rgba(255,255,255,0.16)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

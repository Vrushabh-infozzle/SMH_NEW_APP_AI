import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView } from '@/shared/ui';
import { useContent } from '../hooks/use-content';

const PAGE = '#faf6ec', NAVY = '#06192c', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

/**
 * Full-screen video player. Two entry modes:
 *  - `?id=` → fetch a content item (Mystery School teachings).
 *  - `?videoUrl=&title=&subtitle=` → play a URL directly (wellness yoga/exercise).
 */
export function WatchScreen() {
  const p = useLocalSearchParams<{ id?: string; videoUrl?: string; title?: string; subtitle?: string }>();
  const directUrl = str(p.videoUrl);
  const id = str(p.id);

  // Hook is always called; disabled (empty id) when we already have a direct URL.
  const { data, isLoading, isError, refetch } = useContent(directUrl ? '' : id);

  if (directUrl) {
    return <WatchSurface key={directUrl} videoUrl={directUrl} title={str(p.title)} subtitle={str(p.subtitle)} kicker={str(p.subtitle) || 'Practice'} description="" />;
  }

  if (isLoading) return <View style={{ flex: 1, backgroundColor: NAVY }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this teaching." onRetry={() => void refetch()} />
      </View>
    );

  return (
    <WatchSurface
      key={data.id}
      videoUrl={data.videoUrl}
      title={data.title}
      subtitle={data.author}
      kicker={data.kicker}
      description={data.description}
    />
  );
}

function WatchSurface({
  videoUrl,
  title,
  subtitle,
  kicker,
  description,
}: {
  videoUrl: string;
  title: string;
  subtitle: string;
  kicker: string;
  description: string;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const player = useVideoPlayer(videoUrl || null, (pl) => {
    pl.loop = false;
    pl.play();
  });

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/explore'));

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />

      {/* VIDEO STAGE */}
      <View style={{ height: 220 + insets.top, backgroundColor: NAVY, paddingTop: insets.top }}>
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          nativeControls
          fullscreenOptions={{ enable: true, orientation: 'landscape' }}
          allowsPictureInPicture
        />
        <View style={{ position: 'absolute', top: insets.top + 8, left: 18 }}>
          <Pressable onPress={goBack} style={glass}>
            <Icon name="ChevronLeft" size={20} color="#fff" />
          </Pressable>
        </View>
      </View>

      {/* BODY */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={{ paddingHorizontal: 24, paddingTop: 22 }}>
          <View style={{ alignSelf: 'flex-start', backgroundColor: '#fcf2dd', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 0.6, color: GOLD }}>{kicker} · VIDEO</Text>
          </View>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 30, lineHeight: 34, color: INK, marginTop: 12 }}>{title}</Text>
          {subtitle ? <Text style={{ fontFamily: fonts.grotesk, fontSize: 13, color: MUTE, marginTop: 6 }}>{subtitle}</Text> : null}
          {description ? (
            <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 25, color: '#3f3a30', marginTop: 18 }}>{description}</Text>
          ) : null}
        </View>
      </ScrollView>
    </View>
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

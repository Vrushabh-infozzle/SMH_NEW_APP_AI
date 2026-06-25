import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView } from '@/shared/ui';
import { usePlaylists } from '../hooks/use-playlists';
import { usePlaylist } from '../hooks/use-playlist';
import type { Playlist } from '../../domain/entities/playlist';
import type { PlaylistTrack } from '../../domain/entities/playlist-track';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

// Warm playlist shadows — boxShadow renders colored on Android (New Arch).
const boxShadowThumb = { boxShadow: '0px 6px 16px rgba(120,90,30,0.14)' } as const;
const boxShadowTile = { boxShadow: '0px 6px 16px rgba(184,134,47,0.22)' } as const;
const boxShadowSearch = { boxShadow: glow.warmSoft } as const;
const boxShadowMiniPlayer = { boxShadow: '0px 14px 32px rgba(6,25,44,0.32)' } as const;

export function PlaylistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = usePlaylists();
  // "In this playlist" preview — first playlist's tracks (matches the kit's lower list).
  const { data: detail } = usePlaylist(data?.[0]?.id ?? '');

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <Header insets={insets} onBack={goBack} onCreate={() => router.push('/playlist/create' as never)} />
        <ErrorView message="Couldn't load your vault." onRetry={() => void refetch()} />
      </View>
    );

  const tracks = detail?.tracks ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <Header insets={insets} onBack={goBack} onCreate={() => router.push('/playlist/create' as never)} />

      {data.length === 0 ? (
        <EmptyView message="Your vault is empty. Tap + to create your first playlist." />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 22, paddingBottom: 130 }}
        >
          {/* SEARCH */}
          <Pressable
            onPress={() => router.push('/(tabs)/explore')}
            style={[
              { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 13, paddingHorizontal: 16, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE },
              boxShadowSearch,
            ]}
          >
            <Icon name="Search" size={17} color={MUTE} />
            <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, color: MUTE }}>Search your vault…</Text>
          </Pressable>

          {/* PLAYLISTS */}
          <View style={{ marginTop: 22, gap: 4 }}>
            {data.map((p: Playlist) => (
              <Pressable
                key={p.id}
                onPress={() => router.push(`/playlist/${p.id}`)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 15, paddingVertical: 11, paddingHorizontal: 4 }}
              >
                {p.coverImage ? (
                  <View style={[{ width: 56, height: 56, borderRadius: 15, backgroundColor: CARD }, boxShadowThumb]}>
                    <Image
                      source={{ uri: p.coverImage }}
                      style={{ width: 56, height: 56, borderRadius: 15 }}
                      contentFit="cover"
                    />
                  </View>
                ) : (
                  <View style={[{ width: 56, height: 56, borderRadius: 15 }, boxShadowTile]}>
                    <LinearGradient
                      colors={gradients.goldTile.colors}
                      locations={gradients.goldTile.locations}
                      start={gradients.goldTile.start}
                      end={gradients.goldTile.end}
                      style={{ width: 56, height: 56, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Icon name={p.icon ?? 'ListMusic'} size={22} color="#241804" />
                    </LinearGradient>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.serif, fontSize: 17, color: INK }}>{p.title}</Text>
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 2 }}>
                    {p.trackCount} sounds
                  </Text>
                </View>
                <Icon name="EllipsisVertical" size={18} color="#c4baa3" />
              </Pressable>
            ))}
          </View>

          {/* IN THIS PLAYLIST */}
          {tracks.length > 0 ? (
            <>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 20, color: INK, marginTop: 24, marginBottom: 12 }}>
                In this playlist
              </Text>
              <View>
                {tracks.map((t: PlaylistTrack, i: number) => (
                  <Pressable
                    key={t.id}
                    onPress={() => router.push(`/player?id=${t.id}`)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 14,
                      paddingVertical: 12,
                      borderBottomWidth: i < tracks.length - 1 ? 1 : 0,
                      borderBottomColor: LINE,
                    }}
                  >
                    <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="Music" size={16} color={GOLD} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={1} style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{t.title}</Text>
                      <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 2 }}>{t.artist} · {t.duration}</Text>
                    </View>
                    <Icon name="Play" size={16} color={GOLD} fill={GOLD} />
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
        </ScrollView>
      )}

      {/* NAVY MINI-PLAYER */}
      <Pressable
        onPress={() => router.push('/player')}
        style={[
          {
            position: 'absolute',
            left: 14,
            right: 14,
            bottom: insets.bottom + 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 13,
            paddingVertical: 11,
            paddingHorizontal: 14,
            borderRadius: 20,
            backgroundColor: '#06192c',
          },
          boxShadowMiniPlayer,
        ]}
      >
        <LinearGradient
          colors={['#0d2f4d', '#06192c']}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
        />
        <Image source={{ uri: 'https://picsum.photos/seed/starmagic-sleep/800/1000' }} style={{ width: 46, height: 46, borderRadius: 13 }} contentFit="cover" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13.5, color: '#fff' }}>The Magical Garden</Text>
          <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Star Magic</Text>
        </View>
        <Icon name="SkipBack" size={18} color="rgba(255,255,255,0.8)" />
        <LinearGradient
          colors={gradients.gold.colors}
          locations={gradients.gold.locations}
          start={gradients.gold.start}
          end={gradients.gold.end}
          style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="Pause" size={16} color="#241804" fill="#241804" />
        </LinearGradient>
        <Icon name="SkipForward" size={18} color="rgba(255,255,255,0.8)" />
      </Pressable>
    </View>
  );
}

function Header({
  insets,
  onBack,
  onCreate,
}: {
  insets: { top: number };
  onBack: () => void;
  onCreate: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: insets.top + 8,
        paddingHorizontal: 22,
        paddingBottom: 6,
      }}
    >
      <Pressable
        onPress={onBack}
        style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="ChevronLeft" size={19} color={INK} />
      </Pressable>
      <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>My Vault</Text>
      <Pressable onPress={onCreate}>
        <LinearGradient
          colors={gradients.gold.colors}
          locations={gradients.gold.locations}
          start={gradients.gold.start}
          end={gradients.gold.end}
          style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="Plus" size={19} color="#241804" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

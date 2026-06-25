import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow } from '@starmagic/ui';
import { Icon, GoldButton, KenBurnsImage, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { usePlaylist } from '../hooks/use-playlist';
import type { PlaylistTrack } from '../../domain/entities/playlist-track';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f', DANGER = '#c0563f';

const MENU: { icon: string; label: string; danger?: boolean }[] = [
  { icon: 'Pencil', label: 'Rename playlist' },
  { icon: 'Pin', label: 'Pin playlist' },
  { icon: 'Download', label: 'Download all' },
  { icon: 'Trash2', label: 'Delete playlist', danger: true },
];

export function PlaylistDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, isLoading, isError, refetch } = usePlaylist(id ?? '');
  const [menuOpen, setMenuOpen] = useState(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/playlist' as never));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this playlist." onRetry={() => void refetch()} />
      </View>
    );

  const { playlist, tracks } = data;
  const cover = playlist.coverImage ?? 'https://picsum.photos/seed/starmagic-sleep/800/1000';
  const totalMeta = `${playlist.trackCount} sessions · 2h 42m`;
  const glass = {
    width: 42, height: 42, borderRadius: 21,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center' as const, justifyContent: 'center' as const,
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {/* COVER HEADER */}
        <View style={{ height: 280 }}>
          <KenBurnsImage source={{ uri: cover }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(20,12,2,0.4)', 'rgba(20,12,2,0.1)', 'rgba(250,246,236,0.3)', PAGE]}
            locations={[0, 0.4, 0.88, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable onPress={goBack} style={glass}><Icon name="ChevronLeft" size={19} color="#fff" /></Pressable>
            <Pressable onPress={() => setMenuOpen((m) => !m)} style={glass}><Icon name="MoreHorizontal" size={19} color="#fff" /></Pressable>
          </View>
          <View style={{ position: 'absolute', left: 24, right: 24, bottom: 16 }}>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 32, color: '#fff', textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 12 }}>
              {playlist.title}
            </Text>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 5 }}>{totalMeta}</Text>
          </View>
        </View>

        {/* ACTION ROW */}
        <View style={{ paddingHorizontal: 22, paddingTop: 4 }}>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            <GoldButton
              label="Play all"
              icon="Play"
              height={54}
              onPress={() => router.push(tracks[0] ? `/player?id=${tracks[0].id}` : '/player')}
              style={{ flex: 1 }}
            />
            <Pressable style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="Shuffle" size={18} color={INK} />
            </Pressable>
            <Pressable style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="Download" size={18} color={INK} />
            </Pressable>
          </View>

          {/* TRACKS */}
          {tracks.length === 0 ? (
            <EmptyView message="No tracks in this playlist yet." />
          ) : (
            <View style={{ gap: 4 }}>
              {tracks.map((t: PlaylistTrack, i: number) => (
                <Pressable
                  key={t.id}
                  onPress={() => router.push(`/player?id=${t.id}`)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 14 }}
                >
                  <Text style={{ width: 22, fontFamily: 'SpaceGrotesk_Medium', fontSize: 14, color: MUTE, textAlign: 'center' }}>{i + 1}</Text>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text numberOfLines={1} style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{t.title}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 2 }}>{t.duration}</Text>
                  </View>
                  {t.downloaded ? <Icon name="ArrowDownToLine" size={15} color={GOLD} /> : null}
                  <Pressable hitSlop={8} style={{ padding: 4 }}>
                    <Icon name="MoreVertical" size={17} color="#c9bfa8" />
                  </Pressable>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* DROPDOWN MENU */}
      {menuOpen ? (
        <>
          <Pressable onPress={() => setMenuOpen(false)} style={StyleSheet.absoluteFill} />
          <Rise
            duration={140}
            dy={0}
            style={[
              { position: 'absolute', top: insets.top + 50, right: 22, width: 210, backgroundColor: CARD, borderRadius: 16, borderWidth: 1, borderColor: LINE, padding: 6 },
              shadow.lg,
            ]}
          >
            {MENU.map((m, i) => (
              <Pressable
                key={m.label}
                onPress={() => setMenuOpen(false)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 10, borderBottomWidth: i < MENU.length - 1 ? 1 : 0, borderBottomColor: LINE }}
              >
                <Icon name={m.icon} size={17} color={m.danger ? DANGER : INK} />
                <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: m.danger ? DANGER : INK }}>{m.label}</Text>
              </Pressable>
            ))}
          </Rise>
        </>
      ) : null}
    </View>
  );
}

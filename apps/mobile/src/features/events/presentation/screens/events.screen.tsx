import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, Modal, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, glow } from '@starmagic/ui';
import { Icon, GoldButton, KenBurnsImage, LoadingView, EmptyView, ErrorView } from '@/shared/ui';
import { useEvents } from '../hooks/use-events';
import type { Event } from '../../domain/entities/event';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

const TYPES = ['All', 'Sound bath', 'Wellness', 'Massage', 'Retreat'] as const;

export function EventsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useEvents();
  const [filterOpen, setFilterOpen] = useState(false);
  const [type, setType] = useState<string>('All');

  const list = useMemo(
    () => (data ?? []).filter((e) => (type === 'All' ? true : e.type === type)),
    [data, type],
  );

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load events." onRetry={() => void refetch()} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* TOP BAR */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8 }}>
          <Pressable onPress={goBack} style={iconBtn}><Icon name="ChevronLeft" size={19} color={INK} /></Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Events</Text>
          <Pressable onPress={() => setFilterOpen(true)} style={iconBtn}><Icon name="SlidersHorizontal" size={18} color={INK} /></Pressable>
        </View>

        {/* TITLE */}
        <View style={{ paddingHorizontal: 22, marginTop: 12, marginBottom: 16 }}>
          <Animated.Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: GOLD }}>NEAR YOU · MIAMI</Animated.Text>
          <Animated.Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 34, color: INK, marginTop: 6 }}>Gatherings</Animated.Text>
        </View>

        {/* ACTIVE FILTER PILL */}
        {type !== 'All' ? (
          <View style={{ paddingHorizontal: 22, marginBottom: 14 }}>
            <Pressable
              onPress={() => setType('All')}
              style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#fcf2dd', borderWidth: 1, borderColor: '#efd9a8' }}
            >
              <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: '#7a5410' }}>{type}</Text>
              <Icon name="X" size={13} color="#7a5410" />
            </Pressable>
          </View>
        ) : null}

        {/* EVENT CARDS */}
        {list.length === 0 ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyView message="No events match this filter yet." />
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, gap: 16 }}>
            {list.map((e: Event) => (
              <Pressable
                key={e.id}
                onPress={() => router.push('/event-detail?id=' + e.id)}
                style={{ borderRadius: 22, backgroundColor: CARD, boxShadow: glow.warmMd }}
              >
                {/* clip wrapper — keeps the shadow on the outer (un-clipped) node */}
                <View style={{ borderRadius: 22, overflow: 'hidden', backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                  <View style={{ height: 150 }}>
                    <KenBurnsImage source={{ uri: e.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <View style={{ position: 'absolute', top: 12, right: 12, paddingHorizontal: 13, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(8,20,30,0.6)' }}>
                      <Text style={{ fontFamily: fonts.serif, fontSize: 13, color: '#fff' }}>${e.price}</Text>
                    </View>
                  </View>
                  <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 }}>
                    <Text style={{ fontFamily: fonts.serif, fontSize: 19, color: INK }}>{e.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 6 }}>
                      <Icon name="MapPin" size={13} color={GOLD} />
                      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, flex: 1 }} numberOfLines={1}>{e.location}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 5 }}>
                      <Icon name="Calendar" size={13} color={GOLD} />
                      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE }}>{e.date} · {e.time}</Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* FILTER SHEET */}
      <Modal visible={filterOpen} transparent animationType="slide" onRequestClose={() => setFilterOpen(false)}>
        <Pressable onPress={() => setFilterOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(20,14,4,0.45)', justifyContent: 'flex-end' }}>
          <Pressable onPress={(e) => e.stopPropagation()} style={{ backgroundColor: PAGE, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 14, paddingBottom: insets.bottom + 24 }}>
            <View style={{ width: 40, height: 4, borderRadius: 999, backgroundColor: '#ddd3bd', alignSelf: 'center', marginBottom: 18 }} />
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 24, color: INK, marginBottom: 18 }}>Filter events</Text>

            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: '#544c3c', marginBottom: 10 }}>Event type</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 20 }}>
              {TYPES.map((c) => {
                const on = c === type;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setType(c)}
                    style={{ paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, borderWidth: 1.5, borderColor: on ? GOLD : LINE, backgroundColor: on ? '#fdeccb' : CARD }}
                  >
                    <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: on ? '#7a5410' : '#544c3c' }}>{c}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: '#544c3c', marginBottom: 10 }}>Date range</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 54, paddingHorizontal: 16, backgroundColor: CARD, borderRadius: 14, borderWidth: 1, borderColor: LINE, marginBottom: 22 }}>
              <Icon name="Calendar" size={18} color={GOLD} />
              <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 14, color: INK }}>Jul 20 – Aug 30, 2025</Text>
            </View>

            <GoldButton label="Apply filter" onPress={() => setFilterOpen(false)} height={56} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const iconBtn = {
  width: 42, height: 42, borderRadius: 21,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

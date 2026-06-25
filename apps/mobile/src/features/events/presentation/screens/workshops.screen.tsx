import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow, glow } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useWorkshops } from '../hooks/use-workshops';
import type { Workshop } from '../../domain/entities/workshop';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function WorkshopsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useWorkshops();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  // The share link is surfaced as a "Copy link" affordance with a transient confirmation.
  const copyLink = (w: Workshop) => {
    setCopiedId(w.id);
    setTimeout(() => setCopiedId((c) => (c === w.id ? null : c)), 1600);
  };

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load workshops." onRetry={() => void refetch()} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* TOP BAR */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8 }}>
          <Pressable onPress={goBack} style={iconBtn}><Icon name="ChevronLeft" size={19} color={INK} /></Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Live Workshops</Text>
          <View style={{ width: 42 }} />
        </View>

        {/* TITLE */}
        <Rise duration={500} style={{ paddingHorizontal: 22, marginTop: 8, marginBottom: 18 }}>
          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: GOLD }}>INFINITY MEMBERS</Text>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 34, color: INK, marginTop: 6 }}>Upcoming live</Text>
        </Rise>

        {/* WORKSHOP CARDS */}
        {data.length === 0 ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyView message="No upcoming live workshops yet." />
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, gap: 18 }}>
            {data.map((w: Workshop) => {
              const copied = copiedId === w.id;
              return (
                <Pressable
                  key={w.id}
                  onPress={() => router.push('/live-call')}
                  style={[{ borderRadius: 22, backgroundColor: CARD, boxShadow: glow.warmMd }]}
                >
                  {/* clip wrapper — keeps the shadow on the outer (un-clipped) node */}
                  <View style={{ borderRadius: 22, overflow: 'hidden', backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                    <View style={{ height: 168 }}>
                      <Image source={{ uri: w.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                      <LinearGradient colors={['rgba(26,18,6,0)', 'rgba(26,18,6,0.35)']} locations={[0.5, 1]} style={StyleSheet.absoluteFill} />
                      {/* badge: included vs subscription */}
                      {w.included ? (
                        <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 }}>
                          <Icon name="Sparkles" size={12} color="#241804" />
                          <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, color: '#241804' }}>Included</Text>
                        </LinearGradient>
                      ) : (
                        <View style={{ position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(26,18,6,0.55)' }}>
                          <Icon name="Lock" size={12} color="#fff" />
                          <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, color: '#fff' }}>Subscription</Text>
                        </View>
                      )}
                    </View>
                    <View style={{ paddingHorizontal: 17, paddingTop: 15, paddingBottom: 17 }}>
                      <Text style={{ fontFamily: fonts.serif, fontSize: 19, color: INK }}>{w.title}</Text>
                      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 3 }}>{w.subtitle}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#fcf2dd' }}>
                          <Icon name="Calendar" size={13} color={GOLD} />
                          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 11, color: GOLD }}>{w.date}</Text>
                        </View>
                        <Pressable
                          onPress={() => copyLink(w)}
                          hitSlop={8}
                          style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                        >
                          <Icon name={copied ? 'Check' : 'Link'} size={14} color={copied ? GOLD : MUTE} />
                          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: copied ? GOLD : MUTE }}>{copied ? 'Copied' : 'Copy link'}</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const iconBtn = {
  width: 42, height: 42, borderRadius: 21,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

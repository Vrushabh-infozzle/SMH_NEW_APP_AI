import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, glow } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useYoga } from '../hooks/use-yoga';
import type { WellnessItem } from '../../domain/entities/wellness-item';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function YogaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useYoga();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load yoga flows." onRetry={() => void refetch()} />
      </View>
    );

  const ic = {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
    alignItems: 'center' as const, justifyContent: 'center' as const,
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} style={ic}><Icon name="ChevronLeft" size={19} color={INK} /></Pressable>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Cosmic Yoga</Text>
          <Pressable style={ic}><Icon name="Search" size={18} color={INK} /></Pressable>
        </View>

        <View style={{ paddingHorizontal: 22, paddingTop: 14 }}>
          <Rise duration={500}>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 30, color: INK }}>Cosmic Yoga</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginTop: 4 }}>
              Sacred movement to align body, breath and energy.
            </Text>
          </Rise>

          {data.length === 0 ? (
            <View style={{ paddingTop: 48 }}>
              <EmptyView message="No yoga flows available yet." />
            </View>
          ) : (
            <View style={{ marginTop: 18, gap: 14 }}>
              {data.map((item: WellnessItem, i: number) => (
                <Rise key={item.id} duration={500} delay={120 + i * 90} style={{ borderRadius: 20, boxShadow: glow.warmSoft }}>
                <Pressable
                  onPress={() =>
                    router.push(
                      (item.videoUrl
                        ? `/watch?videoUrl=${encodeURIComponent(item.videoUrl)}&title=${encodeURIComponent(item.title)}&subtitle=${encodeURIComponent(item.kicker)}`
                        : '/session/' + item.id) as never,
                    )
                  }
                  style={{ flexDirection: 'row', gap: 14, padding: 12, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}
                >
                  <View style={{ width: 96, height: 96, borderRadius: 16, overflow: 'hidden' }}>
                    <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="Play" size={14} color={GOLD} fill={GOLD} />
                      </View>
                    </View>
                  </View>
                  <View style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 0.6, color: GOLD }}>{item.kicker.toUpperCase()}</Text>
                    <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK, marginTop: 4, marginBottom: 4 }}>{item.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <Icon name="Clock" size={13} color={MUTE} />
                      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>{item.duration}</Text>
                    </View>
                  </View>
                </Pressable>
                </Rise>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

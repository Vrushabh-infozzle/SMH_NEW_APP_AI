import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { fonts, shadow, glow } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useExercises } from '../hooks/use-exercises';
import type { WellnessItem } from '../../domain/entities/wellness-item';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const TABS = ['Beginner', 'Intermediate', 'Advanced'] as const;
type Tab = (typeof TABS)[number];

export function ExerciseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useExercises();
  const [tab, setTab] = useState<Tab>('Beginner');

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load workouts." onRetry={() => void refetch()} />
      </View>
    );

  const ic = {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
    alignItems: 'center' as const, justifyContent: 'center' as const,
  };

  // Tab filtering is UI-only; WellnessItem does not carry a level field yet — show all items.
  const filtered: WellnessItem[] = data;

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} style={[ic, shadow.sm]}><Icon name="ChevronLeft" size={19} color={INK} /></Pressable>
          <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 16, color: INK }}>Exercise</Text>
          <Pressable style={[ic, shadow.sm]}><Icon name="Search" size={18} color={INK} /></Pressable>
        </View>

        <View style={{ paddingHorizontal: 22, paddingTop: 14 }}>
          <Rise duration={500}>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginBottom: 16 }}>
              Movement as medicine — choose your level and let the body lead.
            </Text>
          </Rise>

          {/* TABS */}
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
            {TABS.map((t) => {
              const active = tab === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setTab(t)}
                  style={{
                    flex: 1, height: 40, borderRadius: 999,
                    borderWidth: 1, borderColor: active ? 'transparent' : LINE,
                    alignItems: 'center', justifyContent: 'center',
                    backgroundColor: active ? GOLD : CARD,
                  }}
                >
                  <Text style={{
                    fontFamily: fonts.sans, fontWeight: '600', fontSize: 12,
                    color: active ? '#241804' : MUTE,
                  }}>{t}</Text>
                </Pressable>
              );
            })}
          </View>

          {filtered.length === 0 ? (
            <View style={{ paddingTop: 48 }}>
              <EmptyView message="No workouts available yet." />
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              {filtered.map((item: WellnessItem, i: number) => (
                <Rise
                  key={item.id}
                  duration={500}
                  delay={120 + i * 90}
                  style={{ borderRadius: 22, boxShadow: glow.warmSoft }}
                >
                  <Pressable
                    onPress={() =>
                      router.push(
                        (item.videoUrl
                          ? `/watch?videoUrl=${encodeURIComponent(item.videoUrl)}&title=${encodeURIComponent(item.title)}&subtitle=${encodeURIComponent(item.kicker)}`
                          : '/session/' + item.id) as never,
                      )
                    }
                    style={{ borderRadius: 22, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, overflow: 'hidden' }}
                  >
                    <View style={{ height: 150 }}>
                      <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                      <LinearGradient colors={['rgba(20,12,2,0)', 'rgba(20,12,2,0.55)']} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
                      <View style={{ position: 'absolute', left: 14, top: 14, paddingHorizontal: 11, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.92)' }}>
                        <Text style={{ fontFamily: fonts.grotesk, fontWeight: '700', fontSize: 10, letterSpacing: 0.5, color: GOLD }}>{item.kicker.toUpperCase()}</Text>
                      </View>
                      <View style={{ position: 'absolute', right: 14, top: 14, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="Play" size={16} color={GOLD} fill={GOLD} />
                      </View>
                      <View style={{ position: 'absolute', left: 16, bottom: 12 }}>
                        <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 17, color: '#fff' }}>{item.title}</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>{item.duration}</Text>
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

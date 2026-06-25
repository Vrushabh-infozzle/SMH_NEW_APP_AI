import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow, radius } from '@starmagic/ui';
import { Icon, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useGuides } from '../hooks/use-guides';
import { useOnboardingStore } from '../stores/onboarding.store';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function GuideSelectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: guides, isLoading, isError, refetch } = useGuides();
  const selectedGuideId = useOnboardingStore((s) => s.selectedGuideId);
  const setGuide = useOnboardingStore((s) => s.setGuide);
  const [view, setView] = useState<'select' | 'intro'>('select');

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !guides || guides.length === 0)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load guides." onRetry={() => void refetch()} />
      </View>
    );

  // Default the selection to the first guide if none chosen yet.
  const activeId = selectedGuideId ?? guides[0].id;
  const active = guides.find((g) => g.id === activeId) ?? guides[0];

  const goOnboarding = () => router.push('/(onboarding)');

  if (view === 'intro') {
    return (
      <View style={{ flex: 1, backgroundColor: '#06192c' }}>
        <StatusBar style="light" />
        <LinearGradient colors={['#0d2f4d', '#06192c']} style={StyleSheet.absoluteFill} />
        <Starfield density={40} width={390} height={844} style={{ opacity: 0.5 }} />

        <View style={{ position: 'absolute', top: insets.top + 10, left: 22 }}>
          <Pressable
            onPress={() => setView('select')}
            style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="ChevronLeft" size={19} color="#fff" />
          </Pressable>
        </View>

        <Rise dy={0} duration={420} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <LinearGradient
            colors={gradients.gold.colors}
            locations={gradients.gold.locations}
            start={gradients.gold.start}
            end={gradients.gold.end}
            style={[{ width: 130, height: 130, borderRadius: 65, padding: 4, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}
          >
            <Image source={{ uri: active.avatar }} style={{ width: '100%', height: '100%', borderRadius: 61, borderWidth: 3, borderColor: '#0d2f4d' }} contentFit="cover" />
          </LinearGradient>

          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 2, color: '#f0d6a3', marginTop: 26 }}>YOUR GUIDE</Text>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 38, color: '#fff', marginTop: 6, marginBottom: 10 }}>{active.name}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 26, color: 'rgba(255,255,255,0.72)', textAlign: 'center', maxWidth: 300 }}>
            {active.name} can help you explore content, find sessions, answer questions and recommend practices based on your journey. {active.blurb}.
          </Text>
        </Rise>

        <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 18 }}>
          <Pressable onPress={goOnboarding} style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={{ height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: '#241804' }}>Get started</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />

      {/* header (no divider) */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 10 }}>
        <Pressable
          onPress={() => router.back()}
          style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Choose your guide</Text>
        <Pressable onPress={goOnboarding} hitSlop={10}>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: GOLD }}>Skip</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 14, paddingBottom: 130 }}>
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginBottom: 20 }}>
          Select the energy and style of guidance that feels right. You can change this later.
        </Text>

        <View style={{ gap: 13 }}>
          {guides.map((g) => {
            const on = activeId === g.id;
            return (
              <Pressable
                key={g.id}
                onPress={() => setGuide(g.id)}
                style={[
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 15,
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    borderRadius: 20,
                    backgroundColor: CARD,
                    borderWidth: 1.5,
                    borderColor: on ? GOLD : LINE,
                    boxShadow: on ? '0px 10px 24px rgba(184,134,47,0.16)' : '0px 6px 16px rgba(120,90,30,0.05)',
                  },
                ]}
              >
                <LinearGradient
                  colors={gradients.gold.colors}
                  locations={gradients.gold.locations}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={{ width: 56, height: 56, borderRadius: 28, padding: 2 }}
                >
                  <Image source={{ uri: g.avatar }} style={{ width: '100%', height: '100%', borderRadius: 26, borderWidth: 2, borderColor: '#fff' }} contentFit="cover" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 17, color: INK }}>{g.name}</Text>
                  <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE, marginTop: 2 }}>{g.role}</Text>
                </View>
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: on ? GOLD : '#d8cfba',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {on ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: GOLD }} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* footer CTA */}
      <LinearGradient
        colors={['rgba(250,246,236,0)', PAGE]}
        locations={[0, 0.3]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 16 }}
      >
        <Pressable onPress={() => setView('intro')} style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}>
          <LinearGradient
            colors={gradients.gold.colors}
            locations={gradients.gold.locations}
            start={gradients.gold.start}
            end={gradients.gold.end}
            style={[{ height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.gold }]}
          >
            <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: '#241804' }}>Select {active.name}</Text>
          </LinearGradient>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

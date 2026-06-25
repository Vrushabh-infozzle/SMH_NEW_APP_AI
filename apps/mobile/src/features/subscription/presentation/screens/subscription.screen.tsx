import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, StarMark, GoldButton, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { usePlans } from '../hooks/use-plans';
import type { Plan } from '../../domain/entities/plan';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function SubscriptionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = usePlans();
  // Default selection: the highlighted plan, else the last (Infinity), else 0.
  const [sel, setSel] = useState<number | null>(null);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data || data.length === 0)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load plans." onRetry={() => void refetch()} />
      </View>
    );

  const defaultIdx = (() => {
    const h = data.findIndex((p) => p.highlighted);
    return h >= 0 ? h : data.length - 1;
  })();
  const selected = sel ?? defaultIdx;
  const active: Plan = data[selected] ?? data[0];
  const isInfinity = active.name === 'Infinity';

  const onCta = () => {
    if (isInfinity) router.push('/payment' as never);
    else router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 170 }}
      >
        {/* HEADER — radial gold wash */}
        <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 22 }}>
          <LinearGradient
            colors={['#fff2d4', PAGE]}
            locations={[0, 0.64]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Starfield density={18} width={390} height={260} style={{ opacity: 0.18 }} />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
              style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="ChevronLeft" size={20} color={INK} />
            </Pressable>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 1.8, color: MUTE }}>SUBSCRIPTION</Text>
            <View style={{ width: 42 }} />
          </View>

          <Rise duration={500} style={{ alignItems: 'center', marginTop: 18 }}>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={[{ width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}
            >
              <StarMark size={34} color="#241804" />
            </LinearGradient>
            <Text style={{ fontFamily: fonts.serif, fontSize: 36, lineHeight: 38, color: INK, marginTop: 16, marginBottom: 8 }}>
              Choose your plan
            </Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: MUTE, textAlign: 'center', maxWidth: 280 }}>
              Unlock the full Infinity Library and align with premium guidance every day.
            </Text>
          </Rise>
        </View>

        {/* PLAN CARDS */}
        <View style={{ paddingHorizontal: 22, paddingTop: 24, gap: 14 }}>
          {data.map((p, i) => {
            const on = selected === i;
            return (
              <Pressable
                key={p.id}
                onPress={() => setSel(i)}
                style={[
                  {
                    position: 'relative',
                    borderRadius: 24,
                    padding: 22,
                    backgroundColor: CARD,
                    borderWidth: 2,
                    borderColor: on ? GOLD : LINE,
                  },
                  on ? { boxShadow: glow.goldSoft } : { boxShadow: glow.warmSoft },
                ]}
              >
                {p.highlighted ? (
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={{ position: 'absolute', top: 20, right: 20, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 }}
                  >
                    <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 10, letterSpacing: 0.6, color: '#241804' }}>Most loved</Text>
                  </LinearGradient>
                ) : null}

                <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: INK }}>{p.name} Membership</Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4, marginBottom: 16 }}>
                  <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 34, color: p.highlighted ? GOLD : INK }}>{p.priceLabel}</Text>
                  <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 13, color: MUTE }}>{p.period}</Text>
                </View>

                <View style={{ gap: 10 }}>
                  {p.features.map((f) => (
                    <View key={f.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      {f.included ? (
                        on ? (
                          <LinearGradient
                            colors={gradients.gold.colors}
                            locations={gradients.gold.locations}
                            start={gradients.gold.start}
                            end={gradients.gold.end}
                            style={{ width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Icon name="Check" size={12} color="#241804" strokeWidth={3} />
                          </LinearGradient>
                        ) : (
                          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#f0e8d6', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon name="Check" size={12} color={GOLD} strokeWidth={3} />
                          </View>
                        )
                      ) : (
                        <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#f3efe6', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="X" size={12} color="#c4baa3" strokeWidth={3} />
                        </View>
                      )}
                      <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 14, color: f.included ? '#4a4334' : MUTE }}>{f.label}</Text>
                    </View>
                  ))}
                </View>

                <Pressable
                  onPress={() => router.push({ pathname: '/plan-detail', params: { id: p.id } } as never)}
                  hitSlop={8}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 16 }}
                >
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: GOLD }}>See all benefits</Text>
                  <Icon name="ChevronRight" size={14} color={GOLD} />
                </Pressable>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* STICKY CTA — sits above the floating tab bar so it stays tappable */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 92 }}>
        <LinearGradient
          colors={['rgba(250,246,236,0)', PAGE]}
          locations={[0, 0.38]}
          style={StyleSheet.absoluteFill}
        />
        <GoldButton
          label={isInfinity ? `Start Infinity · ${active.priceLabel}${active.period.replace(/^\s*\/\s*/, '/')}` : 'Continue with Free'}
          icon="ArrowRight"
          onPress={onCta}
          height={58}
        />
        <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: MUTE, textAlign: 'center', marginTop: 10 }}>
          {isInfinity ? 'Cancel anytime · Secure payment' : 'Upgrade to Infinity anytime'}
        </Text>
      </View>
    </View>
  );
}

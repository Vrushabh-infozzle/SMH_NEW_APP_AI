import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow, shadow } from '@starmagic/ui';
import { Icon, StarMark, GoldButton, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { usePlans } from '../hooks/use-plans';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function PlanDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, isLoading, isError, refetch } = usePlans();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/plans'));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this plan." onRetry={() => void refetch()} />
      </View>
    );

  const plan = data.find((p) => p.id === id) ?? data[0];
  const isInfinity = plan.name === 'Infinity';

  const onCta = () => {
    if (isInfinity) router.push('/payment' as never);
    else router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
        {/* HEADER */}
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
              onPress={goBack}
              style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="ChevronLeft" size={20} color={INK} />
            </Pressable>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Plan detail</Text>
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
            <Text style={{ fontFamily: fonts.serif, fontSize: 36, lineHeight: 38, color: INK, marginTop: 16, marginBottom: 6 }}>
              {plan.name} Membership
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 30, color: isInfinity ? GOLD : INK }}>{plan.priceLabel}</Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE }}>{plan.period}</Text>
            </View>
          </Rise>
        </View>

        {/* WHAT'S INCLUDED */}
        <View style={{ paddingHorizontal: 22, paddingTop: 26 }}>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK, marginBottom: 16 }}>What's included</Text>
          <View style={[{ borderRadius: 24, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, padding: 20, gap: 16 }, shadow.sm]}>
            {plan.features.map((f) => (
              <View key={f.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                {f.included ? (
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Icon name="Check" size={14} color="#241804" strokeWidth={3} />
                  </LinearGradient>
                ) : (
                  <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#f3efe6', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="X" size={14} color="#c4baa3" strokeWidth={3} />
                  </View>
                )}
                <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_Medium', fontSize: 14, color: f.included ? INK : MUTE }}>{f.label}</Text>
              </View>
            ))}
          </View>

          <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 12 * 1.6, color: MUTE, textAlign: 'center', marginTop: 18 }}>
            Auto-renewable · cancel anytime. By continuing you agree to the Privacy Policy and Terms.
          </Text>
        </View>
      </ScrollView>

      {/* STICKY CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.38]} style={StyleSheet.absoluteFill} />
        <GoldButton
          label={isInfinity ? `Start Infinity · ${plan.priceLabel}${plan.period.replace(/^\s*\/\s*/, '/')}` : 'Continue with Free'}
          icon="ArrowRight"
          onPress={onCta}
          height={56}
        />
      </View>
    </View>
  );
}

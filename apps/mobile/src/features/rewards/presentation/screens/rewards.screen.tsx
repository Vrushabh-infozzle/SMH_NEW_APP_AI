import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, GoldButton, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useWallet } from '../hooks/use-wallet';
import { useCoinHistory } from '../hooks/use-coin-history';
import { useEarnRules } from '../hooks/use-earn-rules';
import { useDayComplete } from '../hooks/use-day-complete';
import { WalletCard, EarnGrid, HistoryList, CoinSectionTitle } from '../components/coin-components';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270';

const fmt = (n: number) => n.toLocaleString('en-US');

export function RewardsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const wallet = useWallet();
  const history = useCoinHistory();
  const rules = useEarnRules();
  const day = useDayComplete();

  const [celebrate, setCelebrate] = useState(true);

  const loading = wallet.isLoading || history.isLoading || rules.isLoading || day.isLoading;
  const errored = wallet.isError || history.isError || rules.isError || day.isError;

  if (loading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (errored || !wallet.data || !history.data || !rules.data || !day.data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView
          message="Couldn't load your rewards."
          onRetry={() => {
            void wallet.refetch(); void history.refetch(); void rules.refetch(); void day.refetch();
          }}
        />
      </View>
    );

  const dc = day.data;

  // ---- DAY-COMPLETE CELEBRATION ----------------------------------------
  if (celebrate) {
    return (
      <View style={{ flex: 1 }}>
        <StatusBar style="light" />
        <LinearGradient
          colors={['#0d3151', '#06192c', '#03101f']}
          locations={[0, 0.6, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Starfield density={60} width={390} height={844} style={{ opacity: 0.85 }} />

        <Pressable
          onPress={() => setCelebrate(false)}
          style={{
            position: 'absolute', top: insets.top + 8, right: 24, width: 42, height: 42, borderRadius: 21,
            borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.1)',
            alignItems: 'center', justifyContent: 'center', zIndex: 2,
          }}
        >
          <Icon name="X" size={19} color="#fff" />
        </Pressable>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 }}>
          <Rise duration={600} style={{ alignItems: 'center' }}>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={[{ width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}
            >
              <Icon name="Check" size={52} color="#241804" strokeWidth={3} />
            </LinearGradient>

            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.4, color: '#f0d6a3', marginTop: 26 }}>{dc.eyebrow}</Text>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 38, color: '#fff', marginTop: 10 }}>{dc.title}</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginTop: 12, maxWidth: 280 }}>
              {dc.message}
            </Text>

            <View
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 26, paddingHorizontal: 24, paddingVertical: 14,
                borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
              }}
            >
              <LinearGradient
                colors={gradients.gold.colors}
                locations={gradients.gold.locations}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name="Sparkles" size={18} color="#241804" />
              </LinearGradient>
              <View>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>MAGIC COINS</Text>
                <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: '#fff' }}>+{fmt(dc.coinsEarned)}</Text>
              </View>
            </View>
          </Rise>
        </View>

        <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24 }}>
          <GoldButton label="View my rewards" onPress={() => setCelebrate(false)} height={56} />
        </View>
      </View>
    );
  }

  // ---- WALLET + HOW TO EARN + HISTORY ----------------------------------
  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <View
        style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: 22, paddingTop: insets.top + 8, paddingBottom: 8,
        }}
      >
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Magic Coins</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 14, paddingBottom: insets.bottom + 40 }}
      >
        <WalletCard wallet={wallet.data} tone="navy" icon="Sparkles" actionLabel="Redeem coins" onAction={() => router.push('/magic-coins')} />

        <CoinSectionTitle>How to earn</CoinSectionTitle>
        <EarnGrid rules={rules.data} />

        <CoinSectionTitle>Rewards history</CoinSectionTitle>
        {history.data.length > 0 ? (
          <HistoryList items={history.data} variant="detailed" />
        ) : (
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE, paddingVertical: 12 }}>No rewards yet — complete a practice to start earning.</Text>
        )}
      </ScrollView>
    </View>
  );
}

import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useWallet } from '../hooks/use-wallet';
import { useCoinHistory } from '../hooks/use-coin-history';
import { useEarnRules } from '../hooks/use-earn-rules';
import { WalletCard, EarnList, HistoryList, CoinSectionTitle } from '../components/coin-components';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', GOLD = '#b8862f';

export function MagicCoinsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const wallet = useWallet();
  const history = useCoinHistory();
  const rules = useEarnRules();

  const loading = wallet.isLoading || history.isLoading || rules.isLoading;
  const errored = wallet.isError || history.isError || rules.isError;

  if (loading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (errored || !wallet.data || !history.data || !rules.data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView
          message="Couldn't load Magic Coins."
          onRetry={() => {
            void wallet.refetch(); void history.refetch(); void rules.refetch();
          }}
        />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <View
        style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: 22, paddingTop: insets.top + 8, paddingBottom: 6,
        }}
      >
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Magic Coins</Text>
        <Pressable
          onPress={() => router.push('/leaderboard')}
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="Star" size={17} color={GOLD} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 14, paddingBottom: insets.bottom + 40 }}
      >
        <Rise duration={500}>
          <WalletCard wallet={wallet.data} tone="bronze" icon="Coins" centered showWeekly style={{ boxShadow: '0px 18px 40px rgba(58,44,18,0.32)' }} />

          {/* Magic vs Star explainer */}
          <View style={{ marginTop: 16, paddingVertical: 15, paddingHorizontal: 17, borderRadius: 18, backgroundColor: '#fcf2dd', flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <Icon name="Info" size={18} color={GOLD} style={{ marginTop: 1 }} />
            <Text style={{ flex: 1, fontFamily: fonts.sans, fontSize: 13, lineHeight: 21, color: '#6b5a2e' }}>
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', color: INK }}>Magic Coins</Text> are earned from your daily practice — rituals, meditation, reading and gratitude.{' '}
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', color: INK }}>Star Coins</Text> are premium rewards from referrals and events.
            </Text>
          </View>

          <CoinSectionTitle>Earn history</CoinSectionTitle>
          <HistoryList items={history.data} variant="compact" />

          <CoinSectionTitle>How to earn</CoinSectionTitle>
          <EarnList rules={rules.data} />
        </Rise>
      </ScrollView>
    </View>
  );
}

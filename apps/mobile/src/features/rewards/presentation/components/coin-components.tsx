import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts, gradients, glow, shadow } from '@starmagic/ui';
import { Icon, Starfield } from '@/shared/ui';
import type { CoinWallet } from '../../domain/entities/coin-wallet';
import type { CoinTransaction } from '../../domain/entities/coin-transaction';
import type { EarnRule } from '../../domain/entities/earn-rule';

const CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

const fmt = (n: number) => n.toLocaleString('en-US');
const signed = (t: CoinTransaction) => `${t.kind === 'spend' ? '-' : '+'}${fmt(t.amount)}`;

/** Italic-serif section heading used between coin sections. */
export function CoinSectionTitle({ children }: { children: string }) {
  return (
    <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK, marginTop: 26, marginBottom: 14 }}>
      {children}
    </Text>
  );
}

/**
 * Navy wallet hero — balance + currency, optional weekly delta, optional action.
 * `tone` switches between the teal-navy (rewards) and warm-bronze (magic coins) treatments.
 */
export function WalletCard({
  wallet,
  tone = 'navy',
  icon = 'Sparkles',
  centered = false,
  showWeekly = false,
  actionLabel,
  onAction,
  style,
}: {
  wallet: CoinWallet;
  tone?: 'navy' | 'bronze';
  icon?: string;
  centered?: boolean;
  showWeekly?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const bg: [string, string] = tone === 'bronze' ? ['#1a1206', '#3a2c12'] : ['#0d2f4d', '#06192c'];

  return (
    <View style={[{ borderRadius: 26, boxShadow: '0px 18px 40px rgba(6,25,44,0.32)' }, style]}>
      <View style={{ borderRadius: 26, overflow: 'hidden', padding: 26 }}>
      <LinearGradient colors={bg} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={StyleSheet.absoluteFill} />
      <Starfield density={18} width={342} height={centered ? 240 : 180} style={{ opacity: tone === 'bronze' ? 0.4 : 0.5 }} />

      <View style={centered ? { alignItems: 'center' } : { flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={{ borderRadius: 999, boxShadow: glow.goldSoft }}>
          <LinearGradient
            colors={gradients.gold.colors}
            locations={gradients.gold.locations}
            start={gradients.gold.start}
            end={gradients.gold.end}
            style={{ width: centered ? 56 : 64, height: centered ? 56 : 64, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={icon} size={centered ? 26 : 28} color="#241804" />
          </LinearGradient>
        </View>

        {centered ? (
          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 52, lineHeight: 52, color: '#fff' }}>{fmt(wallet.balance)}</Text>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, letterSpacing: 1.4, color: '#f0d6a3', marginTop: 6 }}>
              {wallet.currency === 'MGC' ? 'MAGIC COINS BALANCE' : 'STAR COINS BALANCE'}
            </Text>
            {showWeekly ? (
              <View
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14,
                  paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(217,168,67,0.3)',
                }}
              >
                <Icon name="TrendingUp" size={13} color="#f0d6a3" />
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: '#fff' }}>
                  +{fmt(wallet.weeklyEarned)} this week
                </Text>
              </View>
            ) : null}
          </View>
        ) : (
          <View>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2, color: '#f0d6a3' }}>YOUR BALANCE</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={{ fontFamily: fonts.serif, fontSize: 40, lineHeight: 42, color: '#fff' }}>{fmt(wallet.balance)}</Text>
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 16, color: 'rgba(255,255,255,0.55)', marginLeft: 6 }}>{wallet.currency}</Text>
            </View>
          </View>
        )}
      </View>

      {actionLabel ? (
        <Pressable
          onPress={onAction}
          style={{
            marginTop: 20, height: 48, borderRadius: 14, borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(255,255,255,0.08)',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: '#fff' }}>{actionLabel}</Text>
        </Pressable>
      ) : null}
      </View>
    </View>
  );
}

/** Two-column "How to earn" grid of earn rules. */
export function EarnGrid({ rules }: { rules: EarnRule[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {rules.map((r) => (
        <View
          key={r.title}
          style={[
            { width: '47.8%', padding: 16, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE },
            shadow.xs,
          ]}
        >
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#fcf2dd', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={r.icon} size={19} color={GOLD} />
          </View>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK, marginTop: 11 }}>{r.title}</Text>
          <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: GOLD, marginTop: 3 }}>
            +{fmt(r.coins)} <Text style={{ fontFamily: fonts.grotesk, fontSize: 10, color: MUTE }}>MGC</Text>
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Single-column "How to earn" list with pill amounts. */
export function EarnList({ rules }: { rules: EarnRule[] }) {
  return (
    <View style={{ gap: 11 }}>
      {rules.map((r) => (
        <View
          key={r.title}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 14, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}
        >
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#fbf3e3', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={r.icon} size={17} color={GOLD} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{r.title}</Text>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 2 }}>{r.detail}</Text>
          </View>
          <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 13, color: GOLD, backgroundColor: '#fbf3e3', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' }}>
            +{fmt(r.coins)}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Coin ledger list. `variant="detailed"` shows the two-line title + detail + when treatment. */
export function HistoryList({ items, variant = 'compact' }: { items: CoinTransaction[]; variant?: 'compact' | 'detailed' }) {
  return (
    <View style={{ gap: variant === 'detailed' ? 10 : 11 }}>
      {items.map((t) => (
        <View
          key={t.id}
          style={[
            { flexDirection: 'row', alignItems: 'center', gap: 13, padding: variant === 'detailed' ? 15 : 14, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE },
            shadow.xs,
          ]}
        >
          <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={t.icon} size={17} color={GOLD} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK }} numberOfLines={1}>{t.title}</Text>
            {variant === 'detailed' ? (
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: MUTE, marginTop: 2 }} numberOfLines={1}>{t.detail}</Text>
            ) : null}
            <Text style={{ fontFamily: fonts.grotesk, fontSize: variant === 'detailed' ? 10 : 11, color: variant === 'detailed' ? '#bdb39c' : MUTE, marginTop: variant === 'detailed' ? 3 : 2 }}>
              {t.when}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: t.kind === 'spend' ? '#c0492f' : GOLD }}>{signed(t)}</Text>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 9, color: MUTE }}>MGC</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

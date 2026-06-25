import { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow, shadow } from '@starmagic/ui';
import { Icon, StarMark, GoldButton, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useManagedSubscription } from '../hooks/use-managed-subscription';
import { useAddCard } from '../hooks/use-add-card';
import type { CardBrand } from '../../domain/entities/payment-method';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const FIELD_LABEL = '#544c3c';

type Stage = 'manage' | 'method' | 'card' | 'done';
type MethodKey = 'card' | 'apple' | 'paypal';

const METHODS: { key: MethodKey; icon: string; title: string; detail: string }[] = [
  { key: 'card', icon: 'CreditCard', title: 'Debit / Credit Card', detail: 'Visa, Mastercard, Amex' },
  { key: 'apple', icon: 'Apple', title: 'Apple Pay', detail: 'Pay with Face ID' },
  { key: 'paypal', icon: 'Wallet', title: 'PayPal', detail: 'you@cosmos.com' },
];

const brandLabel = (b: CardBrand) =>
  b === 'visa' ? 'Visa' : b === 'mastercard' ? 'Mastercard' : b === 'amex' ? 'Amex' : 'Discover';

const last4 = (number: string) => number.replace(/\D/g, '').slice(-4) || '4242';

export function PaymentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { start } = useLocalSearchParams<{ start?: 'manage' | 'add' }>();

  const { data: sub, isLoading, isError, refetch } = useManagedSubscription();
  const addCard = useAddCard();

  const [view, setView] = useState<Stage>(start === 'add' ? 'method' : 'manage');
  const [method, setMethod] = useState<MethodKey>('card');

  // add-card form
  const [cardholder, setCardholder] = useState('Jaydon Bator');
  const [number, setNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('09 / 28');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState<string | null>(null);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  const onPay = async () => {
    setError(null);
    const r = await addCard.mutateAsync({
      cardholder: cardholder.trim(),
      number: number.replace(/\s/g, ''),
      expiry: expiry.replace(/\s/g, ''),
      cvv: cvv.trim(),
    });
    if (!r.ok) {
      setError("Couldn't add your card. Please try again.");
      return;
    }
    setView('done');
  };

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !sub)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load your subscription." onRetry={() => void refetch()} />
      </View>
    );

  const priceMain = sub.priceLabel.split('/')[0]?.trim() ?? sub.priceLabel;
  const pricePeriod = sub.priceLabel.includes('/') ? `/ ${sub.priceLabel.split('/').slice(1).join('/').trim()}` : '';

  // ---- SUCCESS ----------------------------------------------------------
  if (view === 'done') {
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
        <Starfield density={50} width={390} height={844} style={{ opacity: 0.8 }} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 }}>
          <Rise duration={600} style={{ alignItems: 'center' }}>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={[{ width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}
            >
              <Icon name="Check" size={46} color="#241804" strokeWidth={3} />
            </LinearGradient>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 36, color: '#fff', marginTop: 26, marginBottom: 8 }}>
              You're Infinity
            </Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: 'rgba(255,255,255,0.75)', textAlign: 'center', maxWidth: 280 }}>
              Welcome to the full Star Magic library, live workshops and your personal guide.
            </Text>
          </Rise>
        </View>
        <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24 }}>
          <GoldButton label="Enter Star Magic" onPress={() => router.replace('/(tabs)')} height={56} />
        </View>
      </View>
    );
  }

  // ---- ADD CARD ---------------------------------------------------------
  if (view === 'card') {
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <StatusBar style="dark" />
        <Header title="Add card" onBack={() => setView('method')} insetTop={insets.top} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: insets.bottom + 40 }}
        >
          <Rise duration={500}>
            {/* Card preview — split: outer shadow wrapper (solid bg) / inner clip */}
            <View style={[{ borderRadius: 24, backgroundColor: '#06192c' }, shadow.navy]}>
            <View style={{ height: 200, borderRadius: 24, overflow: 'hidden', padding: 22 }}>
              <LinearGradient
                colors={['#0d2f4d', '#06192c']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Starfield density={14} width={342} height={200} style={{ opacity: 0.4 }} />
              <View style={{ flex: 1, justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <StarMark size={30} color="#e8bc76" />
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 13, letterSpacing: 1.3, color: '#f0d6a3' }}>INFINITY</Text>
                </View>
                <View>
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 20, letterSpacing: 3.6, color: '#fff' }}>
                    •••• •••• •••• {last4(number)}
                  </Text>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
                    <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
                      {cardholder.toUpperCase() || 'CARDHOLDER'}
                    </Text>
                    <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
                      {expiry || 'MM/YY'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            </View>

            <Field label="Cardholder name" icon="User" value={cardholder} onChangeText={setCardholder} autoCapitalize="words" />
            <Field
              label="Card number"
              icon="CreditCard"
              value={number}
              onChangeText={setNumber}
              keyboardType="number-pad"
            />
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <View style={{ flex: 1 }}>
                <Field label="Expiry" value={expiry} onChangeText={setExpiry} keyboardType="number-pad" />
              </View>
              <View style={{ flex: 1 }}>
                <Field label="CVV" value={cvv} onChangeText={setCvv} keyboardType="number-pad" secure placeholder="•••" />
              </View>
            </View>

            {error ? (
              <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: '#c0492f', marginTop: 6, marginBottom: 4 }}>{error}</Text>
            ) : null}

            <GoldButton
              label={addCard.isPending ? 'Processing…' : `Pay ${sub.priceLabel}`}
              onPress={() => { if (!addCard.isPending) void onPay(); }}
              height={58}
              style={{ marginTop: 22 }}
            />
          </Rise>
        </ScrollView>
      </View>
    );
  }

  // ---- PAYMENT METHOD ---------------------------------------------------
  if (view === 'method') {
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <StatusBar style="dark" />
        <Header title="Payment method" onBack={() => (start === 'add' ? goBack() : setView('manage'))} insetTop={insets.top} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: insets.bottom + 40 }}
        >
          <Rise duration={500}>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: MUTE, marginBottom: 18 }}>
              Choose how you'd like to pay for {sub.plan}.
            </Text>
            {METHODS.map((m) => {
              const on = method === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => setMethod(m.key)}
                  style={[
                    {
                      flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginBottom: 12,
                      borderRadius: 18, borderWidth: 1.5, borderColor: on ? GOLD : LINE, backgroundColor: CARD,
                    },
                    on ? { boxShadow: glow.goldSoft } : null,
                  ]}
                >
                  {on ? (
                    <LinearGradient
                      colors={gradients.gold.colors}
                      locations={gradients.gold.locations}
                      start={gradients.gold.start}
                      end={gradients.gold.end}
                      style={{ width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Icon name={m.icon} size={21} color="#241804" />
                    </LinearGradient>
                  ) : (
                    <View style={{ width: 46, height: 46, borderRadius: 13, backgroundColor: '#f5eedd', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={m.icon} size={21} color={GOLD} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: INK }}>{m.title}</Text>
                    <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: MUTE, marginTop: 2 }}>{m.detail}</Text>
                  </View>
                  <View
                    style={{
                      width: 22, height: 22, borderRadius: 11, borderWidth: 2,
                      borderColor: on ? GOLD : '#d8cfba', backgroundColor: on ? GOLD : 'transparent',
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {on ? <Icon name="Check" size={12} color="#fff" strokeWidth={3.5} /> : null}
                  </View>
                </Pressable>
              );
            })}
            <GoldButton label="Continue" onPress={() => setView('card')} height={58} style={{ marginTop: 22 }} />
          </Rise>
        </ScrollView>
      </View>
    );
  }

  // ---- MANAGE SUBSCRIPTION ----------------------------------------------
  const statusLabel = sub.status === 'active' ? 'ACTIVE' : sub.status === 'past_due' ? 'PAST DUE' : 'CANCELLED';
  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <Header title="Manage subscription" onBack={goBack} insetTop={insets.top} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: insets.bottom + 40 }}
      >
        <Rise duration={500}>
          {/* Current plan — gradient card (split: outer shadow / inner clip) */}
          <View style={[{ borderRadius: 24, backgroundColor: '#06192c' }, shadow.navy]}>
          <View style={{ borderRadius: 24, overflow: 'hidden', padding: 24 }}>
            <LinearGradient
              colors={['#0d2f4d', '#06192c']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Starfield density={16} width={342} height={300} style={{ opacity: 0.5 }} />
            <View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 2, color: '#f0d6a3' }}>CURRENT PLAN</Text>
                  <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 28, color: '#fff', marginTop: 4 }}>{sub.plan}</Text>
                </View>
                <LinearGradient
                  colors={gradients.gold.colors}
                  locations={gradients.gold.locations}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 }}
                >
                  <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 0.6, color: '#241804' }}>{statusLabel}</Text>
                </LinearGradient>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 16 }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 36, color: '#fff' }}>{priceMain}</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 7 }}>{pricePeriod}</Text>
              </View>
              <View style={{ marginTop: 16, gap: 9 }}>
                {sub.perks.map((p) => (
                  <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                    <Icon name="Check" size={15} color="#f0d6a3" />
                    <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>{p}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          </View>

          {/* Details */}
          <View style={{ marginTop: 18, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, paddingHorizontal: 18 }}>
            {sub.details.map((d, i) => (
              <View
                key={d.label}
                style={{
                  flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 13,
                  borderBottomWidth: i < sub.details.length - 1 ? 1 : 0, borderBottomColor: LINE,
                }}
              >
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE }}>{d.label}</Text>
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK }}>{d.value}</Text>
              </View>
            ))}
          </View>

          <GoldButton label="Upgrade payment method" onPress={() => setView('method')} height={58} style={{ marginTop: 22 }} />
          <Pressable
            onPress={goBack}
            style={{ marginTop: 12, height: 54, borderRadius: 999, borderWidth: 1, borderColor: '#f0ddd6', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 14, color: '#c0492f' }}>Cancel subscription</Text>
          </Pressable>
        </Rise>
      </ScrollView>
    </View>
  );
}

function Header({ title, onBack, insetTop }: { title: string; onBack: () => void; insetTop: number }) {
  return (
    <View
      style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 22, paddingTop: insetTop + 8, paddingBottom: 8,
      }}
    >
      <Pressable
        onPress={onBack}
        style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="ChevronLeft" size={19} color={INK} />
      </Pressable>
      <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>{title}</Text>
      <View style={{ width: 42 }} />
    </View>
  );
}

function Field({
  label,
  icon,
  value,
  onChangeText,
  keyboardType,
  autoCapitalize = 'none',
  secure,
  placeholder,
}: {
  label: string;
  icon?: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: 'default' | 'number-pad';
  autoCapitalize?: 'none' | 'words';
  secure?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: FIELD_LABEL, marginBottom: 7 }}>{label}</Text>
      <View
        style={{
          flexDirection: 'row', alignItems: 'center', gap: 10, height: 56, paddingHorizontal: 16,
          backgroundColor: CARD, borderRadius: 16, borderWidth: 1, borderColor: LINE,
        }}
      >
        {icon ? <Icon name={icon} size={18} color={GOLD} /> : null}
        <TextInput
          style={{ flex: 1, fontFamily: 'HankenGrotesk_Medium', fontSize: 15, color: INK }}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          secureTextEntry={secure}
          placeholder={placeholder}
          placeholderTextColor="#b6ad99"
        />
      </View>
    </View>
  );
}

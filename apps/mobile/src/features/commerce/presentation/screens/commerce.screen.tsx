import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, GoldButton, Starfield, LoadingView, ErrorView, EmptyView, Rise } from '@/shared/ui';
import { useCart } from '../hooks/use-cart';
import { usePlaceOrder } from '../hooks/use-place-order';
import {
  useCartStore,
  selectCartSubtotal,
} from '../stores/cart.store';
import type { CartItem } from '../../domain/entities/cart-item';
import type { Order } from '../../domain/entities/order';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const SERVICE_FEE = 4.5;
const VAT_RATE = 0.2;

const gbp = (n: number) => `£${n.toFixed(2)}`;
const gbp0 = (n: number) => (Number.isInteger(n) ? `£${n}` : gbp(n));

type View_ = 'cart' | 'checkout' | 'done';
type PayMethod = 'card' | 'apple';

/** Top bar — circular back button, centered title. */
function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + 6,
        paddingHorizontal: 22,
        paddingBottom: 6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Pressable
        onPress={onBack}
        style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="ChevronLeft" size={19} color={INK} />
      </Pressable>
      <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>
        {title}
      </Text>
      <View style={{ width: 42 }} />
    </View>
  );
}

/** Key/value summary row. Bold variant is the gold serif total. */
function SummaryRow({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9 }}>
      <Text style={{ fontFamily: bold ? 'HankenGrotesk_Bold' : 'HankenGrotesk_Medium', fontSize: bold ? 16 : 14, color: bold ? INK : MUTE }}>
        {k}
      </Text>
      <Text style={{ fontFamily: bold ? fonts.serif : 'HankenGrotesk_SemiBold', fontSize: bold ? 18 : 14, color: bold ? GOLD : INK }}>
        {v}
      </Text>
    </View>
  );
}

export function CommerceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ start?: string | string[] }>();
  const startParam = Array.isArray(params.start) ? params.start[0] : params.start;
  const initialView: View_ = startParam === 'checkout' ? 'checkout' : 'cart';

  const { data, isLoading, isError, refetch } = useCart();

  const items = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore(selectCartSubtotal);

  const [view, setView] = useState<View_>(initialView);
  const [pay, setPay] = useState<PayMethod>('card');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const { mutate: place, isPending } = usePlaceOrder();

  // Hydrate the store from the server cart once it arrives (only if store is empty,
  // so live qty/trash edits survive refetches).
  useEffect(() => {
    if (data && items.length === 0) setItems(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const fee = SERVICE_FEE;
  const total = subtotal + fee;

  const onPlaceOrder = () => {
    place(items, {
      onSuccess: (r) => {
        if (r.ok) {
          setPlacedOrder(r.value);
          clear();
          setView('done');
        }
      },
    });
  };

  // ---- Loading / error (cart fetch) — only gate the cart entry view ----
  if (view === 'cart' && isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <StatusBar style="dark" />
        <TopBar title="Cart" onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} />
        <LoadingView />
      </View>
    );
  }
  if (view === 'cart' && isError) {
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <StatusBar style="dark" />
        <TopBar title="Cart" onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} />
        <ErrorView message="Couldn't load your cart." onRetry={() => void refetch()} />
      </View>
    );
  }

  // ===================== CONFIRMATION (done) =====================
  if (view === 'done') {
    const order = placedOrder;
    const orderTotal = order?.total ?? total;
    const lead = order?.items[0];
    const when = order
      ? new Date(order.date).toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';
    return (
      <View style={{ flex: 1, backgroundColor: '#06192c' }}>
        <StatusBar style="light" />
        <LinearGradient
          colors={['#0d2f4d', '#06192c']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Starfield density={44} width={390} height={844} style={{ opacity: 0.5 }} />

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Rise
            duration={500}
            dy={0}
            style={[
              { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' },
              { boxShadow: glow.goldSoft },
            ]}
          >
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={{ width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="Check" size={52} color="#241804" strokeWidth={2.5} />
            </LinearGradient>
          </Rise>

          <Animated.Text
            style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 36, color: '#fff', marginTop: 28, marginBottom: 12, textAlign: 'center' }}
          >
            Booking confirmed
          </Animated.Text>
          <Animated.Text
            style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: 'rgba(255,255,255,0.7)', textAlign: 'center', maxWidth: 290 }}
          >
            Your place is reserved. We've sent the details to your email and your app.
          </Animated.Text>

          {lead ? (
            <Rise
              duration={500}
              delay={280}
              dy={-24}
              style={{ marginTop: 24, paddingVertical: 16, paddingHorizontal: 22, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', width: '100%', maxWidth: 320 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
                <Image source={{ uri: lead.image }} style={{ width: 46, height: 46, borderRadius: 12 }} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: '#fff' }}>{lead.title}</Text>
                  {when ? (
                    <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>{when}</Text>
                  ) : null}
                </View>
                <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: '#f0d6a3' }}>{gbp(orderTotal)}</Text>
              </View>
            </Rise>
          ) : null}
        </View>

        <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 18, gap: 11 }}>
          <GoldButton label="Go to home" onPress={() => router.replace('/(tabs)')} height={56} />
          <Pressable
            onPress={() => router.replace('/orders')}
            style={{ height: 52, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Icon name="CalendarPlus" size={17} color="#fff" />
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: '#fff' }}>View my orders</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ===================== CHECKOUT =====================
  if (view === 'checkout') {
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <StatusBar style="dark" />
        <TopBar title="Checkout" onBack={() => setView('cart')} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 170 }}>
          {/* ORDER SUMMARY */}
          <View style={{ padding: 20, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, marginBottom: 18 }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 0.6, color: MUTE, marginBottom: 6 }}>ORDER SUMMARY</Text>
            <SummaryRow k="Subtotal" v={gbp(subtotal)} />
            <SummaryRow k="Service fee" v={gbp(fee)} />
            <SummaryRow k="Star Coins redemption" v="−£0.00" />
            <View style={{ borderTopWidth: 1, borderTopColor: LINE, marginTop: 6, paddingTop: 4 }}>
              <SummaryRow k="Total" v={gbp(total)} bold />
            </View>
          </View>

          {/* PAYMENT METHOD */}
          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 0.6, color: MUTE, marginBottom: 11 }}>PAYMENT METHOD</Text>
          <View style={{ gap: 10 }}>
            {(
              [
                { key: 'card' as PayMethod, icon: 'CreditCard', name: 'Debit / Credit Card', meta: '•••• 4582' },
                { key: 'apple' as PayMethod, icon: 'Apple', name: 'Apple Pay', meta: 'Touch to use' },
              ]
            ).map((m) => {
              const on = pay === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => setPay(m.key)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 15, borderRadius: 16, backgroundColor: CARD, borderWidth: 1.5, borderColor: on ? GOLD : LINE }}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 11, backgroundColor: '#fcf2dd', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={m.icon} size={19} color={GOLD} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{m.name}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 2 }}>{m.meta}</Text>
                  </View>
                  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? GOLD : '#d8cfba', alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: GOLD }} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* STICKY: Place order */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18 }}>
          <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.3]} style={StyleSheet.absoluteFill} />
          <GoldButton label={isPending ? 'Placing order…' : `Place order · ${gbp(total)}`} onPress={isPending ? undefined : onPlaceOrder} height={56} />
        </View>
      </View>
    );
  }

  // ===================== CART =====================
  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <TopBar title="Cart" onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} />

      {items.length === 0 ? (
        <View style={{ flex: 1 }}>
          <EmptyView message="Your cart is empty." />
        </View>
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 170 }}>
            <View style={{ gap: 14 }}>
              {items.map((it, i) => (
                <CartLine
                  key={it.id}
                  item={it}
                  index={i}
                  onDec={() => setQty(it.id, it.qty - 1)}
                  onInc={() => setQty(it.id, it.qty + 1)}
                  onRemove={() => remove(it.id)}
                />
              ))}
            </View>

            {/* TOTALS */}
            <View style={{ marginTop: 18, padding: 20, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
              <SummaryRow k="Subtotal" v={gbp(subtotal)} />
              <SummaryRow k="VAT included" v={gbp(subtotal * VAT_RATE)} />
              <View style={{ borderTopWidth: 1, borderTopColor: LINE, marginTop: 6, paddingTop: 4 }}>
                <SummaryRow k="Total" v={gbp(subtotal)} bold />
              </View>
            </View>
          </ScrollView>

          {/* STICKY: Checkout */}
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18 }}>
            <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.3]} style={StyleSheet.absoluteFill} />
            <GoldButton label="Checkout" onPress={() => setView('checkout')} height={56} />
          </View>
        </>
      )}
    </View>
  );
}

/** A single cart line: thumbnail, title/subtitle, price, qty stepper, trash. */
function CartLine({
  item,
  index,
  onDec,
  onInc,
  onRemove,
}: {
  item: CartItem;
  index: number;
  onDec: () => void;
  onInc: () => void;
  onRemove: () => void;
}) {
  return (
    <Rise
      duration={420}
      delay={index * 60}
      style={{ flexDirection: 'row', gap: 14, padding: 14, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: '0px 6px 16px rgba(120,90,30,0.05)' }}
    >
      <Image source={{ uri: item.image }} style={{ width: 76, height: 76, borderRadius: 16 }} contentFit="cover" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }} numberOfLines={1}>
            {item.title}
          </Text>
          <Pressable onPress={onRemove} hitSlop={8} style={{ padding: 2 }}>
            <Icon name="Trash2" size={17} color={MUTE} />
          </Pressable>
        </View>
        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 3, marginBottom: 8 }} numberOfLines={1}>
          {item.subtitle}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: fonts.serif, fontSize: 17, color: GOLD }}>{gbp0(item.price)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={onDec}
              style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="Minus" size={15} color={INK} />
            </Pressable>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK, minWidth: 16, textAlign: 'center' }}>{item.qty}</Text>
            <Pressable onPress={onInc} style={{ width: 30, height: 30, borderRadius: 15, overflow: 'hidden' }}>
              <LinearGradient
                colors={gradients.gold.colors}
                locations={gradients.gold.locations}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name="Plus" size={15} color="#241804" />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
    </Rise>
  );
}

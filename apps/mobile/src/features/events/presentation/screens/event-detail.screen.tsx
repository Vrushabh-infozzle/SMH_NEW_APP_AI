import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow, glow } from '@starmagic/ui';
import { Icon, StarMark, GoldButton, KenBurnsImage, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useEvent } from '../hooks/use-event';
import { useBookEvent } from '../hooks/use-book-event';
import type { Event } from '../../domain/entities/event';
import type { Booking } from '../../domain/entities/booking';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

type Stage = 'detail' | 'summary' | 'confirmed';

export function EventDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const eventId = id ?? '';
  const { data, isLoading, isError, refetch } = useEvent(eventId);
  const book = useBookEvent();

  const [stage, setStage] = useState<Stage>('detail');
  const [booking, setBooking] = useState<Booking | null>(null);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/events'));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this event." onRetry={() => void refetch()} />
      </View>
    );

  // STATE 3 — confirmation (cosmic full screen)
  if (stage === 'confirmed' && booking) {
    return (
      <View style={{ flex: 1 }}>
        <StatusBar style="light" />
        <LinearGradient colors={['#0d3151', '#06192c', '#03101f']} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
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
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 34, color: '#fff', marginTop: 26, marginBottom: 8 }}>Booking confirmed</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: 'rgba(255,255,255,0.75)', textAlign: 'center', maxWidth: 280 }}>
              Your spot at {booking.eventTitle} is reserved. Details are in your email.
            </Text>
          </Rise>

          <View style={{ width: '100%', marginTop: 30, padding: 18, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Image source={{ uri: booking.image }} style={{ width: 56, height: 56, borderRadius: 14 }} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 17, color: '#fff' }}>{booking.eventTitle}</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 3 }}>{booking.date}</Text>
              </View>
              <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: GOLD }}>${booking.total.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: 22, paddingBottom: insets.bottom + 22 }}>
          <GoldButton label="Done" onPress={goBack} height={56} />
        </View>
      </View>
    );
  }

  // STATE 2 — booking summary / checkout
  if (stage === 'summary') {
    const fees = [
      { label: 'Service fee', amount: 6 },
      { label: 'Platform fee', amount: 3.5 },
      { label: 'Security deposit', amount: 20 },
    ];
    const total = data.price + fees.reduce((a, f) => a + f.amount, 0);

    const placeOrder = () => {
      book.mutate(eventId, {
        onSuccess: (r) => {
          if (!r.ok) return;
          setBooking(r.value);
          setStage('confirmed');
        },
      });
    };

    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <StatusBar style="dark" />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
          {/* TOP BAR */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8 }}>
            <Pressable onPress={() => setStage('detail')} style={iconBtn}><Icon name="ChevronLeft" size={19} color={INK} /></Pressable>
            <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Checkout</Text>
            <View style={{ width: 42 }} />
          </View>

          <Rise duration={500} style={{ paddingHorizontal: 22, paddingTop: 14 }}>
            {/* event card */}
            <View style={[{ flexDirection: 'row', gap: 14, padding: 14, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }, shadow.sm]}>
              <Image source={{ uri: data.image }} style={{ width: 70, height: 70, borderRadius: 14 }} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 17, color: INK }}>{data.title}</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 3 }}>{data.date} · {data.time}</Text>
                <Text style={{ fontFamily: fonts.serif, fontSize: 15, color: GOLD, marginTop: 6 }}>${data.price.toFixed(2)}</Text>
              </View>
            </View>

            {/* redeem coins */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, backgroundColor: '#fbe9c8', borderWidth: 1, borderColor: '#efd9a8' }}>
              <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="Sparkles" size={18} color="#241804" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: '#7a5410' }}>Redeem 500 Magic Coins</Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: '#9a7320', marginTop: 1 }}>Save $5.00 on this booking</Text>
              </View>
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 12, color: '#7a5410' }}>Apply</Text>
            </View>

            {/* booking summary */}
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK, marginTop: 24, marginBottom: 10 }}>Booking summary</Text>
            <View style={{ borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, paddingHorizontal: 18 }}>
              {[{ label: 'Ticket', amount: data.price }, ...fees].map((row) => (
                <View key={row.label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: LINE }}>
                  <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE }}>{row.label}</Text>
                  <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK }}>${row.amount.toFixed(2)}</Text>
                </View>
              ))}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 }}>
                <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: INK }}>Total</Text>
                <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: GOLD }}>${total.toFixed(2)}</Text>
              </View>
            </View>

            {/* payment method */}
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK, marginTop: 24, marginBottom: 10 }}>Payment method</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 16, paddingVertical: 15, borderRadius: 16, backgroundColor: CARD, borderWidth: 1.5, borderColor: GOLD }}>
              <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="CreditCard" size={19} color="#241804" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>•••• 4242</Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: MUTE, marginTop: 1 }}>Debit / Credit Card</Text>
              </View>
              <Icon name="ChevronRight" size={18} color="#c4baa3" />
            </View>

            {book.isError ? (
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: '#e0533d', marginTop: 14 }}>Couldn't complete your booking. Please try again.</Text>
            ) : null}
          </Rise>
        </ScrollView>

        {/* STICKY PLACE ORDER */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.3]} style={StyleSheet.absoluteFill} />
          <View>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 1, color: MUTE }}>TOTAL</Text>
            <Text style={{ fontFamily: fonts.serif, fontSize: 22, color: INK }}>${total.toFixed(2)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <GoldButton label={book.isPending ? 'Placing…' : 'Place order'} onPress={book.isPending ? undefined : placeOrder} height={56} />
          </View>
        </View>
      </View>
    );
  }

  // STATE 1 — event detail
  const e: Event = data;
  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* HERO */}
        <View style={{ height: 320 }}>
          <KenBurnsImage source={{ uri: e.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(20,12,2,0.32)', 'rgba(20,12,2,0)', 'rgba(250,246,236,0.2)', PAGE]}
            locations={[0, 0.32, 0.82, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable onPress={goBack} style={glass}><Icon name="ChevronLeft" size={20} color="#fff" /></Pressable>
            <Pressable style={glass}><Icon name="Share2" size={18} color="#fff" /></Pressable>
          </View>
          <View style={{ position: 'absolute', left: 22, bottom: 26 }}>
            {/* shadow wrapper (solid gold base) carries the gold glow; gradient pill clipped inside */}
            <View style={[{ borderRadius: 999, backgroundColor: '#d39c49' }, { boxShadow: glow.goldSoft }]}>
              <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#241804' }} />
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 1.2, color: '#241804' }}>LIVE EVENT</Text>
              </LinearGradient>
            </View>
          </View>
        </View>

        {/* BODY */}
        <View style={{ paddingHorizontal: 22, marginTop: -8 }}>
          <Animated.Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 30, lineHeight: 35, color: INK, marginBottom: 16 }}>{e.title}</Animated.Text>

          {/* meta pills */}
          <Rise duration={600} delay={240} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
            {[
              { icon: 'Calendar', text: e.date },
              { icon: 'Clock', text: e.time },
              { icon: 'Users', text: e.spotsLeft },
            ].map((m) => (
              <View key={m.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                <Icon name={m.icon} size={15} color={GOLD} />
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: '#5a5240' }}>{m.text}</Text>
              </View>
            ))}
          </Rise>

          {/* HOST */}
          <Rise duration={600} delay={360} style={{ flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, borderRadius: 18, padding: 14, boxShadow: glow.warmSoft }}>
            <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 50, height: 50, borderRadius: 25, padding: 2 }}>
              <Image source={{ uri: e.host.avatar }} style={{ width: '100%', height: '100%', borderRadius: 25, borderWidth: 2, borderColor: '#fff' }} contentFit="cover" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: INK }}>{e.host.name}</Text>
              {e.host.role ? <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: MUTE, marginTop: 1 }}>{e.host.role}</Text> : null}
            </View>
            <Pressable style={{ paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, backgroundColor: '#fcf3e0' }}>
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 13, color: GOLD }}>Follow</Text>
            </Pressable>
          </Rise>

          {/* ABOUT */}
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK, marginTop: 22, marginBottom: 8 }}>About this event</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 25, color: '#3f3a30' }}>{e.about}</Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginTop: 16, paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
            <Icon name="MapPin" size={15} color={GOLD} />
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK }}>Get location</Text>
          </View>

          {/* AGENDA */}
          {e.agenda.length > 0 ? (
            <View style={{ marginTop: 26 }}>
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 2, color: GOLD, marginBottom: 14 }}>WHAT TO EXPECT</Text>
              {e.agenda.map((a, i) => (
                <View key={a.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: i < e.agenda.length - 1 ? 1 : 0, borderBottomColor: LINE }}>
                  <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#f5eedd', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 12, color: GOLD }}>{i + 1}</Text>
                  </View>
                  <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>{a.title}</Text>
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>{a.duration}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* STICKY RESERVE BAR */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.24]} style={StyleSheet.absoluteFill} />
        <View>
          <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 1.1, color: MUTE }}>PRICE</Text>
          <Text style={{ fontFamily: fonts.serif, fontSize: 26, color: INK }}>${e.price.toFixed(2)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <GoldButton label="Reserve my place" icon="Ticket" onPress={() => setStage('summary')} height={56} />
        </View>
      </View>
    </View>
  );
}

const iconBtn = {
  width: 42, height: 42, borderRadius: 21,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

const glass = {
  width: 42, height: 42, borderRadius: 21,
  borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.18)',
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

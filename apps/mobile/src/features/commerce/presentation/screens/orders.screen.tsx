import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, shadow } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView, EmptyView, Rise } from '@/shared/ui';
import { useOrders } from '../hooks/use-orders';
import type { Order, OrderStatus } from '../../domain/entities/order';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

const gbp = (n: number) => `£${n.toFixed(2)}`;

const STATUS: Record<OrderStatus, { label: string; fg: string; bg: string }> = {
  confirmed: { label: 'Confirmed', fg: '#2f6d4a', bg: '#e6f3ea' },
  pending: { label: 'Pending', fg: '#a8762f', bg: '#fcf2dd' },
  cancelled: { label: 'Cancelled', fg: '#a23b2c', bg: '#f6e7e4' },
};

function Header({ onBack }: { onBack: () => void }) {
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
      <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>My Orders</Text>
      <View style={{ width: 42 }} />
    </View>
  );
}

export function OrdersScreen() {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useOrders();

  const onBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <Header onBack={onBack} />

      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView message="Couldn't load your orders." onRetry={() => void refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyView message="You haven't placed any orders yet." />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 }}>
          <View style={{ gap: 14 }}>
            {data.map((o, i) => (
              <OrderCard key={o.id} order={o} index={i} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const lead = order.items[0];
  const extra = order.items.length - 1;
  const badge = STATUS[order.status];
  const when = new Date(order.date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Rise
      duration={420}
      delay={index * 60}
      style={[
        { padding: 16, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE },
        shadow.sm,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 0.4, color: MUTE }}>
          #{order.id.replace(/^ord_/, '')} · {when}
        </Text>
        <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: badge.bg }}>
          <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 10, letterSpacing: 0.4, color: badge.fg }}>{badge.label}</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
        {lead ? <Image source={{ uri: lead.image }} style={{ width: 52, height: 52, borderRadius: 13 }} contentFit="cover" /> : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }} numberOfLines={1}>
            {lead?.title ?? 'Order'}
          </Text>
          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 2 }} numberOfLines={1}>
            {extra > 0 ? `${lead?.subtitle} · +${extra} more` : lead?.subtitle}
          </Text>
        </View>
        <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: GOLD }}>{gbp(order.total)}</Text>
      </View>
    </Rise>
  );
}

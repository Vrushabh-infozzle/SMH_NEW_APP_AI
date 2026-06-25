import { View, Text, ScrollView, Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow, palette, shadow } from '@starmagic/ui';
import { Icon, StarMark, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useServices } from '@/core/di';
import { useAuthStore } from '@/features/auth/presentation/stores/auth.store';
import { useProfile } from '../hooks/use-profile';
import type { Profile } from '../../domain/entities/profile';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

type Row = { icon: string; label: string; href: string };
type MenuSection = { title: string; items: Row[] };

const SECTIONS: MenuSection[] = [
  {
    title: 'Your practice',
    items: [
      { icon: 'Flame', label: 'Daily rituals', href: '/habits' },
      { icon: 'Sparkles', label: 'Change guide', href: '/guide-select' },
      { icon: 'Trophy', label: 'Leaderboard', href: '/leaderboard' },
      { icon: 'FileText', label: 'My posts', href: '/community' },
      { icon: 'Newspaper', label: 'Blog', href: '/blog' },
    ],
  },
  {
    title: 'Account',
    items: [
      { icon: 'UserPen', label: 'Edit profile', href: '/settings?start=edit' },
      { icon: 'Lock', label: 'Change password', href: '/settings?start=password' },
      { icon: 'Bell', label: 'Notifications', href: '/notifications' },
      { icon: 'CreditCard', label: 'Manage subscription', href: '/(tabs)/plans' },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: 'CircleHelp', label: 'FAQ', href: '/support' },
      { icon: 'LifeBuoy', label: 'Get help', href: '/support' },
      { icon: 'Shield', label: 'Privacy policy', href: '/support' },
      { icon: 'ScrollText', label: 'Terms & conditions', href: '/support' },
    ],
  },
];

export function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { auth } = useServices();
  const clearAuth = useAuthStore((s) => s.clear);
  const { data, isLoading, isError, refetch } = useProfile();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load your profile." onRetry={() => void refetch()} />
      </View>
    );

  const p: Profile = data;
  const hours = (p.stats.minutes / 60).toFixed(1) + 'h';
  const statCells: [string, string][] = [
    [String(p.stats.streak), 'Day streak'],
    [String(p.stats.sessions), 'Sessions'],
    [hours, 'This month'],
  ];

  const onSignOut = async () => {
    await auth.logout();
    clearAuth();
    router.replace('/(auth)/login');
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* WARM GOLD HEADER */}
        <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 22, paddingBottom: 8 }}>
          <LinearGradient
            colors={['#fff4dc', PAGE]}
            locations={[0, 0.7]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: GOLD }}>PROFILE</Text>
            <Pressable
              onPress={() => router.push('/settings?start=edit' as never)}
              style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="Pencil" size={18} color={INK} />
            </Pressable>
          </View>

          <Rise duration={500} style={{ alignItems: 'center', marginTop: 10 }}>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={{ width: 92, height: 92, borderRadius: 46, padding: 3 }}
            >
              <Image
                source={{ uri: p.avatar }}
                style={{ width: '100%', height: '100%', borderRadius: 43, borderWidth: 3, borderColor: PAGE }}
                contentFit="cover"
              />
            </LinearGradient>
            <Text style={{ fontFamily: fonts.serif, fontSize: 30, color: INK, marginTop: 14, marginBottom: 4 }}>{p.name}</Text>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 }}
            >
              <StarMark size={13} color="#241804" />
              <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 11, letterSpacing: 0.6, color: '#241804' }}>
                {p.membership.toUpperCase()} MEMBER
              </Text>
            </LinearGradient>
          </Rise>
        </View>

        {/* STATS */}
        <View style={{ flexDirection: 'row', marginHorizontal: 22, marginTop: 18, backgroundColor: CARD, borderRadius: 22, borderWidth: 1, borderColor: LINE, boxShadow: glow.warm }}>
          {statCells.map(([v, l], i) => (
            <View
              key={l}
              style={{ flex: 1, alignItems: 'center', paddingVertical: 18, borderRightWidth: i < statCells.length - 1 ? 1 : 0, borderRightColor: LINE }}
            >
              <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 22, color: INK }}>{v}</Text>
              <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 3 }}>{l}</Text>
            </View>
          ))}
        </View>

        {/* MEMBERSHIP CARD */}
        <View style={{ marginHorizontal: 22, marginTop: 16, borderRadius: 24, boxShadow: '0px 16px 34px rgba(60,42,18,0.3)' }}>
          <View style={{ borderRadius: 24, padding: 22, overflow: 'hidden' }}>
            <LinearGradient colors={['#1f1a12', '#3a2e15']} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
            <Svg width={150} height={150} style={{ position: 'absolute', top: -30, right: -20 }} pointerEvents="none">
              <Defs>
                <RadialGradient id="planGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor="#fcb614" stopOpacity={0.4} />
                  <Stop offset="1" stopColor="#fcb614" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={75} cy={75} r={75} fill="url(#planGlow)" />
            </Svg>
            <View>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, letterSpacing: 1.6, color: palette.gold[300] }}>YOUR PLAN</Text>
              <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: '#fff', marginTop: 6, marginBottom: 2 }}>{p.membership} · £9.99/mo</Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Renews 24 July 2025</Text>
              <Pressable onPress={() => router.push('/(tabs)/plans' as never)} style={{ alignSelf: 'flex-start', marginTop: 14 }}>
                <LinearGradient
                  colors={gradients.gold.colors}
                  locations={gradients.gold.locations}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={{ height: 42, paddingHorizontal: 22, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 13, color: '#241804' }}>Manage plan</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>

        {/* GROUPED MENU */}
        <View style={{ marginHorizontal: 22, marginTop: 20 }}>
          {SECTIONS.map((section) => (
            <View key={section.title} style={{ marginBottom: 18 }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 1.6, color: MUTE, marginHorizontal: 6, marginBottom: 8 }}>
                {section.title.toUpperCase()}
              </Text>
              <View style={{ backgroundColor: CARD, borderRadius: 22, borderWidth: 1, borderColor: LINE, overflow: 'hidden' }}>
                {section.items.map((item, i) => (
                  <MenuRow
                    key={item.label}
                    item={item}
                    last={i === section.items.length - 1}
                    onPress={() => router.push(item.href as never)}
                  />
                ))}
              </View>
            </View>
          ))}

          {/* SIGN OUT */}
          <Pressable
            onPress={() => void onSignOut()}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, paddingHorizontal: 18, backgroundColor: CARD, borderRadius: 22, borderWidth: 1, borderColor: LINE, marginBottom: 12 }}
          >
            <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: '#fcf6e8', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="LogOut" size={18} color={GOLD} />
            </View>
            <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>Sign out</Text>
            <Icon name="ChevronRight" size={18} color="#c4baa3" />
          </Pressable>

          {/* DANGER — DELETE ACCOUNT */}
          <Pressable
            onPress={() => router.push('/settings?start=delete' as never)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, paddingHorizontal: 18, backgroundColor: CARD, borderRadius: 22, borderWidth: 1, borderColor: '#f0ddd6' }}
          >
            <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: '#fbe9e3', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="Trash2" size={18} color="#c0492f" />
            </View>
            <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: '#c0492f' }}>Delete account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function MenuRow({ item, last, onPress }: { item: Row; last: boolean; onPress: (e: GestureResponderEvent) => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 15, borderBottomWidth: last ? 0 : 1, borderBottomColor: LINE }}
    >
      <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: '#fcf6e8', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={item.icon} size={18} color={GOLD} />
      </View>
      <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_Medium', fontSize: 15, color: INK }}>{item.label}</Text>
      <Icon name="ChevronRight" size={18} color="#c4baa3" />
    </Pressable>
  );
}

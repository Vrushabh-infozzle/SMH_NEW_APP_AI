import { useState } from 'react';
import { View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@starmagic/ui';
import { Icon, StarMark, Rise } from '@/shared/ui';
import { useServices } from '@/core/di';
import { useAuthStore } from '@/features/auth/presentation/stores/auth.store';
import { useDrawerStore } from '../stores/drawer.store';

const CARD = '#ffffff', INK = '#2b2d33', MUTE = '#9a9ea7', LINE = '#eef0f3', GOLD = '#b8862f', GOLDBG = '#fbf3e3';

interface MenuLink {
  icon: string;
  label: string;
  href: string;
}

/** Navigation map — links to existing routes in the app. */
const MENU: MenuLink[] = [
  { icon: 'BookOpen', label: 'Infinity Library', href: '/(tabs)/explore' },
  { icon: 'Activity', label: 'Habit Tracker', href: '/habits' },
  { icon: 'Wind', label: 'Breath Pacer', href: '/breathlist' },
  { icon: 'Store', label: 'Star Magic Events', href: '/events' },
  { icon: 'Trophy', label: 'Challenges', href: '/challenges' },
  { icon: 'ClipboardList', label: 'Meal Tracker', href: '/meal-tracker' },
  { icon: 'Coins', label: 'Magic Coins', href: '/magic-coins' },
  { icon: 'ListMusic', label: 'Playlist / Vault', href: '/playlist' },
  { icon: 'Radio', label: 'Live Membership Calls', href: '/workshops' },
  { icon: 'GraduationCap', label: 'Digital Courses', href: '/courses' },
  { icon: 'Medal', label: 'Leaderboard', href: '/leaderboard' },

  { icon: 'Newspaper', label: 'Blog', href: '/blog' },
  { icon: 'UserRound', label: 'Profile', href: '/(tabs)/profile' },
  { icon: 'Settings', label: 'Settings', href: '/settings' },
  { icon: 'LifeBuoy', label: 'Support', href: '/support' },
];

export function SideMenuOverlay() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { auth } = useServices();
  const user = useAuthStore((s) => s.user);
  const open = useDrawerStore((s) => s.open);
  const setOpen = useDrawerStore((s) => s.setOpen);
  const [confirm, setConfirm] = useState(false);
  const [active, setActive] = useState(MENU[0].label);

  if (!open) return null;

  const name = user?.name ?? 'Guest';
  const tier = user?.membership === 'infinity' ? 'Infinity Member' : 'Infinity Lite';

  const close = () => setOpen(false);

  const navigate = (label: string, href: string) => {
    setActive(label);
    setOpen(false);
    router.push(href as never);
  };

  const onLogout = async () => {
    setOpen(false);
    await auth.logout();
    useAuthStore.getState().clear();
    router.replace('/(auth)/login');
  };

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, flexDirection: 'row', backgroundColor: 'rgba(18,14,6,0.42)' }}>
      <StatusBar style="dark" />

      {/* drawer panel — outer View carries boxShadow so overflow:hidden on inner doesn't clip it */}
      <View
        style={{
          width: width * 0.80,
          height: '100%',
          borderTopRightRadius: 24,
          borderBottomRightRadius: 24,
          boxShadow: '6px 0 44px rgba(18,14,6,0.22)',
        }}
      >
      <Rise
        dy={0}
        duration={280}
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: CARD,
          borderTopRightRadius: 24,
          borderBottomRightRadius: 24,
          overflow: 'hidden',
        }}
      >
        {/* brand */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
            <StarMark size={40} gradient />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 18, color: INK, letterSpacing: -0.2 }}>
                Star Magic
              </Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE, marginTop: 1 }}>{tier}</Text>
            </View>
            <Pressable
              onPress={close}
              accessibilityLabel="Close menu"
              style={{ width: 36, height: 36, borderRadius: 9, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="ChevronsLeft" size={17} color={MUTE} />
            </Pressable>
          </View>

        </View>

        <View style={{ height: 1, backgroundColor: LINE, marginHorizontal: 22, marginTop: 14, marginBottom: 8 }} />

        {/* nav */}
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 110 }}>
          {MENU.map((m, i) => {
            const isActive = active === m.label;
            return (
            <Rise key={m.label} delay={60 + i * 26} duration={300}>
              <Pressable
                onPress={() => navigate(m.label, m.href)}
                style={{ position: 'relative', flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 11, paddingLeft: 18, paddingRight: 14, borderRadius: 12, backgroundColor: isActive ? GOLDBG : 'transparent' }}
              >
                {isActive ? (
                  <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, justifyContent: 'center' }}>
                    <View style={{ width: 3.5, height: 22, borderRadius: 3, backgroundColor: GOLD }} />
                  </View>
                ) : null}
                <View
                  style={[
                    { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: isActive ? '#fff' : 'transparent' },
                    isActive ? { shadowColor: '#785a1e', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 } : null,
                  ]}
                >
                  <Icon name={m.icon} size={18} color={isActive ? GOLD : '#5d626b'} />
                </View>
                <Text style={{ flex: 1, fontFamily: isActive ? 'HankenGrotesk_SemiBold' : fonts.sans, fontWeight: isActive ? '600' : '500', fontSize: 15, color: isActive ? GOLD : INK }}>{m.label}</Text>
                <Icon name="ChevronRight" size={16} color="#c8ccd3" />
              </Pressable>
              {/* mid-section divider after item 7 (Playlist / Vault), before community/profile items */}
              {i === 7 && <View style={{ height: 1, backgroundColor: LINE, marginHorizontal: 6, marginVertical: 12 }} />}
            </Rise>
            );
          })}
        </ScrollView>

        {/* footer profile + logout */}
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: LINE,
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 13,
          }}
        >
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={{ width: 42, height: 42, borderRadius: 21 }} contentFit="cover" />
          ) : (
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: GOLDBG, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="UserRound" size={20} color={GOLD} />
            </View>
          )}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 15, color: INK }} numberOfLines={1}>
              {name}
            </Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE }}>{tier}</Text>
          </View>
          <Pressable
            onPress={() => setConfirm(true)}
            accessibilityLabel="Log out"
            style={{ width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="LogOut" size={19} color={MUTE} />
          </Pressable>
        </View>
      </Rise>
      </View>

      {/* scrim — tap to close */}
      <Pressable onPress={close} style={{ flex: 1, height: '100%' }} />

      {/* logout confirm sheet */}
      {confirm ? (
        <Rise
          dy={0}
          duration={180}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,14,4,0.4)', justifyContent: 'flex-end' }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setConfirm(false)} />
          <Rise
            duration={240}
            style={{ backgroundColor: CARD, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 26, paddingBottom: insets.bottom + 24, alignItems: 'center' }}
          >
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#fbe3d8', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="LogOut" size={24} color="#b4452f" />
            </View>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 24, color: INK, marginTop: 16, marginBottom: 6 }}>
              Log out?
            </Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE, marginBottom: 22, textAlign: 'center' }}>
              You can always return to your practice.
            </Text>
            <Pressable onPress={onLogout} style={{ width: '100%' }}>
              <LinearGradient
                colors={['#f08a72', '#e0654a']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{ height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 14, color: '#fff' }}>Yes, log out</Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={() => setConfirm(false)}
              style={{ width: '100%', height: 50, marginTop: 10, borderRadius: 14, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 14, color: INK }}>Stay</Text>
            </Pressable>
          </Rise>
        </Rise>
      ) : null}
    </View>
  );
}

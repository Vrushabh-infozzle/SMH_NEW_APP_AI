import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, palette } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView } from '@/shared/ui';
import { useNotifications } from '../hooks/use-notifications';
import type { NotificationItem } from '../../domain/entities/notification';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

/** Buckets a relative time string ("2m ago", "1d ago") into the design's date sections. */
function bucketOf(time: string): 'Today' | 'Yesterday' | 'Earlier' {
  const t = time.toLowerCase();
  if (t.includes('1d') || t.includes('yesterday')) return 'Yesterday';
  if (/\b\d+d\b/.test(t) || t.includes('w ') || t.includes('mo ')) return 'Earlier';
  return 'Today';
}

const ORDER = ['Today', 'Yesterday', 'Earlier'] as const;

export function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useNotifications();

  // Local read overlay so "mark read" reflects instantly over the fetched feed.
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const markRead = (id: string) => setReadIds((prev) => new Set(prev).add(id));
  const markAllRead = () => setReadIds(new Set((data ?? []).map((n) => n.id)));

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  const groups = useMemo(() => {
    const out: Record<string, NotificationItem[]> = { Today: [], Yesterday: [], Earlier: [] };
    for (const n of data ?? []) out[bucketOf(n.time)].push(n);
    return out;
  }, [data]);

  const isRead = (n: NotificationItem) => n.read || readIds.has(n.id);

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />

      {/* STICKY BLURRED HEADER */}
      <BlurView
        intensity={28}
        tint="light"
        style={{ paddingTop: insets.top + 8, paddingHorizontal: 22, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(250,246,236,0.85)', borderBottomWidth: 1, borderBottomColor: LINE, overflow: 'hidden', zIndex: 5 }}
      >
        <Pressable onPress={goBack} style={iconBtn}>
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Notifications</Text>
        <Pressable onPress={markAllRead} style={iconBtn}>
          <Icon name="CheckCheck" size={18} color={GOLD} />
        </Pressable>
      </BlurView>

      {isLoading ? (
        <LoadingView />
      ) : isError || !data ? (
        <ErrorView message="Couldn't load your notifications." onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyView message="You're all caught up. No notifications yet." />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 8, paddingBottom: 40 }}>
          {ORDER.filter((label) => groups[label].length > 0).map((label) => (
            <View key={label}>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 1.98, color: MUTE, marginTop: 20, marginBottom: 12, marginHorizontal: 2 }}>
                {label.toUpperCase()}
              </Text>
              <View style={{ gap: 10 }}>
                {groups[label].map((n) => {
                  const unread = !isRead(n);
                  return (
                    <Pressable
                      key={n.id}
                      onPress={() => markRead(n.id)}
                      style={{
                        flexDirection: 'row',
                        gap: 13,
                        paddingVertical: 15,
                        paddingHorizontal: 16,
                        borderRadius: 18,
                        backgroundColor: unread ? '#fffdf7' : CARD,
                        borderWidth: 1,
                        borderColor: unread ? '#f1e2c0' : LINE,
                        boxShadow: '0px 6px 16px rgba(120,90,30,0.05)',
                      }}
                    >
                      {unread ? (
                        <View style={{ position: 'absolute', top: 17, right: 16, width: 8, height: 8, borderRadius: 4, backgroundColor: palette.gold[600], boxShadow: '0px 0px 8px rgba(211,156,73,0.7)' }} />
                      ) : null}
                      {unread ? (
                        <LinearGradient
                          colors={gradients.gold.colors}
                          locations={gradients.gold.locations}
                          start={gradients.gold.start}
                          end={gradients.gold.end}
                          style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 4px 12px rgba(211,156,73,0.35)' }}
                        >
                          <Icon name={n.icon} size={18} color="#241804" />
                        </LinearGradient>
                      ) : (
                        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name={n.icon} size={18} color={GOLD} />
                        </View>
                      )}
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13.5, color: INK, paddingRight: 14 }}>{n.title}</Text>
                        <Text style={{ fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18.75, color: MUTE, marginTop: 3 }}>{n.body}</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, letterSpacing: 0.8, color: '#bdb39c', marginTop: 7 }}>{n.time.toUpperCase()}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const iconBtn = {
  width: 42, height: 42, borderRadius: 21,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

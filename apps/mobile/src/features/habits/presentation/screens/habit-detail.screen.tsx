import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow, palette, shadow } from '@starmagic/ui';
import { Icon, Starfield, GoldButton, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useHabit } from '../hooks/use-habit';
import { useToggleHabit } from '../hooks/use-toggle-habit';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const GRID = 14;

export function HabitDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, isLoading, isError, refetch } = useHabit(id ?? '');
  const toggle = useToggleHabit();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/habits'));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this ritual." onRetry={() => void refetch()} />
      </View>
    );

  const onComplete = () => {
    toggle.mutate(data.id, { onSuccess: (r) => { if (r.ok) goBack(); } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* TOP BAR */}
        <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 22, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={goBack} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>{data.title}</Text>
          <View style={{ width: 42 }} />
        </View>

        <View style={{ paddingHorizontal: 24, paddingTop: 14 }}>
          {/* NAVY HERO CARD — shadow on outer wrapper, gradient/starfield clipped on inner */}
          <Rise duration={500} style={[{ borderRadius: 26, boxShadow: '0px 18px 40px rgba(6,25,44,0.30)' }, shadow.navy]}>
            <View style={{ borderRadius: 26, overflow: 'hidden', padding: 22, paddingTop: 26 }}>
              <LinearGradient colors={['#0d2f4d', '#06192c']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
              <Starfield density={14} width={330} height={170} style={{ opacity: 0.4 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={data.icon} size={26} color="#241804" />
                </LinearGradient>
                <View>
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 1.3, color: palette.gold[300] }}>{data.frequency.toUpperCase()}</Text>
                  <Text style={{ fontFamily: fonts.serif, fontSize: 30, color: '#fff', marginTop: 2 }}>{data.streak} day streak</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 5, marginTop: 18 }}>
                {Array.from({ length: GRID }).map((_, i) => {
                  const on = data.gridDays[i] ?? false;
                  return on ? (
                    <LinearGradient key={i} colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ flex: 1, height: 30, borderRadius: 6 }} />
                  ) : (
                    <View key={i} style={{ flex: 1, height: 30, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.12)' }} />
                  );
                })}
              </View>
            </View>
          </Rise>

          {/* STATS */}
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
            {data.stats.map((s) => (
              <View key={s.label} style={{ flex: 1, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 6, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: glow.warmSoft }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: INK }}>{s.value}</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 3 }}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* NOTES */}
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 20, color: INK, marginTop: 24, marginBottom: 12 }}>Notes</Text>
          <View style={{ padding: 16, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22.4, color: '#5b5345' }}>{data.notes}</Text>
          </View>

          {/* FREEZE */}
          <Pressable style={{ marginTop: 16, height: 50, borderRadius: 14, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="Snowflake" size={16} color={MUTE} />
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: MUTE }}>Freeze today</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* STICKY CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.38]} style={StyleSheet.absoluteFill} />
        <GoldButton
          label={data.doneToday ? 'Completed today ✓' : `Complete today · +${data.coinsReward} coins`}
          icon={data.doneToday ? 'Check' : 'Sparkles'}
          onPress={onComplete}
          height={56}
        />
      </View>
    </View>
  );
}

import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow, glow } from '@starmagic/ui';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, Starfield, GoldButton, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useNutritionToday } from '../hooks/use-nutrition-today';
import { MacroRing } from '../components/MacroRing';
import type { Meal, MacroProgress } from '../../domain/entities/nutrition-day';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

const pctOf = (m: MacroProgress) => (m.goal > 0 ? Math.round((m.current / m.goal) * 100) : 0);

export function NutritionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useNutritionToday();

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load your nutrition." onRetry={() => void refetch()} />
      </View>
    );

  const { calorieGoal, caloriesConsumed, macros, meals } = data;
  const pct = calorieGoal > 0 ? Math.round((caloriesConsumed / calorieGoal) * 100) : 0;
  const left = Math.max(0, calorieGoal - caloriesConsumed);

  const ic = {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
    alignItems: 'center' as const, justifyContent: 'center' as const,
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} style={[ic, shadow.sm]}><Icon name="ChevronLeft" size={19} color={INK} /></Pressable>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Nutrition</Text>
          <Pressable onPress={() => router.push('/meal-tracker')} style={[ic, shadow.sm]}><Icon name="NotebookPen" size={18} color={INK} /></Pressable>
        </View>

        <View style={{ paddingHorizontal: 22, paddingTop: 14 }}>
          <Rise duration={500} delay={120}>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 26, color: INK }}>High Vibration Nutrition</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginTop: 4 }}>
              Food as frequency — eat to raise your light.
            </Text>
          </Rise>

          {/* CALORIE GOAL CARD (navy) — split: shadow on outer, gradient clipped inside */}
          <Rise duration={500} delay={240} style={[{ marginTop: 18, borderRadius: 26 }, shadow.navy]}>
          <View style={{ borderRadius: 26, overflow: 'hidden' }}>
            <LinearGradient colors={['#0d2f4d', '#06192c']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ padding: 22 }}>
              <Starfield density={16} width={346} height={180} style={{ opacity: 0.4 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: '#fff' }}>Calories Goal</Text>
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="Pencil" size={13} color="#f0d6a3" />
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 6 }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 46, lineHeight: 46, color: '#fff' }}>{caloriesConsumed}</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 7 }}>/ {calorieGoal} kcal</Text>
              </View>
              <View style={{ marginTop: 16, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' }}>
                <View style={{ width: `${Math.min(100, pct)}%`, height: 8, borderRadius: 999, overflow: 'hidden' }}>
                  <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ flex: 1 }} />
                </View>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}>
                <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 11, color: '#f0d6a3' }}>{pct}% target reached</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{left} kcal left</Text>
              </View>
            </LinearGradient>
          </View>
          </Rise>

          {/* TODAY'S MEALS */}
          <View style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK }}>Today's meals</Text>
            <Pressable onPress={() => router.push('/meal-tracker')} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Icon name="Plus" size={14} color={GOLD} />
              <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 12, color: GOLD }}>Add meal</Text>
            </Pressable>
          </View>

          {meals.length === 0 ? (
            <View style={{ marginTop: 14, paddingVertical: 28, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
              <EmptyView message="No meals logged yet today." />
            </View>
          ) : (
            <View style={{ marginTop: 14, gap: 12 }}>
              {meals.map((m: Meal) => (
                <Pressable
                  key={m.id}
                  onPress={() => router.push('/meal-tracker')}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 15, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: glow.warmSoft }}
                >
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{m.name}</Text>
                    <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 4 }}>{m.time}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: INK }}>{m.kcal}</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, color: MUTE }}>kcal</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          {/* MACRO RINGS (navy) — split: shadow on outer, gradient clipped inside */}
          <View style={[{ marginTop: 16, borderRadius: 22 }, shadow.navy]}>
            <View style={{ borderRadius: 22, overflow: 'hidden' }}>
              <LinearGradient colors={['#0d2f4d', '#06192c']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ paddingVertical: 20, paddingHorizontal: 14, flexDirection: 'row', gap: 6 }}>
                <MacroRing label="Protein" value={`${macros.protein.current}g`} pct={pctOf(macros.protein)} />
                <MacroRing label="Carbs" value={`${macros.carbs.current}g`} pct={pctOf(macros.carbs)} />
                <MacroRing label="Fat" value={`${macros.fat.current}g`} pct={pctOf(macros.fat)} />
              </LinearGradient>
            </View>
          </View>

          {/* LOG MEAL CTA → opens meal-tracker */}
          <View style={{ marginTop: 24 }}>
            <GoldButton label="Log meal" icon="NotebookPen" onPress={() => router.push('/meal-tracker')} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

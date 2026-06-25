import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, type KeyboardTypeOptions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow, shadow } from '@starmagic/ui';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, GoldButton, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useNutritionToday } from '../hooks/use-nutrition-today';
import { useLogMeal } from '../hooks/use-log-meal';
import type { Meal } from '../../domain/entities/nutrition-day';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const;
const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

/** Conic-style ring using SVG stroke-dasharray. Size 58, inner radius 22, track rgba(255,255,255,0.14). */
function MacroRing({ pct, label, value }: { pct: number; label: string; value: string }) {
  const R = 22, SIZE = 58, C = SIZE / 2;
  const circumference = 2 * Math.PI * R;
  const filled = (pct / 100) * circumference;
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE}>
          <Circle cx={C} cy={C} r={R} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={7} />
          <Circle
            cx={C} cy={C} r={R} fill="none"
            stroke="#d39c49"
            strokeWidth={7}
            strokeDasharray={`${filled} ${circumference - filled}`}
            strokeLinecap="round"
            rotation={-90}
            originX={C}
            originY={C}
          />
        </Svg>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0a2740', borderRadius: 29, margin: 7 }}>
          <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 12, color: '#fff' }}>{pct}%</Text>
        </View>
      </View>
      <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: '#fff', marginTop: 8 }}>{value}</Text>
      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 1 }}>{label}</Text>
    </View>
  );
}

export function MealTrackerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useNutritionToday();
  const logMeal = useLogMeal();

  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [mealType, setMealType] = useState<string>('Breakfast');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => name.trim().length > 0 && kcal.trim().length > 0, [name, kcal]);

  const resetForm = () => {
    setName(''); setMealType('Breakfast'); setKcal(''); setProtein(''); setCarbs(''); setFat(''); setError(null);
  };

  const onConfirm = async () => {
    setError(null);
    const r = await logMeal.mutateAsync({
      name: name.trim(),
      kcal: Number(kcal) || 0,
      mealType,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      image: img(`smh-meal-${Date.now()}`),
    });
    if (!r.ok) {
      setError("Couldn't save your meal. Please try again.");
      return;
    }
    resetForm();
    setAdding(false);
  };

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load your meals." onRetry={() => void refetch()} />
      </View>
    );

  const { meals, calorieGoal, caloriesConsumed, macros } = data;
  const ic = {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
    alignItems: 'center' as const, justifyContent: 'center' as const,
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => (adding ? setAdding(false) : router.back())} style={[ic, shadow.sm]}>
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>
          <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 16, color: INK }}>
            {adding ? 'Log intake' : 'Meal Tracker'}
          </Text>
          <View style={{ width: 42 }} />
        </View>

        {adding ? (
          <View style={{ paddingHorizontal: 24, paddingTop: 16 }}>
            <Field label="FOOD TITLE" value={name} onChangeText={setName} placeholder="e.g. Golden Glow Smoothie" autoCapitalize="words" />

            <View style={{ marginBottom: 14 }}>
              <Text style={{ fontFamily: fonts.grotesk, fontWeight: '600', fontSize: 12, letterSpacing: 0.5, color: MUTE, marginBottom: 7 }}>MEAL TYPE</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {MEAL_TYPES.map((m) => {
                  const on = m === mealType;
                  const inner = (
                    <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 11, color: on ? '#241804' : MUTE }}>{m}</Text>
                  );
                  return (
                    <Pressable key={m} onPress={() => setMealType(m)} style={{ flex: 1 }}>
                      {on ? (
                        <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={{ height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                          {inner}
                        </LinearGradient>
                      ) : (
                        <View style={{ height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                          {inner}
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Field label="CALORIES" value={kcal} onChangeText={setKcal} placeholder="0" keyboardType="number-pad" />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Field label="PROTEIN (G)" value={protein} onChangeText={setProtein} placeholder="0" keyboardType="number-pad" /></View>
              <View style={{ flex: 1 }}><Field label="CARBS (G)" value={carbs} onChangeText={setCarbs} placeholder="0" keyboardType="number-pad" /></View>
              <View style={{ flex: 1 }}><Field label="FATS (G)" value={fat} onChangeText={setFat} placeholder="0" keyboardType="number-pad" /></View>
            </View>

            {/* AI hint */}
            <View style={{ marginTop: 6, padding: 14, borderRadius: 16, backgroundColor: '#fcf2dd', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="Sparkles" size={16} color="#241804" />
              </LinearGradient>
              <View>
                <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 13, color: INK }}>Speak it or snap a photo</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontWeight: '500', fontSize: 11, color: GOLD, marginTop: 2 }}>AI calorie estimate · coming soon</Text>
              </View>
            </View>

            {error ? (
              <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: '#e0533d', marginTop: 14, textAlign: 'center' }}>{error}</Text>
            ) : null}

            <View style={{ marginTop: 22 }}>
              <GoldButton
                label={logMeal.isPending ? 'Saving…' : 'Confirm entry'}
                icon="Check"
                onPress={() => { if (canSubmit && !logMeal.isPending) void onConfirm(); }}
              />
            </View>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, paddingTop: 14 }}>
            {/* CALORIES GOAL CARD */}
            <Rise duration={500} delay={80}>
              <LinearGradient
                colors={['#0d2f4d', '#06192c']}
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
                style={{ borderRadius: 26, padding: 22, boxShadow: '0px 18px 40px rgba(6,25,44,0.32)' }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 14, color: '#fff' }}>Calories Goal</Text>
                  <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="Pencil" size={13} color={GOLD} />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 6 }}>
                  <Text style={{ fontFamily: fonts.serif, fontWeight: '400', fontSize: 46, color: '#fff', lineHeight: 52 }}>{caloriesConsumed}</Text>
                  <Text style={{ fontFamily: fonts.grotesk, fontWeight: '500', fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 7 }}>/ {calorieGoal} kcal</Text>
                </View>
                <View style={{ marginTop: 16, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' }}>
                  <View style={{ width: `${Math.round(caloriesConsumed / calorieGoal * 100)}%`, height: 8, borderRadius: 999, overflow: 'hidden' }}>
                    <LinearGradient
                      colors={gradients.gold.colors}
                      locations={gradients.gold.locations}
                      start={gradients.gold.start}
                      end={gradients.gold.end}
                      style={{ flex: 1 }}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}>
                  <Text style={{ fontFamily: fonts.grotesk, fontWeight: '600', fontSize: 11, color: '#f0d6a3' }}>{Math.round(caloriesConsumed / calorieGoal * 100)}% target reached</Text>
                  <Text style={{ fontFamily: fonts.grotesk, fontWeight: '500', fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{calorieGoal - caloriesConsumed} kcal left</Text>
                </View>
              </LinearGradient>
            </Rise>

            <Rise duration={500} delay={120} style={{ marginTop: 24 }}>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK }}>Today's meals</Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginTop: 4 }}>
                Track each meal to keep your frequency high.
              </Text>
            </Rise>

            {meals.length === 0 ? (
              <View style={{ marginTop: 18, paddingVertical: 28, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                <EmptyView message="No meals logged yet today. Add your first meal below." />
              </View>
            ) : (
              <View style={{ marginTop: 18, gap: 12 }}>
                {meals.map((m: Meal, i: number) => (
                  <Rise key={m.id} duration={500} delay={200 + i * 80} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 15, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: glow.warmSoft }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 14, color: INK }}>{m.name}</Text>
                      <Text style={{ fontFamily: fonts.grotesk, fontWeight: '500', fontSize: 11, color: MUTE, marginTop: 4 }}>{m.time}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 16, color: INK }}>{m.kcal}</Text>
                      <Text style={{ fontFamily: fonts.grotesk, fontWeight: '600', fontSize: 10, color: MUTE }}>kcal</Text>
                    </View>
                  </Rise>
                ))}
              </View>
            )}

            <View style={{ marginTop: 24 }}>
              <GoldButton label="Add meal" icon="Plus" onPress={() => { resetForm(); setAdding(true); }} />
            </View>

            {/* MACROS RING CARD */}
            <Rise duration={500} delay={320}>
              <LinearGradient
                colors={['#0d2f4d', '#06192c']}
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
                style={{ marginTop: 16, borderRadius: 22, padding: 20, flexDirection: 'row', gap: 6, boxShadow: '0px 14px 32px rgba(6,25,44,0.28)' }}
              >
                <MacroRing
                  pct={macros.protein.goal > 0 ? Math.round((macros.protein.current / macros.protein.goal) * 100) : 0}
                  value={`${macros.protein.current}g`}
                  label="Protein"
                />
                <MacroRing
                  pct={macros.carbs.goal > 0 ? Math.round((macros.carbs.current / macros.carbs.goal) * 100) : 0}
                  value={`${macros.carbs.current}g`}
                  label="Carbs"
                />
                <MacroRing
                  pct={macros.fat.goal > 0 ? Math.round((macros.fat.current / macros.fat.goal) * 100) : 0}
                  value={`${macros.fat.current}g`}
                  label="Fat"
                />
              </LinearGradient>
            </Rise>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize = 'none',
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontFamily: fonts.grotesk, fontWeight: '600', fontSize: 12, letterSpacing: 0.5, color: MUTE, marginBottom: 7 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#b6ad99"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={{
          height: 52, borderRadius: 14, borderWidth: 1, borderColor: LINE,
          backgroundColor: CARD, paddingHorizontal: 16,
          fontFamily: 'HankenGrotesk_Medium', fontSize: 15, color: INK,
        }}
      />
    </View>
  );
}

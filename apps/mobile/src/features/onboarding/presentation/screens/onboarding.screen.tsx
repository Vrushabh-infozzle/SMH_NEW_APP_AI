import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, GoldButton, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useOnboardingConfig } from '../hooks/use-onboarding-config';
import { useSubmitOnboarding } from '../hooks/use-submit-onboarding';
import { useOnboardingStore } from '../stores/onboarding.store';
import type { OnboardingConfig } from '../../domain/entities/onboarding';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

type StepKind = 'multi' | 'list' | 'time';

interface StepDef {
  eyebrow: string;
  title: string;
  sub: string;
  kind: StepKind;
}

const STEP_DEFS: StepDef[] = [
  { eyebrow: 'STEP 01', title: 'What calls you?', sub: 'Select all that resonate with your journey right now.', kind: 'multi' },
  { eyebrow: 'STEP 02', title: 'Where are you on your journey?', sub: 'We calibrate guidance to meet you there.', kind: 'list' },
  { eyebrow: 'STEP 03', title: 'What are you drawn to?', sub: 'Pick the practices you want more of.', kind: 'multi' },
  { eyebrow: 'STEP 04', title: 'How do you like to be guided?', sub: 'Your guide will speak in this voice.', kind: 'list' },
  { eyebrow: 'STEP 05', title: 'Daily reminder', sub: 'A quiet nudge to return to stillness.', kind: 'time' },
];

export function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: config, isLoading, isError, refetch } = useOnboardingConfig();
  const submit = useSubmitOnboarding();

  const step = useOnboardingStore((s) => s.step);
  const selectedGoals = useOnboardingStore((s) => s.selectedGoals);
  const selectedPractices = useOnboardingStore((s) => s.selectedPractices);
  const experienceLevelId = useOnboardingStore((s) => s.experienceLevelId);
  const guidanceStyleId = useOnboardingStore((s) => s.guidanceStyleId);
  const reminderOptionId = useOnboardingStore((s) => s.reminderOptionId);
  const toggleGoal = useOnboardingStore((s) => s.toggleGoal);
  const togglePractice = useOnboardingStore((s) => s.togglePractice);
  const setExperienceLevel = useOnboardingStore((s) => s.setExperienceLevel);
  const setGuidanceStyle = useOnboardingStore((s) => s.setGuidanceStyle);
  const setReminderOption = useOnboardingStore((s) => s.setReminderOption);
  const nextStep = useOnboardingStore((s) => s.nextStep);
  const prevStep = useOnboardingStore((s) => s.prevStep);
  const toAnswers = useOnboardingStore((s) => s.toAnswers);

  const total = STEP_DEFS.length;
  const isLast = step >= total - 1;

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !config)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load onboarding." onRetry={() => void refetch()} />
      </View>
    );

  const def = STEP_DEFS[step];

  const onBack = () => {
    if (step === 0) router.back();
    else prevStep();
  };

  const onContinue = () => {
    if (!isLast) {
      nextStep();
      return;
    }
    submit.mutate(toAnswers(), {
      onSuccess: (r) => {
        if (r.ok) router.replace('/(tabs)');
      },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />

      {/* gold radial wash behind the top */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -150,
          alignSelf: 'center',
          width: 440,
          height: 440,
          borderRadius: 220,
          backgroundColor: 'rgba(211,156,73,0.16)',
        }}
      />

      {/* top bar: back · progress · counter (no header divider) */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 24, paddingTop: insets.top + 12 }}>
        <Pressable
          onPress={onBack}
          style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <View style={{ flex: 1, height: 6, borderRadius: 999, backgroundColor: '#ece3d0', overflow: 'hidden' }}>
          <LinearGradient
            colors={gradients.gold.colors}
            locations={gradients.gold.locations}
            start={gradients.gold.start}
            end={gradients.gold.end}
            style={{ height: 6, width: `${((step + 1) / total) * 100}%`, borderRadius: 999 }}
          />
        </View>
        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>{step + 1}/{total}</Text>
      </View>

      <Rise key={step} duration={420} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 28, paddingBottom: 24 }}>
          <Animated.Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: GOLD, marginBottom: 8 }}>{def.eyebrow}</Animated.Text>
          <Animated.Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 32, lineHeight: 36, color: INK, marginBottom: 8 }}>{def.title}</Animated.Text>
          <Animated.Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: MUTE, marginBottom: 24 }}>{def.sub}</Animated.Text>

          <StepBody
            step={step}
            config={config}
            selectedGoals={selectedGoals}
            selectedPractices={selectedPractices}
            experienceLevelId={experienceLevelId}
            guidanceStyleId={guidanceStyleId}
            reminderOptionId={reminderOptionId}
            onToggleGoal={toggleGoal}
            onTogglePractice={togglePractice}
            onSetExperience={setExperienceLevel}
            onSetGuidance={setGuidanceStyle}
            onSetReminder={setReminderOption}
          />
        </ScrollView>
      </Rise>

      {/* footer CTA — gradient fade matching design */}
      <View style={{ paddingHorizontal: 24, paddingTop: 14, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient
          colors={['transparent', PAGE]}
          locations={[0, 0.26]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <GoldButton
          label={submit.isPending ? '…' : isLast ? 'Reveal my plan' : 'Continue'}
          onPress={onContinue}
          height={58}
        />
      </View>
    </View>
  );
}

function StepBody({
  step,
  config,
  selectedGoals,
  selectedPractices,
  experienceLevelId,
  guidanceStyleId,
  reminderOptionId,
  onToggleGoal,
  onTogglePractice,
  onSetExperience,
  onSetGuidance,
  onSetReminder,
}: {
  step: number;
  config: OnboardingConfig;
  selectedGoals: string[];
  selectedPractices: string[];
  experienceLevelId: string | null;
  guidanceStyleId: string | null;
  reminderOptionId: string | null;
  onToggleGoal: (id: string) => void;
  onTogglePractice: (id: string) => void;
  onSetExperience: (id: string) => void;
  onSetGuidance: (id: string) => void;
  onSetReminder: (id: string) => void;
}) {
  if (step === 0)
    return <ChipGrid items={config.goals} selected={selectedGoals} onToggle={onToggleGoal} />;
  if (step === 1)
    return (
      <ListCards
        items={config.experienceLevels}
        selectedId={experienceLevelId}
        onSelect={onSetExperience}
      />
    );
  if (step === 2)
    return <ChipGrid items={config.practices} selected={selectedPractices} onToggle={onTogglePractice} />;
  if (step === 3)
    return (
      <ListCards items={config.guidanceStyles} selectedId={guidanceStyleId} onSelect={onSetGuidance} />
    );
  return <TimeOptions items={config.reminderOptions} selectedId={reminderOptionId} onSelect={onSetReminder} />;
}

function ChipGrid({
  items,
  selected,
  onToggle,
}: {
  items: { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 8 }}>
      {items.map((o) => {
        const on = selected.includes(o.id);
        return (
          <Pressable
            key={o.id}
            onPress={() => onToggle(o.id)}
            style={[
              {
                paddingVertical: 12,
                paddingHorizontal: 18,
                borderRadius: 999,
                borderWidth: 1.5,
                borderColor: on ? GOLD : LINE,
                backgroundColor: on ? '#fdeccb' : CARD,
              },
              on ? { boxShadow: '0px 6px 16px rgba(184,134,47,0.18)' } : null,
            ]}
          >
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: on ? '#7a5410' : '#544c3c' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function ListCards({
  items,
  selectedId,
  onSelect,
}: {
  items: { id: string; icon: string; title: string; description: string }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <View style={{ gap: 12, paddingBottom: 8 }}>
      {items.map((o) => {
        const on = selectedId === o.id;
        return (
          <Pressable
            key={o.id}
            onPress={() => onSelect(o.id)}
            style={[
              {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                padding: 16,
                borderRadius: 18,
                borderWidth: 1.5,
                borderColor: on ? GOLD : LINE,
                backgroundColor: CARD,
              },
              on
                ? { boxShadow: '0px 10px 24px rgba(184,134,47,0.16)' }
                : { boxShadow: glow.warmSoft },
            ]}
          >
            {on ? (
              <LinearGradient
                colors={gradients.gold.colors}
                locations={gradients.gold.locations}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name={o.icon} size={22} color="#241804" />
              </LinearGradient>
            ) : (
              <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: '#f5eedd', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={o.icon} size={22} color={GOLD} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: INK }}>{o.title}</Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: MUTE, marginTop: 2 }}>{o.description}</Text>
            </View>
            {on ? <Icon name="Check" size={20} color={GOLD} strokeWidth={3} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function TimeOptions({
  items,
  selectedId,
  onSelect,
}: {
  items: { id: string; icon: string; label: string }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <View style={{ gap: 11, paddingBottom: 8 }}>
      {items.map((o) => {
        const on = selectedId === o.id;
        return (
          <Pressable
            key={o.id}
            onPress={() => onSelect(o.id)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 16,
              paddingHorizontal: 18,
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: on ? GOLD : LINE,
              backgroundColor: CARD,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon name={o.icon} size={19} color={on ? GOLD : MUTE} />
              <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>{o.label}</Text>
            </View>
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                borderWidth: 2,
                borderColor: on ? GOLD : '#d8cfba',
                backgroundColor: on ? GOLD : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {on ? <Icon name="Check" size={12} color="#fff" strokeWidth={3.5} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

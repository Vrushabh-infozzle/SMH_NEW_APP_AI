import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow } from '@starmagic/ui';
import { Icon, GoldButton, Starfield, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useCourse } from '../hooks/use-course';
import type { CourseModule } from '../../domain/entities/module';
import type { Lesson } from '../../domain/entities/lesson';
import type { CourseAccess } from '../../domain/entities/course';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function CourseDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const courseId = id ?? '';
  const { data, isLoading, isError, refetch } = useCourse(courseId);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/courses'));

  // First module open by default; the rest collapsed.
  const [openId, setOpenId] = useState<string | null>(null);

  const flatLessons = useMemo(
    () => (data?.modules ?? []).flatMap((m) => m.lessons),
    [data],
  );
  // "Continue" resumes at the first incomplete lesson, else the very first.
  const nextLesson = useMemo(
    () => flatLessons.find((l) => !l.completed) ?? flatLessons[0],
    [flatLessons],
  );

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this course." onRetry={() => void refetch()} />
      </View>
    );

  const { course, modules } = data;
  const initialOpen = openId ?? modules[0]?.id ?? null;
  const toggle = (mid: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
    setOpenId((cur) => ((cur ?? modules[0]?.id) === mid ? '__none__' : mid));
  };

  const openLesson = (lessonId: string) =>
    router.push(('/lesson?id=' + lessonId + '&courseId=' + courseId) as never);

  const pct = Math.round(course.progress * 100);
  const allDone = course.progress >= 1;
  const locked = course.locked;
  const ctaLabel = locked
    ? course.accessType === 'membership'
      ? 'Unlock with Infinity Membership'
      : course.price
        ? `Get this course · ${course.price}`
        : 'Unlock this course'
    : allDone
      ? 'Replay course'
      : pct > 0
        ? 'Continue learning'
        : 'Start course';
  const goUnlock = () => router.push('/plans' as never);
  const meta: Array<[string, string]> = locked
    ? [
        ['Lock', course.accessType === 'membership' ? 'Infinity Members' : 'Premium course'],
        ...(course.price ? [['Tag', course.price] as [string, string]] : []),
      ]
    : [
        ['PlayCircle', `${course.lessonCount} lessons`],
        ...(course.durationLabel ? [['Clock', course.durationLabel] as [string, string]] : []),
        ['TrendingUp', `${pct}% complete`],
      ];

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* FULL-BLEED COVER HERO → navy */}
        <View style={{ height: 420 }}>
          <Image source={{ uri: course.cover }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(26,18,6,0.42)', 'rgba(26,18,6,0)', 'rgba(26,18,6,0.66)', 'rgba(26,18,6,0.84)']}
            locations={[0, 0.34, 0.78, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Starfield density={20} width={390} height={420} style={{ opacity: 0.34 }} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8 }}>
            <Pressable onPress={goBack} style={glass}><Icon name="ChevronLeft" size={20} color="#fff" /></Pressable>
            <Pressable style={glass}><Icon name="Bookmark" size={19} color="#fff" /></Pressable>
          </View>

          <Rise duration={600} style={{ position: 'absolute', left: 22, right: 22, bottom: 44 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <View style={{ width: 22, height: 1, backgroundColor: '#f1cf9c' }} />
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 2, color: '#f0d6a3' }}>GUIDED COURSE</Text>
            </View>
            <Text style={{ fontFamily: fonts.serif, fontSize: 40, lineHeight: 39, color: '#fff' }}>{course.title}</Text>
            <View style={{ flexDirection: 'row', gap: 18, marginTop: 14 }}>
              {meta.map(([icon, label]) => (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name={icon} size={14} color="#f0d6a3" />
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{label}</Text>
                </View>
              ))}
            </View>
          </Rise>
        </View>

        {/* BODY SHEET */}
        <View style={{ marginTop: -24, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: PAGE, paddingHorizontal: 22, paddingTop: 28 }}>
          {/* PROGRESS (unlocked only) */}
          {!locked ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <View style={{ flex: 1, height: 6, borderRadius: 6, backgroundColor: LINE }}>
                <LinearGradient
                  colors={gradients.gold.colors}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={{ width: `${pct}%`, height: 6, borderRadius: 6 }}
                />
              </View>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: GOLD }}>{pct}%</Text>
            </View>
          ) : null}

          {course.description ? (
            <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 25, color: '#544c3c', marginBottom: 28 }}>
              {course.description}
            </Text>
          ) : null}

          {/* INSTRUCTOR */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 30 }}>
            <Image source={{ uri: course.cover }} style={{ width: 48, height: 48, borderRadius: 24 }} contentFit="cover" />
            <View>
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 1.4, color: '#9a9079' }}>YOUR INSTRUCTOR</Text>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 17, color: INK }}>{course.instructor}</Text>
            </View>
          </View>

          {locked ? (
            <Paywall message={course.lockedMessage} accessType={course.accessType} price={course.price} />
          ) : (
            <>
              {/* MODULES ACCORDION */}
              <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 1.8, color: GOLD, marginBottom: 14 }}>
                {modules.length} MODULES
              </Text>
              {modules.length === 0 ? (
                <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: MUTE }}>
                  Course content is being prepared — check back soon.
                </Text>
              ) : (
                <View style={{ gap: 12 }}>
                  {modules.map((m, i) => (
                    <ModuleAccordion
                      key={m.id}
                      module={m}
                      index={i}
                      open={initialOpen === m.id}
                      onToggle={() => toggle(m.id)}
                      onLesson={openLesson}
                    />
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* STICKY CONTINUE */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 18, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.38]} style={StyleSheet.absoluteFill} />
        <GoldButton
          label={ctaLabel}
          icon={locked ? 'Lock' : 'Play'}
          onPress={() => (locked ? goUnlock() : nextLesson && openLesson(nextLesson.id))}
          height={60}
        />
      </View>
    </View>
  );
}

function Paywall({ message, accessType, price }: { message: string; accessType: CourseAccess; price: string }) {
  const isMembership = accessType === 'membership';
  return (
    <View style={[{ borderRadius: 24, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, padding: 24, alignItems: 'center' }, shadow.sm]}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#fcf2dd', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="Lock" size={26} color={GOLD} />
      </View>
      <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 25, color: INK, marginTop: 16 }}>
        {isMembership ? 'For Infinity Members' : 'Premium course'}
      </Text>
      {price ? (
        <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 15, color: GOLD, marginTop: 4 }}>{price}</Text>
      ) : null}
      {message ? (
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: '#544c3c', textAlign: 'center', marginTop: 12 }}>
          {message}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 16 }}>
        <Icon name="Sparkles" size={13} color={GOLD} />
        <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 1, color: MUTE }}>
          {isMembership ? 'INCLUDED WITH INFINITY MEMBERSHIP' : 'ONE-TIME PURCHASE · LIFETIME ACCESS'}
        </Text>
      </View>
    </View>
  );
}

function ModuleAccordion({
  module,
  index,
  open,
  onToggle,
  onLesson,
}: {
  module: CourseModule;
  index: number;
  open: boolean;
  onToggle: () => void;
  onLesson: (lessonId: string) => void;
}) {
  const done = module.lessons.filter((l) => l.completed).length;
  return (
    <View style={[{ borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, overflow: 'hidden' }, shadow.sm]}>
      <Pressable onPress={onToggle} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 }}>
        <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: '#fcf2dd', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 13, color: GOLD }}>{String(index + 1).padStart(2, '0')}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>{module.title}</Text>
          <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 2 }}>
            {done}/{module.lessons.length} lessons
          </Text>
        </View>
        <Icon name={open ? 'ChevronUp' : 'ChevronDown'} size={18} color="#c4baa3" />
      </Pressable>

      {open ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <View style={{ height: 1, backgroundColor: LINE, marginBottom: 4 }} />
          {module.lessons.map((l, li) => (
            <LessonRow
              key={l.id}
              lesson={l}
              last={li === module.lessons.length - 1}
              onPress={() => onLesson(l.id)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function LessonRow({ lesson, last, onPress }: { lesson: Lesson; last: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, borderBottomWidth: last ? 0 : 1, borderBottomColor: LINE }}
    >
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: lesson.completed ? '#fcf2dd' : '#fff',
          borderWidth: 1,
          borderColor: lesson.completed ? '#f0d6a3' : LINE,
        }}
      >
        <Icon
          name={lesson.completed ? 'Check' : 'Play'}
          size={13}
          color={GOLD}
          fill={lesson.completed ? 'none' : GOLD}
        />
      </View>
      <Text style={{ flex: 1, fontFamily: 'HankenGrotesk_Medium', fontSize: 14, color: lesson.completed ? MUTE : INK }} numberOfLines={1}>
        {lesson.title}
      </Text>
      <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: '#9a9079' }}>{lesson.durationLabel}</Text>
    </Pressable>
  );
}

const glass = {
  width: 42,
  height: 42,
  borderRadius: 21,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.18)',
  backgroundColor: 'rgba(255,255,255,0.12)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

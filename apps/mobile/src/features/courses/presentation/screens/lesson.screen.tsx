import { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, shadow } from '@starmagic/ui';
import { Icon, GoldButton, LoadingView, ErrorView } from '@/shared/ui';
import { useLesson } from '../hooks/use-lesson';
import { useCourse } from '../hooks/use-course';
import { useCompleteLesson } from '../hooks/use-complete-lesson';
import type { Lesson } from '../../domain/entities/lesson';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const NAVY = '#06192c';

export function LessonScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id, courseId } = useLocalSearchParams<{ id?: string; courseId?: string }>();
  const lessonId = id ?? '';

  const { data: lesson, isLoading, isError, refetch } = useLesson(lessonId);
  // Parent course (when arriving from course-detail) lets us resolve the next lesson.
  const { data: course } = useCourse(courseId ?? '');
  const complete = useCompleteLesson(courseId);

  // expo-video: create a player from the lesson source; loop off for lessons.
  const player = useVideoPlayer(lesson?.videoUrl ?? null, (p) => {
    p.loop = false;
  });

  const flatLessons = useMemo(
    () => (course?.modules ?? []).flatMap((m) => m.lessons),
    [course],
  );
  const nextLesson = useMemo<Lesson | undefined>(() => {
    if (!flatLessons.length) return undefined;
    const idx = flatLessons.findIndex((l) => l.id === lessonId);
    return idx >= 0 ? flatLessons[idx + 1] : undefined;
  }, [flatLessons, lessonId]);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace('/courses');

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !lesson)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this lesson." onRetry={() => void refetch()} />
      </View>
    );

  const isDone = lesson.completed;

  const onComplete = () => {
    if (isDone) {
      goNext();
      return;
    }
    complete.mutate(lesson.id, {
      onSuccess: (r) => {
        if (r.ok) goNext();
      },
    });
  };

  const goNext = () => {
    if (nextLesson) {
      router.replace(('/lesson?id=' + nextLesson.id + '&courseId=' + (courseId ?? '')) as never);
    } else {
      goBack();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* VIDEO STAGE */}
        <View style={{ height: 280, backgroundColor: NAVY }}>
          <VideoView
            player={player}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            nativeControls
            fullscreenOptions={{ enable: true, orientation: 'landscape' }}
            allowsPictureInPicture
          />
          {/* top scrim + back */}
          <LinearGradient
            colors={['rgba(6,25,44,0.6)', 'rgba(6,25,44,0)']}
            locations={[0, 1]}
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 96 }}
          />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable onPress={goBack} style={glass}><Icon name="ChevronLeft" size={20} color="#fff" /></Pressable>
          </View>
        </View>

        {/* BODY */}
        <View style={{ paddingHorizontal: 24, paddingTop: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ alignSelf: 'flex-start', backgroundColor: '#fcf2dd', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 0.6, color: GOLD }}>LESSON · VIDEO</Text>
            </View>
            {isDone ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Icon name="CircleCheck" size={15} color={GOLD} />
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: GOLD }}>Completed</Text>
              </View>
            ) : null}
          </View>

          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 32, color: INK, marginTop: 12 }}>{lesson.title}</Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <Icon name="Clock" size={14} color={GOLD} />
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 13, color: MUTE }}>{lesson.durationLabel}</Text>
          </View>

          {/* NEXT LESSON CARD */}
          {nextLesson ? (
            <>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 20, color: INK, marginTop: 30, marginBottom: 12 }}>Up next</Text>
              <Pressable
                onPress={() => router.replace(('/lesson?id=' + nextLesson.id + '&courseId=' + (courseId ?? '')) as never)}
                style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }, shadow.sm]}
              >
                <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="Play" size={18} color={GOLD} fill={GOLD} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }} numberOfLines={1}>{nextLesson.title}</Text>
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 2 }}>{nextLesson.durationLabel}</Text>
                </View>
                <Icon name="ChevronRight" size={18} color="#c4baa3" />
              </Pressable>
            </>
          ) : (
            <View style={{ marginTop: 30, padding: 18, borderRadius: 20, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon name="Sparkles" size={18} color={GOLD} />
              <Text style={{ flex: 1, fontFamily: fonts.sans, fontSize: 13.5, color: '#5b5345' }}>
                This is the final lesson — complete it to finish the course.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* STICKY CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 18, paddingBottom: insets.bottom + 18 }}>
        <LinearGradient colors={['rgba(250,246,236,0)', PAGE]} locations={[0, 0.38]} style={StyleSheet.absoluteFill} />
        <GoldButton
          label={isDone ? (nextLesson ? 'Next lesson' : 'Back to course') : nextLesson ? 'Mark complete & continue' : 'Mark complete'}
          icon={isDone ? (nextLesson ? 'ArrowRight' : 'Check') : 'Check'}
          onPress={onComplete}
          height={56}
        />
      </View>
    </View>
  );
}

const glass = {
  width: 42,
  height: 42,
  borderRadius: 21,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.28)',
  backgroundColor: 'rgba(255,255,255,0.16)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

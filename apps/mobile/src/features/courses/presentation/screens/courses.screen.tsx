import { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useCourses } from '../hooks/use-courses';
import type { Course } from '../../domain/entities/course';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

/** What to show in place of progress when a course is gated. */
function accessLabel(c: Course): string {
  if (c.accessType === 'membership') return 'Infinity Members';
  if (c.accessType === 'purchase') return c.price || 'Premium';
  return 'Open';
}

export function CoursesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useCourses();

  const list = data ?? [];
  // The most-progressed unfinished *unlocked* course headlines the hero; else the first open one.
  const featured = useMemo(() => {
    const started = list.filter((c) => !c.locked && c.progress > 0 && c.progress < 1);
    if (started.length) return [...started].sort((a, b) => b.progress - a.progress)[0];
    return list.find((c) => !c.locked) ?? list[0];
  }, [list]);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load your courses." onRetry={() => void refetch()} />
      </View>
    );

  const open = (id: string) => router.push(('/course-detail?id=' + id) as never);

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 12 }}>
          <Rise duration={500}>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 2, color: GOLD }}>DIGITAL COURSES</Text>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 38, color: INK, marginTop: 6 }}>Courses</Text>
          </Rise>

          {/* FEATURED — editorial hero of the lead course */}
          {featured ? (
            <Pressable
              onPress={() => open(featured.id)}
              style={[{ marginTop: 22, height: 230, borderRadius: 28, overflow: 'hidden' }, shadow.md]}
            >
              <Image source={{ uri: featured.cover }} style={StyleSheet.absoluteFill} contentFit="cover" />
              <LinearGradient
                colors={['rgba(26,18,6,0.15)', 'rgba(26,18,6,0)', 'rgba(26,18,6,0.86)']}
                locations={[0, 0.4, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ position: 'absolute', left: 20, right: 20, bottom: 18 }}>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 10, letterSpacing: 1.8, color: '#f0d6a3' }}>
                  {featured.locked
                    ? featured.accessType === 'membership'
                      ? 'INFINITY MEMBERSHIP'
                      : 'PREMIUM COURSE'
                    : featured.progress > 0
                      ? 'CONTINUE LEARNING'
                      : 'START HERE'}
                </Text>
                <Text style={{ fontFamily: fonts.serif, fontSize: 28, lineHeight: 29, color: '#fff', marginTop: 6 }}>{featured.title}</Text>
                <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: 'rgba(255,255,255,0.72)', marginTop: 6 }}>
                  {featured.instructor}
                  {featured.locked ? '' : ` · ${featured.lessonCount} lessons`}
                </Text>
                {featured.locked ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 }}>
                      <Icon name="Lock" size={12} color="#f0d6a3" />
                      <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: '#f0d6a3' }}>{accessLabel(featured)}</Text>
                    </View>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 14 }}>
                    <View style={{ flex: 1, height: 4, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)' }}>
                      <LinearGradient
                        colors={gradients.gold.colors}
                        start={gradients.gold.start}
                        end={gradients.gold.end}
                        style={{ width: `${Math.round(featured.progress * 100)}%`, height: 4, borderRadius: 4 }}
                      />
                    </View>
                    <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: '#f0d6a3' }}>{Math.round(featured.progress * 100)}%</Text>
                  </View>
                )}
              </View>
            </Pressable>
          ) : null}

          {/* LIST HEADER */}
          <View style={{ marginTop: 28, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 22, color: INK }}>All courses</Text>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: MUTE }}>{list.length} courses</Text>
          </View>
        </View>

        {/* EDITORIAL LIST */}
        {list.length === 0 ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyView message="No courses available yet." />
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, marginTop: 16, gap: 16 }}>
            {list.map((c, i) => (
              <Rise key={c.id} delay={60 + i * 40} duration={420}>
                <CourseRow course={c} onPress={() => open(c.id)} />
              </Rise>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function CourseRow({ course, onPress }: { course: Course; onPress: () => void }) {
  const pct = Math.round(course.progress * 100);
  const done = course.progress >= 1;
  const locked = course.locked;
  return (
    <Pressable
      onPress={onPress}
      style={[{ flexDirection: 'row', gap: 16, padding: 12, borderRadius: 24, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }, shadow.sm]}
    >
      <View style={{ width: 96, height: 116, borderRadius: 18, overflow: 'hidden' }}>
        <Image source={{ uri: course.cover }} style={StyleSheet.absoluteFill} contentFit="cover" />
        {locked ? (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(26,18,6,0.42)', alignItems: 'center', justifyContent: 'center' }]}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="Lock" size={15} color={GOLD} />
            </View>
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1, paddingVertical: 4, paddingRight: 4 }}>
        <Text style={{ fontFamily: fonts.grotesk, fontSize: 10, letterSpacing: 1.4, color: GOLD }}>
          {locked
            ? course.accessType === 'membership'
              ? 'INFINITY MEMBERSHIP'
              : 'PREMIUM COURSE'
            : `${course.lessonCount} LESSONS${course.durationLabel ? ` · ${course.durationLabel}` : ''}`}
        </Text>
        <Text style={{ fontFamily: fonts.serif, fontSize: 21, lineHeight: 23, color: INK, marginTop: 5 }} numberOfLines={2}>
          {course.title}
        </Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 12.5, color: MUTE, marginTop: 4 }} numberOfLines={1}>
          {course.instructor}
        </Text>

        {locked ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 'auto', paddingTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fcf2dd', paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 }}>
              <Icon name="Lock" size={11} color={GOLD} />
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: GOLD }}>{accessLabel(course)}</Text>
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 'auto', paddingTop: 12 }}>
            <View style={{ flex: 1, height: 4, borderRadius: 4, backgroundColor: LINE }}>
              <LinearGradient
                colors={gradients.gold.colors}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{ width: `${pct}%`, height: 4, borderRadius: 4 }}
              />
            </View>
            {done ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="CircleCheck" size={14} color={GOLD} />
                <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: GOLD }}>Done</Text>
              </View>
            ) : (
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: pct > 0 ? GOLD : MUTE }}>
                {pct > 0 ? `${pct}%` : 'New'}
              </Text>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

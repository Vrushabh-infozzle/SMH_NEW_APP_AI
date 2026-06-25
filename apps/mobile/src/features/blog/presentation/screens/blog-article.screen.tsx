import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@starmagic/ui';
import { Icon, KenBurnsImage, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useBlogPost } from '../hooks/use-blog-post';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function BlogArticleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const postId = id ?? '';
  const { data, isLoading, isError, refetch } = useBlogPost(postId);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/blog'));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this article." onRetry={() => void refetch()} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {/* HERO */}
        <View style={{ height: 300 }}>
          <KenBurnsImage source={{ uri: data.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(20,12,2,0.34)', 'rgba(20,12,2,0)', PAGE]}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable onPress={goBack} style={glass}><Icon name="ChevronLeft" size={20} color="#fff" /></Pressable>
            <Pressable style={glass}><Icon name="Bookmark" size={18} color="#fff" /></Pressable>
          </View>
        </View>

        {/* BODY */}
        <View style={{ paddingHorizontal: 26, marginTop: -6 }}>
          {/* category · readTime pill */}
          <Rise duration={600} delay={120} style={{ alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#fcf2dd', marginBottom: 14 }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 1.2, color: GOLD }}>
              {data.category.toUpperCase()} · {data.readTime.toUpperCase()}
            </Text>
          </Rise>

          {/* title — InstrumentSerif: rely on natural font metrics (no clipped lineHeight) */}
          <Animated.Text
            style={{ fontFamily: fonts.serif, fontSize: 32, lineHeight: 38, color: INK, includeFontPadding: true }}
          >
            {data.title}
          </Animated.Text>

          {/* AUTHOR */}
          <Rise duration={600} delay={300} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 18, paddingBottom: 18, marginTop: 6, borderBottomWidth: 1, borderBottomColor: LINE }}>
            <Image source={{ uri: data.author.avatar }} style={{ width: 38, height: 38, borderRadius: 19 }} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK }}>{data.author.name}</Text>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 1 }}>{data.author.role}</Text>
            </View>
          </Rise>

          {/* PARAGRAPHS */}
          {data.body.map((para: string, i: number) => (
            <Text key={i} style={{ fontFamily: fonts.sans, fontSize: 16, lineHeight: 28, color: '#3f3a30', marginTop: 18 }}>
              {para}
            </Text>
          ))}

          {/* ACTIONS */}
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 28 }}>
            <Pressable style={actionBtn}>
              <Icon name="Share2" size={17} color={INK} />
              <Text style={actionLabel}>Share</Text>
            </Pressable>
            <Pressable style={actionBtn}>
              <Icon name="Bookmark" size={17} color={INK} />
              <Text style={actionLabel}>Save</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const glass = {
  width: 42, height: 42, borderRadius: 21,
  borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', backgroundColor: 'rgba(255,255,255,0.16)',
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

const actionBtn = {
  flex: 1, height: 50, borderRadius: 14,
  flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 9,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
};

const actionLabel = { fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK };

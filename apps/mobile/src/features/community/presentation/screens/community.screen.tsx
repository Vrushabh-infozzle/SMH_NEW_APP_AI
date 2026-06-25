import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useStories } from '../hooks/use-stories';
import { useFeed } from '../hooks/use-feed';
import { useLikePost } from '../hooks/use-like-post';
import type { Story } from '../../domain/entities/story';
import type { Post } from '../../domain/entities/post';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function CommunityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const stories = useStories();
  const feed = useFeed();
  const like = useLikePost();

  if (feed.isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (feed.isError || !feed.data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load the Circle." onRetry={() => void feed.refetch()} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {/* HEADER */}
        <View style={{ paddingHorizontal: 22, paddingTop: insets.top + 12 }}>
          <Rise
            duration={500}
            style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}
          >
            <View>
              <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: GOLD }}>THE CIRCLE</Text>
              <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 38, color: INK, marginTop: 6 }}>Community</Text>
            </View>
            <Pressable onPress={() => router.push('/thread/create?mode=create')}>
              {/* shadow wrapper (unclipped gold glow) → clip wrapper */}
              <View style={[{ borderRadius: 22, backgroundColor: '#d39c49' }, { boxShadow: '0px 8px 20px rgba(184,134,47,0.4)' }]}>
                <View style={{ width: 44, height: 44, borderRadius: 22, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Icon name="Plus" size={20} color="#241804" />
                  </LinearGradient>
                </View>
              </View>
            </Pressable>
          </Rise>

          {/* STORIES STRIP */}
          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -22, marginTop: 22 }}
            contentContainerStyle={{ gap: 16, paddingHorizontal: 22, paddingBottom: 4 }}
          >
            {/* "You" — add a story */}
            <Pressable onPress={() => router.push('/thread/create?mode=create')} style={{ alignItems: 'center' }}>
              <View style={{ width: 60, height: 60, borderRadius: 30, padding: 2, backgroundColor: '#e3dac6' }}>
                <View
                  style={{
                    flex: 1,
                    borderRadius: 28,
                    backgroundColor: CARD,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 2,
                    borderColor: PAGE,
                  }}
                >
                  <Icon name="Plus" size={20} color={GOLD} />
                </View>
              </View>
              <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 6 }}>You</Text>
            </Pressable>

            {(stories.data ?? []).map((s) => (
              <StoryBubble key={s.id} story={s} />
            ))}
          </Animated.ScrollView>
        </View>

        {/* FEED */}
        {feed.data.length === 0 ? (
          <View style={{ paddingTop: 48 }}>
            <EmptyView message="No posts in the Circle yet. Be the first to share." />
          </View>
        ) : (
          <View style={{ marginTop: 24, paddingHorizontal: 22, gap: 16 }}>
            {feed.data.map((p, i) => (
              <Rise key={p.id} duration={500} delay={240 + i * 90}>
                <PostCard
                  post={p}
                  onOpen={() => router.push('/thread/' + p.id)}
                  onComment={() => router.push('/thread/' + p.id + '?mode=comments')}
                  onLike={() => like.mutate(p.id)}
                />
              </Rise>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StoryBubble({ story }: { story: Story }) {
  return (
    <View style={{ alignItems: 'center' }}>
      {story.viewed ? (
        <View style={{ width: 60, height: 60, borderRadius: 30, padding: 2, backgroundColor: '#e3dac6' }}>
          <Image source={{ uri: story.avatar }} style={styles.storyImg} contentFit="cover" />
        </View>
      ) : (
        <LinearGradient
          colors={gradients.gold.colors}
          locations={gradients.gold.locations}
          start={gradients.gold.start}
          end={gradients.gold.end}
          style={{ width: 60, height: 60, borderRadius: 30, padding: 2 }}
        >
          <Image source={{ uri: story.avatar }} style={styles.storyImg} contentFit="cover" />
        </LinearGradient>
      )}
      <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 6 }}>{story.name}</Text>
    </View>
  );
}

function PostCard({
  post,
  onOpen,
  onComment,
  onLike,
}: {
  post: Post;
  onOpen: () => void;
  onComment: () => void;
  onLike: () => void;
}) {
  return (
    <View style={[{ backgroundColor: CARD, borderRadius: 22, borderWidth: 1, borderColor: LINE, padding: 16 }, { boxShadow: glow.warmSoft }]}>
      {/* author row */}
      <Pressable onPress={onOpen} style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
        <Image source={{ uri: post.author.avatar }} style={{ width: 42, height: 42, borderRadius: 21 }} contentFit="cover" />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{post.author.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 1 }}>
            <Text
              style={{
                fontFamily: 'HankenGrotesk_SemiBold',
                fontSize: 10,
                color: GOLD,
                backgroundColor: '#fcf3e0',
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              {post.tag}
            </Text>
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE }}>· {post.timeAgo}</Text>
          </View>
        </View>
        <Icon name="MoreHorizontal" size={20} color="#c4baa3" />
      </Pressable>

      {/* body */}
      <Pressable onPress={onOpen}>
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: '#3f3a30', marginTop: 12 }}>{post.text}</Text>
        {post.image ? (
          <View style={{ marginTop: 12, height: 170, borderRadius: 16, overflow: 'hidden' }}>
            <Image source={{ uri: post.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
          </View>
        ) : null}
      </Pressable>

      {/* actions */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 22,
          marginTop: 14,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: LINE,
        }}
      >
        <Pressable onPress={onLike} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Icon name="Heart" size={17} color={GOLD} fill={post.liked ? GOLD : 'transparent'} />
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: '#5a5240' }}>{post.likes}</Text>
        </Pressable>
        <Pressable onPress={onComment} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Icon name="MessageCircle" size={17} color="#5a5240" />
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: '#5a5240' }}>{post.comments}</Text>
        </Pressable>
        <View style={{ marginLeft: 'auto' }}>
          <Pressable hitSlop={8}>
            <Icon name="Share2" size={17} color="#5a5240" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  storyImg: { width: '100%', height: '100%', borderRadius: 28, borderWidth: 2, borderColor: PAGE },
});

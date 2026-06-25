import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, glow, shadow } from '@starmagic/ui';
import { Icon, KenBurnsImage, LoadingView, EmptyView, ErrorView, Rise } from '@/shared/ui';
import { useBlogPosts } from '../hooks/use-blog-posts';
import type { BlogPost } from '../../domain/entities/blog-post';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function BlogScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useBlogPosts();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));
  const openPost = (id: string) => router.push('/blog/' + id);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load the blog." onRetry={() => void refetch()} />
      </View>
    );

  const featured = data.find((p: BlogPost) => p.featured) ?? data[0];
  const rest = data.filter((p: BlogPost) => p.id !== featured?.id);

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {/* TOP BAR */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8 }}>
          <Pressable onPress={goBack} style={iconBtn}><Icon name="ChevronLeft" size={19} color={INK} /></Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Blog</Text>
          <Pressable style={iconBtn}><Icon name="Search" size={18} color={INK} /></Pressable>
        </View>

        {data.length === 0 ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyView message="No stories published yet." />
          </View>
        ) : (
          <View style={{ paddingHorizontal: 22, marginTop: 18 }}>
            {/* FEATURED CARD */}
            {featured ? (
              <Rise duration={500} delay={80}>
                <Pressable onPress={() => openPost(featured.id)} style={[{ borderRadius: 26, backgroundColor: '#d39c49' }, { boxShadow: glow.goldSoft }]}>
                  <View style={{ height: 220, borderRadius: 26, overflow: 'hidden', backgroundColor: CARD }}>
                    <KenBurnsImage source={{ uri: featured.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <LinearGradient
                      colors={['rgba(20,12,2,0)', 'rgba(20,12,2,0.78)']}
                      locations={[0.3, 1]}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={{ position: 'absolute', left: 18, right: 18, bottom: 18 }}>
                      <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.92)', marginBottom: 10 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 1.4, color: GOLD }}>FEATURED</Text>
                      </View>
                      <Text style={{ fontFamily: fonts.serif, fontSize: 23, color: '#fff' }}>{featured.title}</Text>
                    </View>
                  </View>
                </Pressable>
              </Rise>
            ) : null}

            {/* REST OF POSTS */}
            <View style={{ gap: 14, marginTop: 18 }}>
              {rest.map((p: BlogPost, i: number) => (
                <Rise key={p.id} duration={500} delay={160 + i * 90}>
                  <Pressable onPress={() => openPost(p.id)} style={[{ borderRadius: 20, backgroundColor: CARD }, shadow.sm]}>
                    <View style={{ flexDirection: 'row', gap: 13, padding: 12, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE }}>
                      <View style={{ width: 92, height: 92, borderRadius: 16, overflow: 'hidden', backgroundColor: '#f1ead9' }}>
                        <Image source={{ uri: p.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                      </View>
                      <View style={{ flex: 1, justifyContent: 'center' }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, letterSpacing: 1.2, color: GOLD }}>{p.category.toUpperCase()}</Text>
                        <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK, marginTop: 5 }} numberOfLines={2}>{p.title}</Text>
                        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 6 }}>{p.readTime}</Text>
                      </View>
                    </View>
                  </Pressable>
                </Rise>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const iconBtn = {
  width: 44, height: 44, borderRadius: 22,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

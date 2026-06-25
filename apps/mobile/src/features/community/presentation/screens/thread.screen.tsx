import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import Animated, { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow, glow } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView } from '@/shared/ui';
import { useThread } from '../hooks/use-thread';
import { useAddComment } from '../hooks/use-add-comment';
import { useLikePost } from '../hooks/use-like-post';
import { useReportPost } from '../hooks/use-report-post';
import type { Comment } from '../../domain/entities/comment';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';
const REASONS = ['Nudity', 'Offensive language', 'Spam', 'Someone else', 'Other'] as const;

export function CommunityThreadScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboard = useAnimatedKeyboard();
  // Edge-to-edge: window doesn't auto-resize for the IME → lift the composer ourselves.
  const fillStyle = useAnimatedStyle(() => ({
    flex: 1,
    paddingBottom: Math.max(keyboard.height.value, insets.bottom),
  }));
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const postId = String(id ?? '');

  const thread = useThread(postId);
  const addComment = useAddComment(postId);
  const like = useLikePost();
  const report = useReportPost();

  const [draft, setDraft] = useState('');
  const [sheetOpen, setSheetOpen] = useState(mode === 'report');
  const [reason, setReason] = useState(0);
  const [detail, setDetail] = useState('');

  // Open the report/block sheet when arriving with ?mode=report.
  useEffect(() => {
    if (mode === 'report') setSheetOpen(true);
  }, [mode]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/community'));

  const onSend = () => {
    const text = draft.trim();
    if (!text || addComment.isPending) return;
    addComment.mutate(text, { onSuccess: (r) => r.ok && setDraft('') });
  };

  const onSubmitReport = () => {
    if (report.isPending) return;
    report.mutate(postId, { onSuccess: () => setSheetOpen(false) });
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />

      {/* TOP BAR */}
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingBottom: 6,
          paddingHorizontal: 22,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable onPress={goBack} style={iconBtn}>
          <Icon name="ChevronLeft" size={19} color={INK} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>
          Comments
        </Text>
        <Pressable onPress={() => setSheetOpen(true)} style={iconBtn}>
          <Icon name="Flag" size={16} color={MUTE} />
        </Pressable>
      </View>

      {thread.isLoading ? (
        <LoadingView />
      ) : thread.isError || !thread.data ? (
        <ErrorView message="Couldn't load this thread." onRetry={() => void thread.refetch()} />
      ) : (
        <Animated.View style={fillStyle}>
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 22, paddingTop: 14 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* ORIGINAL POST */}
            <View style={{ paddingVertical: 16, paddingHorizontal: 17, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, marginBottom: 18, boxShadow: '0px 6px 16px rgba(120,90,30,0.05)' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
                <Image source={{ uri: thread.data.post.author.avatar }} style={{ width: 40, height: 40, borderRadius: 20 }} contentFit="cover" />
                <View>
                  <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: INK }}>{thread.data.post.author.name}</Text>
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE, marginTop: 1 }}>
                    {thread.data.post.tag} · {thread.data.post.timeAgo}
                  </Text>
                </View>
              </View>
              <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 25, color: '#3f3a30', marginTop: 13 }}>
                {thread.data.post.text}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 22, marginTop: 14 }}>
                <Pressable onPress={() => like.mutate(postId)} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="Heart" size={16} color={GOLD} fill={thread.data.post.liked ? GOLD : 'transparent'} />
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: '#5a5240' }}>{thread.data.post.likes}</Text>
                </Pressable>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="MessageCircle" size={16} color="#5a5240" />
                  <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: '#5a5240' }}>{thread.data.post.comments}</Text>
                </View>
              </View>
            </View>

            {/* REPLIES */}
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 0.6, color: MUTE, marginBottom: 14 }}>
              {thread.data.comments.length} REPLIES
            </Text>
            <View style={{ gap: 18 }}>
              {thread.data.comments.map((c) => (
                <CommentRow key={c.id} comment={c} />
              ))}
            </View>
          </ScrollView>

          {/* COMPOSER — pinned bottom */}
          <View
            style={{
              paddingTop: 12,
              paddingBottom: 12,
              paddingHorizontal: 18,
              backgroundColor: CARD,
              borderTopWidth: 1,
              borderTopColor: LINE,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Type your thoughts here..."
              placeholderTextColor="#b6ad99"
              onSubmitEditing={onSend}
              returnKeyType="send"
              style={{
                flex: 1,
                height: 48,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: LINE,
                backgroundColor: PAGE,
                paddingHorizontal: 18,
                fontFamily: 'HankenGrotesk_Medium',
                fontSize: 14,
                color: INK,
              }}
            />
            <Pressable onPress={onSend}>
              {/* shadow wrapper (unclipped gold glow) → clip wrapper */}
              <View style={[{ borderRadius: 24, backgroundColor: '#d39c49' }, { boxShadow: glow.goldSoft }]}>
                <View style={{ width: 48, height: 48, borderRadius: 24, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
                  >
                    {addComment.isPending ? (
                      <ActivityIndicator color="#241804" size="small" />
                    ) : (
                      <Icon name="Send" size={19} color="#241804" />
                    )}
                  </LinearGradient>
                </View>
              </View>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {/* REPORT / BLOCK SHEET */}
      <ReportSheet
        open={sheetOpen}
        reason={reason}
        detail={detail}
        submitting={report.isPending}
        onReason={setReason}
        onDetail={setDetail}
        onClose={() => setSheetOpen(false)}
        onSubmit={onSubmitReport}
        onBlock={() => {
          report.mutate(postId, { onSuccess: () => { setSheetOpen(false); goBack(); } });
        }}
      />
    </View>
  );
}

function CommentRow({ comment }: { comment: Comment }) {
  return (
    <View style={{ flexDirection: 'row', gap: 11 }}>
      <Image source={{ uri: comment.author.avatar }} style={{ width: 36, height: 36, borderRadius: 18 }} contentFit="cover" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View
          style={{
            paddingVertical: 11,
            paddingHorizontal: 14,
            borderRadius: 16,
            borderTopLeftRadius: 4,
            backgroundColor: CARD,
            borderWidth: 1,
            borderColor: LINE,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: INK }}>{comment.author.name}</Text>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE }}>{comment.timeAgo}</Text>
          </View>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: '#3f3a30', marginTop: 5 }}>{comment.text}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 18, marginTop: 7, marginLeft: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Icon name="Heart" size={13} color={MUTE} />
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE }}>{comment.likes}</Text>
          </View>
          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, color: MUTE }}>Reply</Text>
        </View>
      </View>
    </View>
  );
}

function ReportSheet({
  open,
  reason,
  detail,
  submitting,
  onReason,
  onDetail,
  onClose,
  onSubmit,
  onBlock,
}: {
  open: boolean;
  reason: number;
  detail: string;
  submitting: boolean;
  onReason: (i: number) => void;
  onDetail: (t: string) => void;
  onClose: () => void;
  onSubmit: () => void;
  onBlock: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(4,26,45,0.45)' }} />
      <View
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: PAGE,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingTop: 10,
            paddingHorizontal: 24,
            paddingBottom: insets.bottom + 20,
          },
          shadow.lg,
        ]}
      >
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#e0d6c2', marginBottom: 16 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 18, color: INK }}>Report post</Text>
          <Pressable onPress={onClose} style={iconBtn} hitSlop={8}>
            <Icon name="X" size={18} color={MUTE} />
          </Pressable>
        </View>
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginBottom: 18 }}>
          Help us keep the community safe. Why are you reporting this post?
        </Text>

        <View style={{ gap: 10 }}>
          {REASONS.map((r, i) => {
            const on = reason === i;
            return (
              <Pressable
                key={r}
                onPress={() => onReason(i)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 15,
                  paddingHorizontal: 16,
                  borderRadius: 16,
                  backgroundColor: CARD,
                  borderWidth: 1.5,
                  borderColor: on ? GOLD : LINE,
                }}
              >
                <Text style={{ fontFamily: 'HankenGrotesk_Medium', fontSize: 14, color: INK }}>{r}</Text>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: 2,
                    borderColor: on ? GOLD : '#d8cfba',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {on ? <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: GOLD }} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, letterSpacing: 0.48, color: MUTE, marginTop: 18, marginBottom: 7 }}>
          ADDITIONAL COMMENT
        </Text>
        <TextInput
          value={detail}
          onChangeText={onDetail}
          placeholder="Add any details..."
          placeholderTextColor="#b6ad99"
          multiline
          style={{
            height: 96,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: LINE,
            backgroundColor: CARD,
            paddingHorizontal: 16,
            paddingTop: 14,
            fontFamily: 'HankenGrotesk_Medium',
            fontSize: 15,
            lineHeight: 22,
            color: INK,
            textAlignVertical: 'top',
          }}
        />

        <Pressable onPress={onSubmit} style={{ marginTop: 16 }}>
          {/* shadow wrapper (unclipped gold glow) → clip wrapper */}
          <View style={[{ borderRadius: 16, backgroundColor: '#d39c49' }, { boxShadow: glow.goldSoft }]}>
            <View style={{ height: 56, borderRadius: 16, overflow: 'hidden' }}>
              <LinearGradient
                colors={gradients.gold.colors}
                locations={gradients.gold.locations}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
              >
                {submitting ? (
                  <ActivityIndicator color="#241804" />
                ) : (
                  <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: '#241804' }}>Submit report</Text>
                )}
              </LinearGradient>
            </View>
          </View>
        </Pressable>

        {/* BLOCK */}
        <Pressable
          onPress={onBlock}
          style={{
            marginTop: 10,
            height: 52,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: '#eccfc6',
            backgroundColor: '#fdf3f0',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Icon name="UserX" size={17} color="#c0563f" />
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 14, color: '#c0563f' }}>Block this person</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const iconBtn = {
  width: 42,
  height: 42,
  borderRadius: 21,
  backgroundColor: CARD,
  borderWidth: 1,
  borderColor: LINE,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  useAnimatedKeyboard,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow, radius } from '@starmagic/ui';
import { Icon, Rise } from '@/shared/ui';
import { useAiStore } from '../stores/ai.store';
import type { Message } from '../../domain/entities/message';

// White & gold (ivory) — matches AIGuidePremium.
const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

const SUGGESTIONS = [
  'Help me find a practice for tonight',
  'I feel anxious — what should I do?',
  'Recommend a 10-minute morning ritual',
];

export function AIGuideScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboard = useAnimatedKeyboard();
  const { messages, coins, sending, send } = useAiStore();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  // Edge-to-edge: the window no longer auto-resizes for the IME, so lift the content
  // by the keyboard height (falling back to the nav-bar inset when it's hidden).
  const fillStyle = useAnimatedStyle(() => ({
    flex: 1,
    paddingBottom: Math.max(keyboard.height.value, insets.bottom),
  }));

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [messages]);

  const submit = (text: string) => {
    if (!text.trim() || sending || coins <= 0) return;
    send(text);
    setDraft('');
  };
  const outOfCoins = coins <= 0;

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <Animated.View style={fillStyle}>
        {/* HEADER */}
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} style={iconBtn}>
            <Icon name="ChevronLeft" size={19} color={INK} />
          </Pressable>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ borderRadius: 20, boxShadow: '0px 4px 12px rgba(120,90,30,0.18)' }}>
              <LinearGradient
                colors={gradients.gold.colors}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' }}
              >
                <Icon name="Sparkles" size={18} color="#241804" />
              </LinearGradient>
            </View>
            <View>
              <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>The Seer</Text>
              <View style={{ alignSelf: 'flex-start', marginTop: 3, borderRadius: 999, overflow: 'hidden' }}>
                <LinearGradient
                  colors={gradients.gold.colors}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 2, paddingHorizontal: 9 }}
                >
                  <Icon name="Sparkles" size={11} color="#241804" />
                  <Text style={{ fontFamily: 'SpaceGrotesk_Bold', fontSize: 10, color: '#241804' }}>Tokens {coins.toLocaleString()}</Text>
                </LinearGradient>
              </View>
            </View>
          </View>

          <Pressable onPress={() => router.push('/notifications')} style={iconBtn}>
            <Icon name="Bell" size={18} color={INK} />
          </Pressable>
        </View>

        {/* THREAD */}
        <ScrollView ref={scrollRef} style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 18 }} keyboardShouldPersistTaps="handled">
          <Rise duration={600} style={{ alignItems: 'center', paddingTop: 18, paddingBottom: 6 }}>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 30, lineHeight: 45, color: INK, textAlign: 'center' }}>Hello, I'm The Seer</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: MUTE, marginTop: 8 }}>Your smart guide to stillness.</Text>
          </Rise>

          <View style={{ gap: 10, marginTop: 18 }}>
            {SUGGESTIONS.map((s, i) => (
              <Rise key={s} delay={120 + i * 80} duration={500}>
                <Pressable
                  onPress={() => submit(s)}
                  disabled={sending || outOfCoins}
                  style={({ pressed }) => [
                    { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 13, paddingHorizontal: 16, borderRadius: 16, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, opacity: sending || outOfCoins ? 0.5 : pressed ? 0.85 : 1, boxShadow: glow.warmSoft },
                  ]}
                >
                  <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="Sparkle" size={15} color={GOLD} />
                  </View>
                  <Text style={{ flex: 1, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: INK }}>{s}</Text>
                </Pressable>
              </Rise>
            ))}
          </View>

          {messages.map((m) => <Bubble key={m.id} message={m} />)}
        </ScrollView>

        {/* COMPOSER */}
        <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12 }}>
          {outOfCoins ? (
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: GOLD, textAlign: 'center', marginBottom: 8 }}>
              You're out of tokens. Recharge to keep talking with The Seer.
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 18, paddingRight: 7, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, boxShadow: glow.warm }}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Type your thoughts here…"
              placeholderTextColor="#b6ad99"
              editable={!outOfCoins}
              onSubmitEditing={() => submit(draft)}
              returnKeyType="send"
              style={{ flex: 1, fontFamily: fonts.sans, fontSize: 13.5, color: INK, paddingVertical: 6 }}
            />
            <Pressable onPress={() => submit(draft)} disabled={!draft.trim() || sending || outOfCoins} style={{ opacity: !draft.trim() || sending || outOfCoins ? 0.5 : 1 }}>
              <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={[{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}>
                <Icon name="ArrowUp" size={18} color="#241804" />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

function Bubble({ message }: { message: Message }) {
  const me = message.role === 'user';
  const empty = message.streaming && message.text.length === 0;
  return (
    <Rise duration={300} style={{ flexDirection: 'row', justifyContent: me ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 9, marginTop: 14 }}>
      {!me ? (
        <LinearGradient colors={gradients.gold.colors} start={gradients.gold.start} end={gradients.gold.end} style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="Sparkles" size={14} color="#241804" />
        </LinearGradient>
      ) : null}

      {me ? (
        <LinearGradient colors={gradients.gold.colors} locations={gradients.gold.locations} start={gradients.gold.start} end={gradients.gold.end} style={[bubbleBase, { borderBottomRightRadius: 5 }, { boxShadow: glow.goldSoft }]}>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: '#241804' }}>{message.text}</Text>
          <Text style={[timeText, { color: 'rgba(36,24,4,0.55)' }]}>{message.time}</Text>
        </LinearGradient>
      ) : (
        <View style={[bubbleBase, { backgroundColor: CARD, borderWidth: 1, borderColor: LINE, borderBottomLeftRadius: 5, boxShadow: glow.warmSoft }]}>
          {empty ? (
            <TypingDots />
          ) : (
            <>
              <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: INK }}>{message.text}</Text>
              <Text style={[timeText, { color: MUTE }]}>{message.time}</Text>
            </>
          )}
        </View>
      )}
    </Rise>
  );
}

function TypingDots() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 3 }}>
      {[0, 1, 2].map((i) => <Dot key={i} delay={i * 160} />)}
    </View>
  );
}

function Dot({ delay }: { delay: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    const id = setTimeout(() => {
      v.value = withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0, { duration: 400 })), -1, false);
    }, delay);
    return () => clearTimeout(id);
  }, [v, delay]);
  const style = useAnimatedStyle(() => ({ opacity: 0.35 + v.value * 0.6, transform: [{ translateY: -2 * v.value }] }));
  return <Animated.View style={[{ width: 6, height: 6, borderRadius: 3, backgroundColor: GOLD }, style]} />;
}

const iconBtn = {
  width: 42, height: 42, borderRadius: 21,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};

const bubbleBase = { maxWidth: '76%' as const, paddingVertical: 12, paddingHorizontal: 15, borderRadius: 18 };

const timeText = { fontFamily: 'SpaceGrotesk_Medium', fontSize: 10, marginTop: 5, textAlign: 'right' as const };

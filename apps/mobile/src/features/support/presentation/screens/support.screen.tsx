import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, glow } from '@starmagic/ui';
import { Icon, LoadingView, ErrorView, EmptyView } from '@/shared/ui';
import { useFaq } from '../hooks/use-faq';
import { useLegal } from '../hooks/use-legal';
import type { FaqItem, LegalKind } from '../../domain/entities/support';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

type StartView = 'faq' | LegalKind;

export function SupportScreen() {
  const params = useLocalSearchParams<{ start?: string }>();
  const start: StartView =
    params.start === 'terms' || params.start === 'privacy' ? params.start : 'faq';

  return start === 'faq' ? <FaqView /> : <LegalView kind={start} />;
}

/* ---------------------------------------------------------------- top bar */

function TopBar({ title }: { title: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 22,
        paddingTop: insets.top + 8,
        paddingBottom: 6,
      }}
    >
      <Pressable
        onPress={() => router.back()}
        style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="ChevronLeft" size={19} color={INK} />
      </Pressable>
      <Text style={{ flex: 1, textAlign: 'center', fontFamily: fonts.sans, fontWeight: '600', fontSize: 16, color: INK }}>
        {title}
      </Text>
      <View style={{ width: 42 }} />
    </View>
  );
}

/* -------------------------------------------------------------------- FAQ */

function FaqView() {
  const { data, isLoading, isError, refetch } = useFaq();
  const [open, setOpen] = useState(0);

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <TopBar title="FAQ" />
      {isLoading ? (
        <LoadingView />
      ) : isError || !data ? (
        <ErrorView message="Couldn't load the FAQ." onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyView message="No questions just yet." />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 22, paddingTop: 14, paddingBottom: 130 }}>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22, color: MUTE, marginBottom: 18 }}>
            Answers to the questions we hear most. Still stuck? Reach our care team any time.
          </Text>

          <View style={{ gap: 11 }}>
            {data.map((f: FaqItem, i: number) => {
              const isOpen = open === i;
              return (
                <View
                  key={f.q}
                  style={{ borderRadius: 18, boxShadow: '0px 6px 16px rgba(120,90,30,0.04)' }}
                >
                <View
                  style={{ borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: isOpen ? GOLD : LINE, overflow: 'hidden' }}
                >
                  <Pressable
                    onPress={() => setOpen(isOpen ? -1 : i)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 17, paddingVertical: 16 }}
                  >
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontFamily: fonts.grotesk, fontWeight: '700', fontSize: 10, letterSpacing: 0.6, color: GOLD, marginBottom: 4 }}>
                        {f.category.toUpperCase()}
                      </Text>
                      <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 15, color: INK }}>{f.q}</Text>
                    </View>
                    <View style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
                      <Icon name="ChevronDown" size={18} color={MUTE} />
                    </View>
                  </Pressable>
                  {isOpen ? (
                    <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 23, color: '#5b5345', paddingHorizontal: 17, paddingBottom: 17 }}>
                      {f.a}
                    </Text>
                  ) : null}
                </View>
                </View>
              );
            })}
          </View>

          <Pressable
            onPress={() => {
              /* Contact support — care team form (coming soon). */
            }}
            style={{
              marginTop: 18,
              height: 54,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: LINE,
              backgroundColor: CARD,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 9,
            }}
          >
            <Icon name="LifeBuoy" size={18} color={GOLD} />
            <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 14, color: INK }}>Contact support</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ LEGAL */

function LegalView({ kind }: { kind: LegalKind }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useLegal(kind);
  const isTerms = kind === 'terms';

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <TopBar title={isTerms ? 'Terms & Conditions' : 'Privacy Policy'} />
      {isLoading ? (
        <LoadingView />
      ) : isError || !data ? (
        <ErrorView message="Couldn't load this document." onRetry={() => void refetch()} />
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 26, paddingTop: 14, paddingBottom: isTerms ? 120 : 60 }}
          >
            <Text style={{ fontFamily: fonts.grotesk, fontWeight: '500', fontSize: 11, letterSpacing: 1.1, color: GOLD, marginBottom: 8 }}>
              {data.updated.toUpperCase()}
            </Text>
            {data.sections.map((s, i) => (
              <View key={s.heading} style={{ marginBottom: 22 }}>
                <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 19, color: INK, marginBottom: 8 }}>
                  {i + 1}. {s.heading}
                </Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 26, color: '#3f3a30' }}>{s.body}</Text>
              </View>
            ))}
          </ScrollView>

          {isTerms ? (
            <LinearGradient
              colors={['rgba(250,246,236,0)', PAGE]}
              locations={[0, 0.3]}
              style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 16, paddingBottom: insets.bottom + 16, flexDirection: 'row', gap: 12 }}
            >
              <Pressable
                onPress={() => router.back()}
                style={{ flex: 1, height: 54, borderRadius: 15, borderWidth: 1, borderColor: LINE, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 14, color: INK }}>Decline</Text>
              </Pressable>
              <Pressable onPress={() => router.back()} style={{ flex: 1 }}>
                <LinearGradient
                  colors={gradients.gold.colors}
                  locations={gradients.gold.locations}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={[{ height: 54, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}
                >
                  <Text style={{ fontFamily: fonts.sans, fontWeight: '700', fontSize: 14, color: '#241804' }}>Accept</Text>
                </LinearGradient>
              </Pressable>
            </LinearGradient>
          ) : null}
        </>
      )}
    </View>
  );
}

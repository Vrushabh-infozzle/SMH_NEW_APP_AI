import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gradients, fonts, glow } from '@starmagic/ui';
import { Starfield, Icon, KenBurnsImage, Rise } from '@/shared/ui';

type Slide = { image: string; title: string; body: string };

const SLIDES: Slide[] = [
  {
    image: 'https://picsum.photos/seed/starmagic-mandala/800/1400',
    title: 'Start your journey toward mindfulness',
    body: 'Explore sound baths, breathwork and guided journeys made to quiet the noise.',
  },
  {
    image: 'https://picsum.photos/seed/starmagic-yoga/800/1400',
    title: 'Balance your mind, body and energy',
    body: 'Daily rituals that restore your nervous system and return you to center.',
  },
  {
    image: 'https://picsum.photos/seed/starmagic-garden/800/1400',
    title: 'Seek your inner value through stillness',
    body: 'A luxury practice space to come home to yourself, one breath at a time.',
  },
];

export function WalkthroughScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1;
  const slide = SLIDES[i];

  const skip = () => router.push('/(auth)/register');
  const next = () => (last ? router.push('/(auth)/register') : setI(i + 1));

  return (
    <View style={{ flex: 1, backgroundColor: '#04141f' }}>
      <StatusBar style="light" />
      {/* key forces the rise animation to replay on each slide */}
      <Rise key={i} duration={450} style={StyleSheet.absoluteFill}>
        <KenBurnsImage source={{ uri: slide.image }} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={['rgba(4,20,31,0.5)', 'rgba(4,20,31,0.15)', 'rgba(4,20,31,0.75)', 'rgba(3,16,24,0.97)']}
          locations={[0, 0.3, 0.64, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Starfield density={40} width={420} height={900} style={{ opacity: 0.7 }} />
      </Rise>

      {/* Skip */}
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 24, paddingTop: insets.top + 12 }}>
        <Pressable
          onPress={skip}
          style={{
            backgroundColor: 'rgba(255,255,255,0.14)',
            paddingHorizontal: 18,
            paddingVertical: 9,
            borderRadius: 999,
          }}
        >
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: '#fff' }}>Skip</Text>
        </Pressable>
      </View>

      {/* copy — staggered rise */}
      <View
        key={`copy-${i}`}
        style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 30 }}
      >
        <Animated.Text
          style={{ fontFamily: 'InstrumentSerif', fontSize: 42, lineHeight: 44, color: '#fff' }}
        >
          {slide.title}
        </Animated.Text>
        <Animated.Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 15,
            lineHeight: 24,
            color: 'rgba(255,255,255,0.78)',
            marginTop: 18,
            maxWidth: 320,
          }}
        >
          {slide.body}
        </Animated.Text>
      </View>

      {/* dots + next */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 30,
          paddingTop: 32,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {SLIDES.map((_, k) =>
            k === i ? (
              <LinearGradient
                key={k}
                colors={gradients.gold.colors}
                locations={gradients.gold.locations}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{ width: 28, height: 8, borderRadius: 999 }}
              />
            ) : (
              <View
                key={k}
                style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.3)' }}
              />
            ),
          )}
        </View>

        <Pressable accessibilityRole="button" onPress={next}>
          <LinearGradient
            colors={gradients.gold.colors}
            locations={gradients.gold.locations}
            start={gradients.gold.start}
            end={gradients.gold.end}
            style={[
              {
                height: 56,
                paddingHorizontal: last ? 28 : 22,
                borderRadius: 999,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 9,
              },
              { boxShadow: glow.gold },
            ]}
          >
            <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: '#241804' }}>
              {last ? 'Get started' : 'Next'}
            </Text>
            <Icon name="ArrowRight" size={18} color="#241804" />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

import { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gradients, fonts, glow } from '@starmagic/ui';
import { StarMark, Starfield, Icon, KenBurnsImage, Rise } from '@/shared/ui';

// Bundled splash hero asset.
const HERO = require('../../../../../assets/images/splash-hero.jpg');

export function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // gentle float for the brand mark
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(withTiming(-8, { duration: 2200 }), withTiming(0, { duration: 2200 })),
      -1,
      true,
    );
  }, [float]);
  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <View style={{ flex: 1, backgroundColor: '#04141f' }}>
      <StatusBar style="light" />
      <KenBurnsImage source={HERO} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['rgba(4,20,31,0.55)', 'rgba(4,20,31,0.2)', 'rgba(4,20,31,0.72)', 'rgba(3,16,24,0.96)']}
        locations={[0, 0.32, 0.66, 1]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(211,156,73,0.16)', 'transparent']}
        locations={[0, 0.7]}
        start={{ x: 0.5, y: 0.3 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Starfield density={48} width={420} height={900} style={{ opacity: 0.8 }} />

      {/* brand lockup — lower third, left aligned */}
      <Rise
        duration={700}
        style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 32 }}
      >
        <Animated.View
          style={[
            { marginBottom: 26, filter: 'drop-shadow(0px 10px 28px rgba(211,156,73,0.6))' },
            floatStyle,
          ]}
        >
          <StarMark size={64} gradient />
        </Animated.View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <View style={{ width: 24, height: 1, backgroundColor: '#f1cf9c' }} />
          <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, letterSpacing: 2.8, color: '#f0d6a3' }}>
            THE LUXURY OF STILLNESS
          </Text>
        </View>

        {/* Split lines: tight line spacing like the design, while the 'g' descender on
            "Magic" still renders (a single Text with lineHeight < fontSize clips it). */}
        <Text style={{ fontFamily: 'InstrumentSerif', fontSize: 56, lineHeight: 54, color: '#fff', includeFontPadding: false }}>
          Star
        </Text>
        <Text style={{ fontFamily: 'InstrumentSerif', fontSize: 56, color: '#fff', includeFontPadding: true, marginTop: -14 }}>
          Magic
        </Text>
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 15,
            lineHeight: 23,
            color: 'rgba(255,255,255,0.78)',
            marginTop: 12,
            maxWidth: 300,
          }}
        >
          Sound baths, breathwork and guided journeys to dissolve the day and return you to yourself.
        </Text>
      </Rise>

      {/* CTA block */}
      <Rise
        duration={700}
        delay={160}
        style={{ paddingHorizontal: 32, paddingTop: 28, paddingBottom: insets.bottom + 24 }}
      >
        <Pressable accessibilityRole="button" onPress={() => router.push('/(auth)/walkthrough')}>
          <View
            style={{
              height: 60,
              borderRadius: 999,
              overflow: 'hidden',
              boxShadow: glow.gold,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={StyleSheet.absoluteFill}
            />
            <Text
              style={{
                fontFamily: 'HankenGrotesk_Bold',
                fontSize: 15,
                color: '#241804',
                textAlign: 'center',
              }}
            >
              Begin your journey{'  →'}
            </Text>
          </View>
        </Pressable>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
            Already a member?{' '}
          </Text>
          <Pressable onPress={() => router.push('/(auth)/login')} hitSlop={8}>
            <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 13, color: '#f0d6a3' }}>
              Sign in
            </Text>
          </Pressable>
        </View>
      </Rise>
    </View>
  );
}

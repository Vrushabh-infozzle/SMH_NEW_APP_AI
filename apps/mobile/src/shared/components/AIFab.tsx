import { useEffect } from 'react';
import { Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import { gradients, glow } from '@starmagic/ui';
import { Icon } from '@/shared/ui';

function PulseRing({ delay }: { delay: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: 2600, easing: Easing.out(Easing.ease) }), -1, false),
    );
  }, [delay, p]);
  const a = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - p.value),
    transform: [{ scale: 1 + p.value * 0.85 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 0,
          left: 0,
          width: 58,
          height: 58,
          borderRadius: 29,
          borderWidth: 2,
          borderColor: '#e8bc76',
        },
        a,
      ]}
    />
  );
}

/** Floating "Ask The Seer" AI button — gentle bob + pulsing rings, above the glass tab bar. */
export function AIFab() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const bob = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    bob.value = withRepeat(withTiming(-6, { duration: 2200, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [reduced, bob]);

  const aBob = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));

  return (
    <Animated.View style={[{ position: 'absolute', right: 18, bottom: insets.bottom + 80, width: 58, height: 58 }, aBob]}>
      {!reduced ? <PulseRing delay={0} /> : null}
      {!reduced ? <PulseRing delay={1300} /> : null}
      <Pressable accessibilityLabel="Ask The Seer" onPress={() => router.push('/guide')}>
        <LinearGradient
          colors={gradients.gold.colors}
          start={gradients.gold.start}
          end={gradients.gold.end}
          style={[{ width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}
        >
          <Icon name="Sparkles" size={24} color="#241804" />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

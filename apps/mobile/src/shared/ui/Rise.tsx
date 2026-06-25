import { type ReactNode, useEffect } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

/**
 * Entrance animation (fade + rise) built with `useAnimatedStyle` rather than
 * Reanimated's `entering=` LAYOUT animation.
 *
 * Reanimated layout animations reparent native views and crash RN Fabric during
 * navigation transitions ("addViewAt: failed … child already has a parent"),
 * reliably reproducible by navigating from a modal/drawer. Animating the view's
 * OWN style (opacity + translateY) never reparents, so it's crash-safe.
 *
 * Drop-in for `<Animated.View entering={FadeInDown.duration(d).delay(de)} style={s}>`:
 *   <Rise duration={d} delay={de} style={s}>…</Rise>
 * Use a negative `dy` to drop in from above (FadeInUp), `dy={0}` for a plain fade.
 */
export function Rise({
  children,
  delay = 0,
  duration = 500,
  dy = 24,
  style,
}: {
  children?: ReactNode;
  delay?: number;
  duration?: number;
  dy?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const p = useSharedValue(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      p.value = 1;
      return;
    }
    p.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
  }, [delay, duration, reduced, p]);

  const animated = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: (1 - p.value) * dy }],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

import { useEffect } from 'react';
import { Image, type ImageProps, type ImageContentFit } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import type { StyleProp, ImageStyle } from 'react-native';

const AnimatedImage = Animated.createAnimatedComponent(Image);

/** Hero image with a slow Ken Burns zoom (1.18 → 1 over ~20s). Respects reduced-motion. */
export function KenBurnsImage({
  source,
  style,
  duration = 20000,
  contentFit = 'cover',
}: {
  source: ImageProps['source'];
  style?: StyleProp<ImageStyle>;
  duration?: number;
  contentFit?: ImageContentFit;
}) {
  const scale = useSharedValue(1.18);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      scale.value = 1;
      return;
    }
    scale.value = withTiming(1, { duration, easing: Easing.out(Easing.quad) });
  }, [reduced, duration, scale]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <AnimatedImage source={source} style={[style, animatedStyle]} contentFit={contentFit} />;
}

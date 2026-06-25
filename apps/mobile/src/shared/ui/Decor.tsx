import { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withRepeat,
  withTiming,
  withDelay,
  cancelAnimation,
  useReducedMotion,
} from 'react-native-reanimated';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function TwinkleStar({
  cx,
  cy,
  r,
  delay,
  duration,
}: {
  cx: number;
  cy: number;
  r: number;
  delay: number;
  duration: number;
}) {
  const opacity = useSharedValue(0.25);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      opacity.value = 0.6;
      return;
    }
    opacity.value = withDelay(delay, withRepeat(withTiming(1, { duration }), -1, true));
    return () => cancelAnimation(opacity);
  }, [reduced, delay, duration, opacity]);
  const animatedProps = useAnimatedProps(() => ({ opacity: opacity.value }));
  return <AnimatedCircle cx={cx} cy={cy} r={r} fill="#ffffff" animatedProps={animatedProps} />;
}

/** Faint twinkling starfield (deterministic scatter, animated opacity). */
export function Starfield({
  density = 24,
  width = 390,
  height = 500,
  style,
}: {
  density?: number;
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const stars = Array.from({ length: density }, (_, i) => ({
    cx: (((i * 97) % 100) / 100) * width,
    cy: (((i * 53) % 100) / 100) * height,
    r: 0.6 + ((i * 7) % 10) / 10,
    delay: (i * 137) % 1800,
    duration: 2200 + ((i * 311) % 2600),
  }));
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width, height }, style]}>
      <Svg width={width} height={height}>
        {stars.map((s, i) => (
          <TwinkleStar key={i} {...s} />
        ))}
      </Svg>
    </View>
  );
}

/** Concentric sacred-geometry arcs (gold, low opacity) behind hero areas. */
export function SacredGeometry({ size = 420, style }: { size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" style={[{ position: 'absolute' }, style]}>
      <Svg width={size} height={size * 0.66} viewBox={`0 0 ${size} ${size * 0.66}`}>
        {[150, 200, 250].map((r, i) => (
          <Circle
            key={i}
            cx={size / 2}
            cy={-30}
            r={r}
            fill="none"
            stroke="#e3c98a"
            strokeWidth={1}
            opacity={0.6 - i * 0.16}
          />
        ))}
      </Svg>
    </View>
  );
}

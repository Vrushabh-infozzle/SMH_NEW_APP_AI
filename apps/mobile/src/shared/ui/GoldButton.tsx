import { useEffect } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withDelay,
  useReducedMotion,
} from 'react-native-reanimated';
import { gradients, radius, glow, textStyles } from '@starmagic/ui';
import { Icon } from './Icon';

const AView = Animated.createAnimatedComponent(View);

/** Primary premium CTA — gold gradient pill, press scale, shimmer sweep, strong gold glow. */
export function GoldButton({
  label,
  onPress,
  icon,
  style,
  height = 56,
}: {
  label: string;
  onPress?: () => void;
  icon?: string;
  style?: StyleProp<ViewStyle>;
  height?: number;
}) {
  const scale = useSharedValue(1);
  const sheen = useSharedValue(-260);
  const reduced = useReducedMotion();

  const aScale = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const aSheen = useAnimatedStyle(() => ({ transform: [{ translateX: sheen.value }] }));

  useEffect(() => {
    if (reduced) return;
    sheen.value = withDelay(700, withRepeat(withTiming(520, { duration: 2600 }), -1, false));
  }, [reduced, sheen]);

  return (
    <AView style={[aScale, style]}>
      <Pressable
        accessibilityRole="button"
        onPressIn={() => (scale.value = withTiming(0.97, { duration: 120 }))}
        onPressOut={() => (scale.value = withTiming(1, { duration: 160 }))}
        onPress={onPress}
      >
        {/* shadow wrapper — NOT clipped; boxShadow renders the GOLD glow on Android (New Arch), not elevation's gray */}
        <View style={{ borderRadius: radius.pill, backgroundColor: '#d39c49', boxShadow: glow.gold }}>
          {/* clip wrapper — contains the shimmer sweep */}
          <View style={{ borderRadius: radius.pill, overflow: 'hidden' }}>
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={{ height, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 28 }}
            >
              {icon ? <Icon name={icon} size={16} color="#241804" /> : null}
              <Text style={[textStyles.button, { color: '#241804' }]}>{label}</Text>
              {!reduced ? (
                <AView pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '45%' }, aSheen]}>
                  <LinearGradient
                    colors={['transparent', 'rgba(255,255,255,0.45)', 'transparent']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ flex: 1 }}
                  />
                </AView>
              ) : null}
            </LinearGradient>
          </View>
        </View>
      </Pressable>
    </AView>
  );
}

import { View, Pressable } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients, glow, shadow } from '@starmagic/ui';
import { Icon, StarMark } from '@/shared/ui';

type TabRoute = { key: string; name: string };
type GlassTabBarProps = {
  state: { index: number; routes: TabRoute[] };
  navigation: { navigate: (name: string) => void };
};

const ICONS: Record<string, string> = {
  index: 'House',
  explore: 'Compass',
  community: 'Bookmark',
  profile: 'User',
};

export function GlassTabBar({ state, navigation }: GlassTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingBottom: insets.bottom + 12 }}
    >
      <BlurView
        intensity={40}
        tint="light"
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 10,
            paddingVertical: 8,
            borderRadius: 999,
            overflow: 'hidden',
            backgroundColor: 'rgba(255,255,255,0.78)',
            borderWidth: 1,
            borderColor: 'rgba(184,134,47,0.18)',
          },
          shadow.md,
        ]}
      >
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          if (route.name === 'plans') {
            return (
              <Pressable key={route.key} onPress={() => navigation.navigate(route.name)} style={{ marginHorizontal: 2 }}>
                <LinearGradient
                  colors={gradients.gold.colors}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={[{ width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' }, { boxShadow: glow.goldSoft }]}
                >
                  <StarMark size={24} color="#241804" />
                </LinearGradient>
              </Pressable>
            );
          }
          return (
            <Pressable
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name={ICONS[route.name] ?? 'Circle'} size={22} color={focused ? '#d39c49' : '#a89e88'} />
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

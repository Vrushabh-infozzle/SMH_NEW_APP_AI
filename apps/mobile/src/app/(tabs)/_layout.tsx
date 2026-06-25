import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { GlassTabBar } from '@/shared/components/GlassTabBar';
import { AIFab } from '@/shared/components/AIFab';
import { SideMenuOverlay } from '@/features/menu/presentation/screens/side-menu.screen';

export default function TabsLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <GlassTabBar state={props.state} navigation={props.navigation} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="explore" />
        <Tabs.Screen name="plans" />
        <Tabs.Screen name="community" />
        <Tabs.Screen name="profile" />
      </Tabs>
      <AIFab />
      <SideMenuOverlay />
    </View>
  );
}

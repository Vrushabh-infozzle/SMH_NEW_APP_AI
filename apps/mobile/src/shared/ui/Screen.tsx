import { type ReactNode } from 'react';
import { View, ScrollView, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@starmagic/ui';

/** Themed screen container with safe-area + status-bar tone. */
export function Screen({
  children,
  tone = 'light',
  background = colors.surfaceApp,
  scroll = false,
  edges = ['top'],
  contentStyle,
}: {
  children: ReactNode;
  tone?: 'light' | 'dark';
  background?: string;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const Body = scroll ? ScrollView : View;
  return (
    <View style={{ flex: 1, backgroundColor: background }}>
      <StatusBar style={tone === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1 }} edges={edges}>
        <Body
          style={scroll ? undefined : [{ flex: 1 }, contentStyle]}
          contentContainerStyle={scroll ? contentStyle : undefined}
        >
          {children}
        </Body>
      </SafeAreaView>
    </View>
  );
}

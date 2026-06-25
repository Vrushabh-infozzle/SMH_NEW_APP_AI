import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { colors, textStyles } from '@starmagic/ui';

export function LoadingView({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <ActivityIndicator color={tone === 'dark' ? '#e8bc76' : colors.brandPrimary} />
    </View>
  );
}

export function EmptyView({ message }: { message: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={[textStyles.body, { color: colors.textMuted, textAlign: 'center' }]}>
        {message}
      </Text>
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
      <Text style={[textStyles.body, { color: colors.textMuted, textAlign: 'center' }]}>
        {message}
      </Text>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          style={{
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: colors.borderLight,
          }}
        >
          <Text style={[textStyles.label, { color: colors.gold }]}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

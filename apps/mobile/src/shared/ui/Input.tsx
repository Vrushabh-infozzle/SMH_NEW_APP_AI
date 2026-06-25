import { useState } from 'react';
import { TextInput, View, Text, Pressable, type KeyboardTypeOptions } from 'react-native';
import { colors, radius, shadow, textStyles } from '@starmagic/ui';
import { Icon } from './Icon';

export function Input({
  label,
  value,
  onChangeText,
  icon,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
}: {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  icon?: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  const [hidden, setHidden] = useState(!!secureTextEntry);
  return (
    <View style={{ marginBottom: 16 }}>
      {label ? (
        <Text style={[textStyles.label, { color: '#544c3c', marginBottom: 7 }]}>{label}</Text>
      ) : null}
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            height: 56,
            paddingHorizontal: 16,
            backgroundColor: colors.surfaceCard,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.surfaceCardEdge,
          },
          shadow.xs,
        ]}
      >
        {icon ? <Icon name={icon} size={18} color={colors.gold} /> : null}
        <TextInput
          style={[textStyles.bodyMedium, { flex: 1, color: colors.textStrong }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#b6ad99"
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
        />
        {secureTextEntry ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Icon name={hidden ? 'Eye' : 'EyeOff'} size={18} color="#b6ad99" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

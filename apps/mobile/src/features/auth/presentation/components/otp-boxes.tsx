import { useRef } from 'react';
import {
  View,
  TextInput,
  type NativeSyntheticEvent,
  type TextInputKeyPressEventData,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors } from '@starmagic/ui';

/**
 * 4-digit OTP entry. Controlled: parent owns the `code` array. Auto-advances
 * focus forward on entry and backward on backspace, matching the design.
 */
export function OtpBoxes({
  code,
  onChange,
  style,
}: {
  code: string[];
  onChange: (next: string[]) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const refs = useRef<Array<TextInput | null>>([]);

  const setDigit = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[i] = v;
    onChange(next);
    if (v && i < code.length - 1) refs.current[i + 1]?.focus();
  };

  const onKeyPress = (i: number, e: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    if (e.nativeEvent.key === 'Backspace' && !code[i] && i > 0) refs.current[i - 1]?.focus();
  };

  return (
    <View style={[{ flexDirection: 'row', gap: 14 }, style]}>
      {code.map((d, i) => (
        <TextInput
          key={i}
          ref={(r) => {
            refs.current[i] = r;
          }}
          value={d}
          inputMode="numeric"
          keyboardType="number-pad"
          maxLength={1}
          onChangeText={(t) => setDigit(i, t)}
          onKeyPress={(e) => onKeyPress(i, e)}
          style={{
            flex: 1,
            height: 68,
            textAlign: 'center',
            borderRadius: 18,
            borderWidth: 1.5,
            borderColor: d ? colors.gold : colors.surfaceCardEdge,
            backgroundColor: colors.surfaceCard,
            color: colors.textStrong,
            fontFamily: 'InstrumentSerif',
            fontSize: 28,
            boxShadow: d
              ? '0px 8px 20px rgba(184,134,47,0.18)'
              : '0px 2px 8px rgba(120,90,30,0.04)',
          }}
        />
      ))}
    </View>
  );
}

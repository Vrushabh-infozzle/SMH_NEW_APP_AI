import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { fonts } from '@starmagic/ui';

/**
 * A single macro progress ring. Ported from the design's conic-gradient dial to a
 * react-native-svg Circle using stroke-dasharray (the gold arc) over a faint track,
 * with the percent centred on a navy disc. Rotated -90° so the arc starts at 12 o'clock.
 */
export function MacroRing({
  pct,
  label,
  value,
  size = 58,
  stroke = 5,
}: {
  pct: number;
  label: string;
  value: string;
  size?: number;
  stroke?: number;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (clamped / 100) * c;
  const cx = size / 2;

  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth={stroke}
          />
          <Circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke="#e8bc76"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${c - dash}`}
            transform={`rotate(-90 ${cx} ${cx})`}
          />
        </Svg>
        <View
          style={{
            position: 'absolute',
            top: stroke + 2,
            left: stroke + 2,
            right: stroke + 2,
            bottom: stroke + 2,
            borderRadius: 999,
            backgroundColor: '#0a2740',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: fonts.grotesk, fontWeight: '700', fontSize: 12, color: '#fff' }}>
            {clamped}%
          </Text>
        </View>
      </View>
      <Text style={{ fontFamily: fonts.sans, fontWeight: '600', fontSize: 13, color: '#fff', marginTop: 8 }}>
        {value}
      </Text>
      <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 1 }}>
        {label}
      </Text>
    </View>
  );
}

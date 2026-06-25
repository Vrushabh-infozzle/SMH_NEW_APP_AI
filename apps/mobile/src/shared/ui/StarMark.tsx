import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

/** The Star Magic brand mark — a sharp 4-point north star. */
export function StarMark({
  size = 32,
  color = '#241804',
  gradient = false,
}: {
  size?: number;
  color?: string;
  gradient?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="-160 -160 320 320">
      {gradient && (
        <Defs>
          <LinearGradient id="sm-gold" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#ffd390" />
            <Stop offset="1" stopColor="#b8862f" />
          </LinearGradient>
        </Defs>
      )}
      <Path
        d="M0 -150 L34 -34 L150 0 L34 34 L0 150 L-34 34 L-150 0 L-34 -34 Z"
        fill={gradient ? 'url(#sm-gold)' : color}
      />
    </Svg>
  );
}

// A QR-like pattern drawn from the booking key. It only stands in for a real ticket code in this demo.
import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

const N = 25;
const FINDERS: [number, number][] = [
  [0, 0],
  [N - 7, 0],
  [0, N - 7],
];

function pattern(seed: string): string {
  let h = 2166136261;
  for (const c of seed) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const rnd = () => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h ^= h << 5;
    h >>>= 0;
    return h / 4294967296;
  };
  let d = '';
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const f = FINDERS.find(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);
      let on: boolean;
      if (f) {
        const u = x - f[0];
        const v = y - f[1];
        on = u >= 0 && u <= 6 && v >= 0 && v <= 6 && (u === 0 || u === 6 || v === 0 || v === 6 || (u >= 2 && u <= 4 && v >= 2 && v <= 4));
      } else on = rnd() < 0.47;
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }
  return d;
}

export function TicketCode({ seed, size }: { seed: string; size: number }) {
  const d = useMemo(() => pattern(seed), [seed]);
  return (
    <Svg width={size} height={size} viewBox={`-2 -2 ${N + 4} ${N + 4}`}>
      <Rect x={-2} y={-2} width={N + 4} height={N + 4} fill="#fff" />
      <Path d={d} fill="#1d0d2b" />
    </Svg>
  );
}

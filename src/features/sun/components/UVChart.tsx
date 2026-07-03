/**
 * GPU UV curve (Skia) for the day — Module 19. Area gradient + line + a
 * draggable scrub dot: pan your finger across to read the UV at any hour.
 */
import {
  Canvas,
  Circle,
  Line,
  LinearGradient,
  Path,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  clamp,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';

import { ReText } from '@/components/motion/ReText';
import { Text } from '@/components/ui';
import type { HourlyUV } from '../types';

const H_START = 5;
const H_END = 21;
const PAD = 14;

interface UVChartProps {
  data: HourlyUV[];
  width: number;
  height: number;
  color: string;
  gridColor: string;
  currentHour: number;
}

export function UVChart({ data, width, height, color, gridColor, currentHour }: UVChartProps) {
  const maxUV = Math.max(8, ...data.map((d) => d.uv));

  const points = useMemo(() => {
    const span = H_END - H_START;
    return data
      .filter((d) => d.hour >= H_START && d.hour <= H_END)
      .map((d) => ({
        hour: d.hour,
        uv: d.uv,
        x: ((d.hour - H_START) / span) * (width - PAD * 2) + PAD,
        y: height - PAD - (d.uv / maxUV) * (height - PAD * 2),
      }));
  }, [data, width, height, maxUV]);

  const xs = useMemo(() => points.map((p) => p.x), [points]);
  const ys = useMemo(() => points.map((p) => p.y), [points]);
  const uvs = useMemo(() => points.map((p) => p.uv), [points]);
  const hours = useMemo(() => points.map((p) => p.hour), [points]);

  const clampedHour = Math.min(H_END, Math.max(H_START, currentHour));
  const nowX =
    ((clampedHour - H_START) / (H_END - H_START)) * (width - PAD * 2) + PAD;

  const scrubX = useSharedValue(nowX);
  const minX = xs[0] ?? PAD;
  const maxX = xs[xs.length - 1] ?? width - PAD;

  const linePath = useMemo(() => {
    const p = Skia.Path.Make();
    points.forEach((pt, i) => (i === 0 ? p.moveTo(pt.x, pt.y) : p.lineTo(pt.x, pt.y)));
    return p;
  }, [points]);

  const areaPath = useMemo(() => {
    const p = linePath.copy();
    const first = points[0];
    const last = points[points.length - 1];
    if (first && last) {
      p.lineTo(last.x, height - PAD);
      p.lineTo(first.x, height - PAD);
      p.close();
    }
    return p;
  }, [linePath, points, height]);

  const dotX = useDerivedValue(() => scrubX.value);
  const dotY = useDerivedValue(() =>
    xs.length >= 2 ? interpolate(scrubX.value, xs, ys) : height - PAD
  );
  const lineTop = useDerivedValue(() => vec(scrubX.value, PAD));
  const lineBottom = useDerivedValue(() => vec(scrubX.value, height - PAD));

  const labelText = useDerivedValue(() => {
    const uv = xs.length >= 2 ? interpolate(scrubX.value, xs, uvs) : 0;
    const hour = xs.length >= 2 ? interpolate(scrubX.value, xs, hours) : 0;
    // Show the scrub time in 10-minute steps, not just whole hours.
    const totalMin = Math.round((hour * 60) / 10) * 10;
    const hh = Math.floor(totalMin / 60);
    const mm = totalMin % 60;
    const mmStr = mm < 10 ? `0${mm}` : `${mm}`;
    return `${hh}:${mmStr} · UV ${uv.toFixed(1)}`;
  });

  const labelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: clamp(scrubX.value - 55, 0, Math.max(0, width - 110)) }],
  }));

  const pan = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .onBegin((e) => {
      scrubX.value = clamp(e.x, minX, maxX);
    })
    .onChange((e) => {
      scrubX.value = clamp(e.x, minX, maxX);
    });

  if (points.length < 2) {
    return <View style={{ width, height }} />;
  }

  return (
    <View>
      {/* scrub label */}
      <Animated.View style={[{ width: 110, alignItems: 'center', marginBottom: 4 }, labelStyle]}>
        <ReText
          text={labelText}
          style={{ color, fontWeight: '800', fontSize: 13, textAlign: 'center' }}
        />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Canvas style={{ width, height }}>
          <Line p1={vec(PAD, height - PAD)} p2={vec(width - PAD, height - PAD)} color={gridColor} strokeWidth={1} />
          <Path path={areaPath}>
            <LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={[color + '66', color + '08']} />
          </Path>
          <Path path={linePath} style="stroke" strokeWidth={3} color={color} strokeJoin="round" strokeCap="round" />
          {/* draggable scrubber */}
          <Line p1={lineTop} p2={lineBottom} color={gridColor} strokeWidth={1} />
          <Circle cx={dotX} cy={dotY} r={11} color={color + '33'} />
          <Circle cx={dotX} cy={dotY} r={6} color={color} />
        </Canvas>
      </GestureDetector>
      <Text variant="caption" color="secondary" style={{ textAlign: 'center', marginTop: 2 }}>
        ← drag →
      </Text>
    </View>
  );
}

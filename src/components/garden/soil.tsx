import { memo, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, makeMutable, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { strongThud } from '@/logic/haptics';
import { B } from './place';

const DARK = '#4a3a34';
const LIGHT = '#6b5348';
const TAPS = 4;

const Block = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => <View style={{ position: 'absolute', left: x * B, bottom: y * B, width: w * B, height: h * B, backgroundColor: c }} />;

/** Das leere Loch, 18 Blöcke breit. */
export const Hole = () => (<><Block x={0} y={0} w={18} h={2} c={DARK} /><Block x={1} y={2} w={16} h={1} c={DARK} /><Block x={3} y={1} w={12} h={1} c="#2b211e" /></>);

type Crumb = { fly: SharedValue<number>; dx: number; up: number };
const Bit = memo(function Bit({ fly, dx, up }: Crumb) {
  const style = useAnimatedStyle(() => { const t = fly.get(); return { opacity: t > 0 && t < 1 ? 1 : 0, transform: [{ translateX: dx * t }, { translateY: -up * 4 * t * (1 - t) }] }; });
  return <Animated.View style={[{ position: 'absolute', left: 9 * B, bottom: 3 * B, width: B, height: B, backgroundColor: LIGHT }, style]} />;
});

/** Lockere Erde festklopfen. Mit jedem Klopfer wird der Hügel flacher. */
export function Soil({ left, bottom, vibration, onTap, onDone }: { left: number; bottom: number; vibration: boolean; onTap: () => void; onDone: () => void }) {
  const [taps, setTaps] = useState(0);
  const count = useRef(0);
  const press = useSharedValue(1);
  const pulse = useSharedValue(1);
  const crumbs = useRef<Crumb[] | null>(null);
  crumbs.current ??= [-70, -48, -26, 26, 48, 70].map((dx, i) => ({ fly: makeMutable(0), dx, up: 26 + (i % 3) * 12 }));
  useEffect(() => { pulse.set(withRepeat(withSequence(withTiming(0.35, { duration: 600 }), withTiming(1, { duration: 600 })), -1)); }, [pulse]);
  const tap = () => {
    if (count.current >= TAPS) return;
    count.current += 1;
    setTaps(count.current);
    if (vibration) strongThud();
    onTap();
    press.set(withSequence(withTiming(0.72, { duration: 60 }), withTiming(1, { duration: 170 })));
    crumbs.current!.forEach((c) => { c.fly.set(0); c.fly.set(withTiming(1, { duration: 420, easing: Easing.linear })); });
    if (count.current === TAPS) setTimeout(onDone, 520);
  };
  const squash = useAnimatedStyle(() => ({ transformOrigin: 'bottom', transform: [{ scaleY: press.get() }] }));
  const blink = useAnimatedStyle(() => ({ opacity: pulse.get() }));
  const high = TAPS - taps; // so viele lockere Lagen liegen noch oben
  return (
    <Pressable testID="erde" role="button" aria-label="Erde festklopfen" onPressIn={tap} hitSlop={30} style={{ position: 'absolute', left, bottom, width: 18 * B, height: 90 }}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, squash]}>
        <Block x={0} y={0} w={18} h={2} c={DARK} />
        {Array.from({ length: high + 1 }, (_, i) => <Block key={i} x={2 + i} y={2 + i} w={14 - 2 * i} h={1} c={LIGHT} />)}
        <Block x={5} y={2} w={2} h={1} c={DARK} />
        {high > 1 && <Block x={10} y={3} w={2} h={1} c={DARK} />}
      </Animated.View>
      {crumbs.current.map((c, i) => <Bit key={i} {...c} />)}
      {taps < TAPS && (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 6 * B, bottom: 52 }, blink]}>
          {[1, 2, 3].map((n) => <Block key={n} x={3 - n} y={n - 1} w={2 * n} h={1} c="#ece8df" />)}
        </Animated.View>
      )}
    </Pressable>
  );
}

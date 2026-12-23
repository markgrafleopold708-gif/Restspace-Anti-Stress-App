import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, FadeIn, FadeOut, makeMutable, ReduceMotion, useAnimatedStyle, useFrameCallback, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { tick } from '@/logic/haptics';

const NEAR = 60; // so weit neben der Mitte trifft es noch
const POOL = 24;

type Grain = { x: SharedValue<number>; y: SharedValue<number>; seen: SharedValue<number> };
const Dot = memo(function Dot({ x, y, seen, color }: Grain & { color: string }) {
  const style = useAnimatedStyle(() => ({ opacity: seen.get(), transform: [{ translateX: x.get() }, { translateY: y.get() }] }));
  return <Animated.View style={[{ position: 'absolute', left: -3, top: 0, width: 6, height: 11, backgroundColor: color }, style]} />;
});

type Props = {
  /** Mitte des Beets, oberste und unterste Kante für die Öffnung, Boden */
  target: number; high: number; deep: number; ground: number;
  color: string;
  /** so viele Tropfen oder Körner müssen treffen, alle so viele Millisekunden kommt einer */
  need: number; every: number;
  /** so viele fallen auf einmal, zusammen zählen sie als ein Treffer */
  amount?: number;
  /** Nur über dem Beet ausschütten? Wasser darf auch daneben gehen, Samen nicht. */
  careful?: boolean;
  label: string; vibration: boolean;
  tool: (tilted: boolean) => ReactNode;
  onHit?: (part: number) => void; onDone: () => void;
};

/** Etwas am Finger halten und ausschütten: das Samenpäckchen und die Gießkanne. Die Öffnung liegt genau auf dem Punkt des Werkzeugs. */
export function Pour({ target, high, deep, ground, color, need, every, amount = 1, careful, label, vibration, tool, onHit, onDone }: Props) {
  const { width } = useWindowDimensions();
  const rest = { x: Math.min(width - 150, target + 10), y: high + (deep - high) * 0.35 };
  const x = useSharedValue(rest.x);
  const y = useSharedValue(rest.y);
  const to = useSharedValue(rest);
  const held = useSharedValue(false);
  const pouring = useSharedValue(false);
  const wait = useSharedValue(0);
  const [tilted, setTilted] = useState(false);
  const hits = useRef(0);
  const over = useRef(false);
  const next = useRef(0);
  const grains = useRef<Grain[] | null>(null);
  grains.current ??= Array.from({ length: POOL }, () => ({ x: makeMutable(0), y: makeMutable(0), seen: makeMutable(0) }));

  const finish = useCallback(() => {
    if (over.current) return;
    over.current = true;
    held.set(false);
    setTimeout(onDone, 420); // der letzte Tropfen fällt noch
  }, [held, onDone]);

  const emit = useCallback((fromX: number, fromY: number, hit: boolean) => {
    if (over.current) return;
    for (let i = 0; i < amount; i++) {
      const g = grains.current![next.current];
      next.current = (next.current + 1) % POOL;
      const start = fromY + i * 16;
      g.x.set(fromX + (Math.random() - 0.5) * 12 * amount);
      g.y.set(start);
      g.seen.set(1);
      g.y.set(withTiming(ground - 8, { duration: 60 + Math.sqrt(Math.max(1, ground - start)) * 24, easing: Easing.in(Easing.quad), reduceMotion: ReduceMotion.Never }, (finished) => { 'worklet'; if (finished) g.seen.set(0); }));
    }
    if (vibration) tick();
    if (!hit) return;
    hits.current += 1;
    onHit?.(hits.current / need);
    if (hits.current >= need) finish();
  }, [amount, finish, ground, need, onHit, vibration]);

  const clock = useFrameCallback((frame) => {
    'worklet';
    const ms = Math.min(50, frame.timeSincePreviousFrame ?? 0);
    const pull = Math.min(1, ms / 70);
    x.set(x.get() + (to.get().x - x.get()) * pull);
    y.set(y.get() + (to.get().y - y.get()) * pull);
    const above = Math.abs(x.get() - target) < NEAR;
    const now = held.get() && (above || !careful);
    if (now !== pouring.get()) { pouring.set(now); wait.set(-140); scheduleOnRN(setTilted, now); }
    if (!now) return;
    wait.set(wait.get() + ms);
    if (wait.get() < every) return;
    wait.set(0);
    scheduleOnRN(emit, x.get(), y.get(), above);
  }, false);
  useEffect(() => {
    clock.setActive(true);
    const sub = AppState.addEventListener('change', (s) => clock.setActive(s === 'active'));
    return () => { sub.remove(); clock.setActive(false); };
  }, [clock]);

  const lead = (fx: number, fy: number) => {
    'worklet';
    // Nahe am Beet zieht es sanft zur Mitte, damit auch zittrige Finger treffen.
    const off = fx - target;
    to.set({ x: Math.max(12, Math.min(width - 60, Math.abs(off) < NEAR ? target + off * 0.4 : fx)), y: Math.max(high, Math.min(deep, fy - 40)) });
  };
  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => { 'worklet'; held.set(true); lead(e.x, e.y); },
    onUpdate: (e) => { 'worklet'; lead(e.x, e.y); },
    onFinalize: () => { 'worklet'; held.set(false); },
  });
  const hand = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }] }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View testID="schuetten" accessible role="button" aria-label={label} accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={finish} exiting={FadeOut.duration(200)} style={StyleSheet.absoluteFill}>
        {grains.current.map((g, i) => <Dot key={i} {...g} color={color} />)}
        <Animated.View entering={FadeIn.duration(250)} pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, hand]}><View>{tool(tilted)}</View></Animated.View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

import { memo, useImperativeHandle, useRef, type Ref } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { Easing, makeMutable, ReduceMotion, useAnimatedStyle, useDerivedValue, withTiming, type SharedValue } from 'react-native-reanimated';

// Wie ein weicher Pinsel aus Pixeln: ein zarter Tupfer je Block. Sie überlappen sich überall gleich, darum sieht man keine Nahtstellen.
const DOTS = 150; // reicht für zwei Finger, danach wird der älteste Tupfer wiederverwendet
const WIDE = 7; // Blöcke, so groß ist der vorderste Tupfer
const STRENGTH = 0.22; // Deckkraft eines Tupfers, vorne liegen mehrere übereinander
const FADE = 560;

const DABS = require('@/assets/mitmachen/spur.png');

type Dot = { place: SharedValue<{ x: number; y: number }>; life: SharedValue<number> };
export type Trail = { move: (finger: string, x: number, y: number) => void; lift: (finger: string) => void };

const Dab = memo(function Dab({ place, life, block }: Dot & { block: number }) {
  const size = WIDE * block;
  const style = useAnimatedStyle(() => {
    const { x, y } = place.get();
    return { opacity: STRENGTH * life.get(), transform: [{ translateX: (x - 3) * block }, { translateY: (y - 3) * block }] };
  });
  // Das Bild hat vier Größen nebeneinander. Nach hinten kommt die nächstkleinere, immer aus ganzen Blöcken.
  const picture = useDerivedValue(() => { const l = life.get(); return l > 0.72 ? 0 : l > 0.42 ? 1 : l > 0.16 ? 2 : 3; });
  const shift = useAnimatedStyle(() => ({ transform: [{ translateX: -picture.get() * size }] }));
  return (
    <Animated.View style={[styles.dab, { width: size, height: size }, style]}>
      <Animated.View style={shift}><Image source={DABS} fadeDuration={0} style={{ width: 4 * size, height: size }} /></Animated.View>
    </Animated.View>
  );
});

/** Weiße Spur hinter dem Finger: vorne breit, nach hinten schmaler und immer durchsichtiger. Ein einzelner Tipp zeichnet nichts. */
export function FingerTrail({ ref, block }: { ref: Ref<Trail>; block: number }) {
  const dots = useRef<Dot[] | null>(null);
  dots.current ??= Array.from({ length: DOTS }, () => ({ place: makeMutable({ x: 0, y: 0 }), life: makeMutable(0) }));
  const last = useRef(new Map<string, { x: number; y: number; time: number }>());
  const next = useRef(0);

  useImperativeHandle(ref, () => ({
    move(finger, px, py) {
      const x = Math.floor(px / block);
      const y = Math.floor(py / block);
      const time = Date.now();
      const from = last.current.get(finger);
      if (!from) { last.current.set(finger, { x, y, time }); return; }
      const count = Math.max(Math.abs(x - from.x), Math.abs(y - from.y)); // jeder Block genau einmal
      if (count === 0) return;
      const waited = Math.min(50, time - from.time);
      const at = (n: number) => ({ x: Math.round(from.x + ((x - from.x) * n) / count), y: Math.round(from.y + ((y - from.y) * n) / count) });
      for (let n = 1; n <= count; n++) {
        const { place, life } = dots.current![next.current];
        next.current = (next.current + 1) % DOTS;
        // Tupfer zwischen zwei Messungen sind schon ein bisschen älter, sonst entstehen Stufen.
        const start = 1 - (waited * (1 - n / count)) / FADE;
        place.set(at(n));
        life.set(start);
        // Reines Ausblenden, das bleibt auch bei reduzierter Bewegung an.
        life.set(withTiming(0, { duration: FADE * start, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
      }
      last.current.set(finger, { x, y, time });
    },
    lift(finger) { last.current.delete(finger); },
  }), [block]);

  return (
    <View aria-hidden pointerEvents="none" testID="spur" style={StyleSheet.absoluteFill}>
      {dots.current.map((d, i) => <Dab key={i} {...d} block={block} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  dab: { position: 'absolute', left: 0, top: 0, overflow: 'hidden' },
});

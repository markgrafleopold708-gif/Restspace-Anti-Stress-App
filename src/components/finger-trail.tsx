import { memo, useImperativeHandle, useRef, type Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, makeMutable, ReduceMotion, useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';
import { colors } from '@/theme';

const PIECES = 64; // reicht für zwei schnelle Finger, danach wird das älteste Stück wiederverwendet
const THICK = 20;
const FADE = 450;

type Piece = { place: SharedValue<{ x: number; y: number; length: number; angle: number }>; life: SharedValue<number> };
export type Trail = { move: (finger: string, x: number, y: number) => void; lift: (finger: string) => void };

const Stroke = memo(function Stroke({ place, life }: Piece) {
  const style = useAnimatedStyle(() => {
    const { x, y, length, angle } = place.get();
    const thick = THICK * life.get(); // hinten läuft die Spur spitz aus
    return {
      opacity: life.get() > 0 ? 1 : 0, width: length + thick, height: thick, borderRadius: thick / 2,
      transform: [{ translateX: x - (length + thick) / 2 }, { translateY: y - thick / 2 }, { rotate: `${angle}rad` }],
    };
  });
  return <Animated.View style={[styles.stroke, style]} />;
});

/** Weiße Spur hinter dem Finger. Ein einzelner Tipp zeichnet nichts, erst das Streichen. */
export function FingerTrail({ ref }: { ref: Ref<Trail> }) {
  const pieces = useRef<Piece[] | null>(null);
  pieces.current ??= Array.from({ length: PIECES }, () => ({ place: makeMutable({ x: 0, y: 0, length: 0, angle: 0 }), life: makeMutable(0) }));
  const last = useRef(new Map<string, { x: number; y: number }>());
  const next = useRef(0);

  useImperativeHandle(ref, () => ({
    move(finger, x, y) {
      const from = last.current.get(finger);
      if (!from) { last.current.set(finger, { x, y }); return; }
      const length = Math.hypot(x - from.x, y - from.y);
      if (length < 4) return;
      last.current.set(finger, { x, y });
      const { place, life } = pieces.current![next.current];
      next.current = (next.current + 1) % PIECES;
      place.set({ x: (x + from.x) / 2, y: (y + from.y) / 2, length, angle: Math.atan2(y - from.y, x - from.x) });
      life.set(1);
      // Reines Ausblenden, das bleibt auch bei reduzierter Bewegung an.
      life.set(withTiming(0, { duration: FADE, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
    },
    lift(finger) { last.current.delete(finger); },
  }), []);

  return (
    <View aria-hidden pointerEvents="none" testID="spur" needsOffscreenAlphaCompositing style={[StyleSheet.absoluteFill, styles.trail]}>
      {pieces.current.map((p, i) => <Stroke key={i} {...p} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  // Durchsichtig ist die Spur als Ganzes, nicht jedes Stück: So sieht man keine Nahtstellen.
  trail: { opacity: 0.5 },
  stroke: { position: 'absolute', left: 0, top: 0, backgroundColor: colors.white },
});

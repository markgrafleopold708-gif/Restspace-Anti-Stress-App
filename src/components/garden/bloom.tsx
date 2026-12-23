import { memo, useEffect, useRef } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import type { FlowerId } from '@/logic/garden';
import { thud, tick, triumph } from '@/logic/haptics';
import { B, BED, fromLeft, HEAD, PLANTS } from './place';

const HOLD = 1500; // so lange zittert die Knospe
const BIG = 11; // Punkte je Bildpunkt, wenn sie offen ist
const COLORS: Record<FlowerId, string[]> = {
  sonne: ['#e3c27a', '#c98f3f', '#ece8df'], tulpe: ['#d98b73', '#e0a3a8', '#ece8df'], glocke: ['#b3a6d9', '#8a7bb5', '#ece8df'],
  marge: ['#ece8df', '#e3c27a', '#ffffff'], rose: ['#c4485a', '#e0a3a8', '#ece8df'],
};

const Petal = memo(function Petal({ i, color, width, height, from }: { i: number; color: string; width: number; height: number; from: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay((i * 137) % 2600, withRepeat(withTiming(1, { duration: 3600 + ((i * 331) % 1900), easing: Easing.linear }), -1)));
    return () => cancelAnimation(t);
  }, [i, t]);
  const x = ((i * 61) % 100) / 100 * width;
  const style = useAnimatedStyle(() => {
    const p = t.get();
    return { opacity: p === 0 ? 0 : Math.min(1, p * 8, (1 - p) * 5), transform: [{ translateX: x + Math.sin(p * 9 + i) * 22 }, { translateY: from + p * (height * 0.9 - from) }, { rotate: `${Math.floor(p * 8 + i) * 90}deg` }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 12, height: 12 }, style]}>
      <View style={{ width: 12, height: 6, backgroundColor: color }} />
      <View style={{ width: 6, height: 6, marginLeft: 6, backgroundColor: color }} />
    </Animated.View>
  );
});

/** Der große Moment: Stille, die Knospe zittert immer stärker, dann bricht die Blume auf und der Himmel wird warm. */
export function Bloom({ kind, open, top, warm, vibration, onOpen }: { kind: FlowerId; top: number; open: boolean; warm: SharedValue<number>; vibration: boolean; onOpen: () => void }) {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const shake = useSharedValue(0);
  const size = useSharedValue(BED.k / BIG);
  const rays = useSharedValue(0);
  const flash = useSharedValue(0);
  const opened = useRef(onOpen);

  useEffect(() => {
    const step = (a: number) => withSequence(withTiming(a, { duration: 45 }), withTiming(-a, { duration: 45 }));
    shake.set(withDelay(450, withSequence(withRepeat(step(1), 4), withRepeat(step(2.2), 4), withRepeat(step(4), 4), withTiming(0, { duration: 30 }))));
    let stop = () => {};
    // Erst leise, dann immer dichter und stärker.
    const beats = [450, 600, 740, 870, 990, 1090, 1180, 1260, 1330, 1400];
    const timers = beats.map((ms, i) => setTimeout(() => { if (vibration) (i < 5 ? tick : thud)(); }, ms));
    timers.push(setTimeout(() => {
      opened.current();
      if (vibration) stop = triumph();
      size.set(withSequence(withTiming(0.8, { duration: 60 }), withSpring(1, { damping: 7, stiffness: 120 })));
      flash.set(withSequence(withTiming(0.75, { duration: 70 }), withTiming(0, { duration: 700 })));
      warm.set(withTiming(1, { duration: 1100 }));
      rays.set(withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
    }, HOLD));
    return () => { timers.forEach(clearTimeout); stop(); };
  }, [flash, rays, shake, size, vibration, warm]);

  const foot = height - BED.y * B; // hier steht sie im Boden
  const middle = open ? width / 2 : fromLeft(width, BED.x);
  const plant = useAnimatedStyle(() => ({ transform: [{ scale: size.get() }, { rotate: `${shake.get()}deg` }] }));
  const shine = useAnimatedStyle(() => ({ opacity: rays.get(), transform: [{ scale: 0.5 + 0.5 * rays.get() }] }));
  const light = useAnimatedStyle(() => ({ opacity: flash.get() }));
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {open && <Animated.Image source={require('@/assets/garten/strahlen.png')} style={[{ position: 'absolute', left: width / 2 - 384, top: foot - 22 * BIG - 640, width: 768, height: 640, transformOrigin: 'bottom' }, shine]} />}
      <Animated.View testID={open ? 'blueht' : 'knospe'} style={[{ position: 'absolute', left: middle - 7.5 * BIG, top: foot - 30 * BIG, width: 15 * BIG, height: 30 * BIG, transformOrigin: 'bottom' }, plant]}>
        <Image source={PLANTS[kind][open ? 4 : 3]} fadeDuration={0} style={{ width: 15 * BIG, height: 30 * BIG }} />
      </Animated.View>
      {open && !still && Array.from({ length: 26 }, (_, i) => <Petal key={i} i={i} color={COLORS[kind][i % 3]} width={width} height={height} from={top + HEAD + 10} />)}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff0c8' }, light]} />
    </View>
  );
}

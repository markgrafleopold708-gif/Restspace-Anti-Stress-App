import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Movement } from '@/data/exercises';
import { colors } from '@/theme';

const HANDLE = 56;
const SNAP = { duration: 300, dampingRatio: 1 };

type Props = { value: Movement; labels: string[]; accent: string; onChange: (value: Movement) => void };

export function MovementSlider({ value, labels, accent, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const range = Math.max(1, width - HANDLE);
  const pos = useSharedValue<number>(value); // 0 bis 2, beim Ziehen auch dazwischen
  const reduced = useReducedMotion();

  const toPos = (x: number) => {
    'worklet';
    return Math.min(2, Math.max(0, ((x - HANDLE / 2) / range) * 2));
  };
  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => { 'worklet'; pos.set(toPos(e.x)); },
    onUpdate: (e) => { 'worklet'; pos.set(toPos(e.x)); },
    onFinalize: () => { 'worklet'; pos.set(reduced ? Math.round(pos.get()) : withSpring(Math.round(pos.get()), SNAP)); },
  });
  useAnimatedReaction(
    () => Math.round(pos.get()),
    (now, before) => { if (before !== null && now !== before) scheduleOnRN(onChange, now as Movement); },
  );
  const step = (d: number) => {
    const next = Math.min(2, Math.max(0, value + d)) as Movement;
    pos.set(next);
  };

  const handle = useAnimatedStyle(() => ({ transform: [{ translateX: (pos.get() / 2) * range }] }));
  const fill = useAnimatedStyle(() => ({ width: HANDLE / 2 + (pos.get() / 2) * range }));

  return (
    <GestureDetector gesture={pan}>
      <View
        testID="slider"
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Bewegung"
        accessibilityValue={{ min: 0, max: 2, now: value, text: labels[value] }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={styles.box}>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, { backgroundColor: accent }, fill]} />
        </View>
        {[0, 1, 2].map((k) => (
          <View key={k} style={[styles.mark, { left: HANDLE / 2 - 4 + (k / 2) * range }]} />
        ))}
        <Animated.View style={[styles.handle, handle]}>
          <View style={styles.dot} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  box: { height: HANDLE },
  track: { position: 'absolute', left: 0, right: 0, top: 20, height: 16, borderRadius: 6, backgroundColor: colors.track, overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  mark: { position: 'absolute', top: 24, width: 8, height: 8, backgroundColor: colors.text },
  handle: { position: 'absolute', left: 0, top: 0, width: HANDLE, height: HANDLE, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.background },
});

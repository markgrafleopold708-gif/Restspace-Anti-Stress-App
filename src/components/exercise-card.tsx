import { useEffect, useImperativeHandle, type Ref } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Exercise } from '@/data/exercises';
import { colors, radius, spacing, type Palette, type } from '@/theme';
import { Button } from './button';
import { Kiesel } from './kiesel';
import { PixelText } from './pixel-text';
import { Scene } from './scene';

export type CardHandle = { away: () => void };
type Props = { exercise: Exercise; palette: Palette; depth: number; height: number; onSkip: (id: string) => void; onStart: () => void; ref?: Ref<CardHandle> };

export function ExerciseCard({ exercise, palette, depth, height, onSkip, onStart, ref }: Props) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const leaving = useSharedValue(false);
  const { id } = exercise;

  const leave = (side: number) => {
    'worklet';
    if (leaving.get()) return;
    leaving.set(true);
    if (reduced) scheduleOnRN(onSkip, id);
    else x.set(withTiming(side * (width + 140), { duration: 260 }, (done) => { if (done) scheduleOnRN(onSkip, id); }));
  };
  useImperativeHandle(ref, () => ({ away: () => leave(-1) }));
  // Eine weggewischte Karte liegt wieder hinten im Stapel und muss zurück in die Mitte.
  useEffect(() => { if (depth > 0) { x.set(0); leaving.set(false); } }, [depth, x, leaving]);

  const pan = usePanGesture({
    enabled: depth === 0,
    activeOffsetX: [-12, 12],
    failOffsetY: [-16, 16],
    onUpdate: (e) => { 'worklet'; if (!leaving.get()) x.set(e.translationX); },
    onDeactivate: (e) => {
      'worklet';
      const far = Math.abs(e.translationX) > 100;
      const flick = Math.abs(e.translationX) > 30 && Math.abs(e.velocityX) > 500 && Math.sign(e.velocityX) === Math.sign(e.translationX);
      if (far || flick) leave(Math.sign(e.translationX));
      else x.set(withSpring(0, { duration: 400, dampingRatio: 0.8, velocity: e.velocityX }));
    },
  });
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { rotate: `${x.get() / 28}deg` }] }));

  const scene = Math.min(296, Math.round(height * 0.52));
  const stone = scene - 72;
  return (
    <View
      testID={depth === 0 ? 'top-card' : undefined}
      aria-hidden={depth > 0}
      accessibilityElementsHidden={depth > 0}
      pointerEvents={depth > 0 ? 'none' : 'auto'}
      style={[styles.place, { height, zIndex: 3 - depth, transform: [{ translateY: depth * 12 }, { scaleX: 1 - depth * 0.05 }] }]}>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, moving]}>
          <Scene palette={palette} ground={64} style={{ height: scene }}>
            <Kiesel pose={exercise.pose} size={stone} style={{ position: 'absolute', alignSelf: 'center', bottom: 16 }} />
          </Scene>
          <ScrollView bounces={false} contentContainerStyle={styles.words}>
            <PixelText size={38} heading>{exercise.name}</PixelText>
            <Text style={type.card}>{exercise.text}</Text>
            {exercise.safety && <Text style={[type.small, { marginTop: spacing.sm }]}>{exercise.safety}</Text>}
          </ScrollView>
          {exercise.kind === 'timed' && <Button title="Los geht’s" color={palette.ground} onPress={onStart} style={styles.start} />}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, top: 0 },
  card: { flex: 1, borderRadius: radius.card, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.background },
  words: { paddingHorizontal: spacing.lg, paddingTop: 14, paddingBottom: spacing.md, gap: spacing.xs },
  start: { marginHorizontal: 16, marginBottom: 16 },
});

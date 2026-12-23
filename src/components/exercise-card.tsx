import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Exercise } from '@/data/exercises';
import { colors, radius, spacing, type Palette, type } from '@/theme';
import { Button } from './button';
import { CardKiesel } from './card-kiesel';
import { PixelText } from './pixel-text';
import { Scene } from './scene';

/** So weit schaut jede Karte unter der vorigen heraus. */
export const PEEK = 14;

/** hint: Die Karte rutscht einmal kurz zur Seite und zeigt so, dass man wischen kann. */
type Props = { exercise: Exercise; palette: Palette; depth: number; height: number; hint: boolean; onSkip: (id: string) => void; onStart: () => void };

export function ExerciseCard({ exercise, palette, depth, height, hint, onSkip, onStart }: Props) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const leaving = useSharedValue(false);
  const place = useSharedValue(depth);
  const { id } = exercise;

  const leave = (side: number) => {
    'worklet';
    if (leaving.get()) return;
    leaving.set(true);
    if (reduced) scheduleOnRN(onSkip, id);
    else x.set(withTiming(side * (width + 140), { duration: 260 }, (done) => { if (done) scheduleOnRN(onSkip, id); }));
  };
  // Eine weggewischte Karte liegt wieder hinten im Stapel und muss zurück in die Mitte.
  useEffect(() => { if (depth > 0) { x.set(0); leaving.set(false); } }, [depth, x, leaving]);
  // Nach vorn rückt sie weich, nach hinten springt sie, denn da ist sie schon aus dem Bild.
  useEffect(() => {
    place.set(depth < place.get() && !reduced ? withSpring(depth, { duration: 350, dampingRatio: 1 }) : depth);
  }, [depth, place, reduced]);
  useEffect(() => {
    if (hint && !reduced) x.set(withDelay(700, withSequence(withTiming(-44, { duration: 260 }), withSpring(0, { duration: 500, dampingRatio: 0.8 }))));
  }, [hint, reduced, x]);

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

  const stacked = useAnimatedStyle(() => ({ transform: [{ translateY: place.get() * PEEK }, { scale: 1 - place.get() * 0.05 }] }));

  const scene = Math.min(330, Math.round(height * 0.55));
  return (
    <Animated.View
      testID={depth === 0 ? 'top-card' : undefined}
      aria-hidden={depth > 0}
      accessibilityElementsHidden={depth > 0}
      pointerEvents={depth > 0 ? 'none' : 'auto'}
      style={[styles.place, { height, zIndex: 9 - depth }, stacked]}>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, { borderColor: palette.ground }, moving]}>
          <Scene palette={palette} ground={64} blocks={[]} style={{ height: scene }}>
            <CardKiesel id={id} maxWidth={width - 48} maxHeight={scene - 20} style={{ position: 'absolute', alignSelf: 'center', bottom: 8 }} />
          </Scene>
          <ScrollView bounces={false} contentContainerStyle={styles.words}>
            <View
              accessible
              accessibilityActions={[{ name: 'next', label: 'Nächste Karte' }]}
              onAccessibilityAction={() => leave(-1)}>
              <PixelText size={38} heading>{exercise.name}</PixelText>
              <Text style={[type.card, { marginTop: spacing.xs }]}>{exercise.text}</Text>
              {exercise.safety && <Text style={[type.small, { marginTop: spacing.sm }]}>{exercise.safety}</Text>}
            </View>
          </ScrollView>
          {exercise.kind === 'timed' && <Button title="Los geht’s" color={palette.ground} onPress={onStart} style={styles.start} />}
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, top: 0, transformOrigin: 'bottom' },
  card: { flex: 1, borderRadius: radius.card, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 2 },
  words: { paddingHorizontal: spacing.lg, paddingTop: 14, paddingBottom: spacing.md },
  start: { marginHorizontal: 16, marginBottom: 16 },
});

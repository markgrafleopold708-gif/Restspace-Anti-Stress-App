import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { AirStream } from '@/components/air-stream';
import { Button } from '@/components/button';
import { Kiesel } from '@/components/kiesel';
import { PixelText } from '@/components/pixel-text';
import { GRASS, Scene } from '@/components/scene';
import { breathAt, BREATHS_PER_MINUTE, pulsesUntil, type Phase } from '@/logic/breathing';
import { exhaleTap, inhaleTap } from '@/logic/haptics';
import { settings, words as calmWords } from '@/logic/personal';
import { colors, palettes, type, type SceneId } from '@/theme';

const GENTLE = 'Atme sanft, nicht besonders tief. Wird dir schwindlig, atme normal weiter.';

export default function Breathe() {
  const { feeling } = useLocalSearchParams<{ feeling: string }>();
  if (!feeling || !Object.hasOwn(palettes, feeling)) return <Redirect href="/" />;
  return <Exercise scene={feeling as SceneId} />;
}

function words(phase: Phase, breath: number, panic: boolean, calm: string[]): [string, string] {
  if (phase === 'lead') return [panic ? 'Atme mit mir' : 'Gleich geht’s los', GENTLE];
  if (phase === 'done') return panic ? ['Gut gemacht', 'Ist die Angst noch da? Dann atme einfach noch einmal mit.'] : ['Geschafft', ''];
  return [phase === 'in' ? 'Einatmen' : 'Ausatmen', panic && calm.length > 0 ? calm[Math.floor(breath / 6) % calm.length] : ''];
}

function Exercise({ scene }: { scene: SceneId }) {
  useKeepAwake();
  const panic = scene === 'panik';
  const { minutes, vibration } = settings.use();
  const calm = calmWords.use();
  const breaths = minutes * BREATHS_PER_MINUTE;
  const palette = palettes[scene];
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [now, setNow] = useState<{ phase: Phase; breath: number }>({ phase: 'lead', breath: 0 });
  const update = useCallback((phase: Phase, breath: number) => setNow({ phase, breath }), []);
  const tap = useCallback((inhale: boolean) => { if (vibration) (inhale ? inhaleTap : exhaleTap)(); }, [vibration]);

  // Gezählt wird vergangene Zeit, nicht Bilder: Ruckler verschieben den Takt nicht.
  const elapsed = useSharedValue(0);
  const clock = useFrameCallback((frame) => {
    'worklet';
    const ms = frame.timeSincePreviousFrame ?? 0;
    // Eine große Lücke heißt: Die App war im Hintergrund. Dann geht es an derselben Stelle weiter.
    if (ms < 1000) elapsed.set(elapsed.get() + ms / 1000);
  });
  const { phase, breath } = now;
  const done = phase === 'done';
  useEffect(() => {
    clock.setActive(!done);
    const sub = AppState.addEventListener('change', (s) => clock.setActive(s === 'active' && !done));
    return () => { sub.remove(); clock.setActive(false); };
  }, [clock, done]);

  useAnimatedReaction(
    () => { const b = breathAt(elapsed.get(), breaths); return `${b.phase}:${b.breath}`; },
    (is, was) => {
      if (was === null || is === was) return;
      const b = breathAt(elapsed.get(), breaths);
      scheduleOnRN(update, b.phase, b.breath);
    },
  );
  useAnimatedReaction(
    () => pulsesUntil(elapsed.get(), breaths),
    (is, was) => { if (was !== null && is > was) scheduleOnRN(tap, breathAt(elapsed.get(), breaths).phase === 'in'); },
  );

  const [title, text] = words(phase, breath, panic, calm);
  useEffect(() => { AccessibilityInfo.announceForAccessibility(title); }, [title]);

  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  // Kiesel bekommt den Platz zwischen Text und Fortschritt, höchstens die Größe aus dem Entwurf.
  const feet = low + 162;
  const size = Math.round(Math.min(280, (height - top - 64 - (panic ? 168 : 134) - feet) / 1.15));
  const body = useAnimatedStyle(() => {
    const b = breathAt(elapsed.get(), breaths);
    const still = reduced || b.phase === 'done';
    return { transform: [{ scaleX: still ? 1 : 0.96 + 0.14 * b.lungs }, { scaleY: still ? 0.95 : 0.7 + 0.45 * b.lungs }] };
  });

  const again = () => { elapsed.set(0); setNow({ phase: 'lead', breath: 0 }); };
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Scene palette={palette} ground={feet + 52} blocks={GRASS} style={{ flex: 1 }}>
      <View style={[styles.words, { top: top + 64 }]}>
        <PixelText size={60} align="center" heading>{title}</PixelText>
        {panic && phase === 'lead' && <Text style={[type.card, styles.line, { fontWeight: '700' }]}>Im Auto? Halt erst sicher an.</Text>}
        {text !== '' && <Text style={[type.card, styles.line]}>{text}</Text>}
      </View>
      <View style={[styles.stone, { bottom: feet, width: size, height: size }]}>
        <Animated.View style={[{ width: size, height: size, transformOrigin: '50% 96%' }, body]}>
          <Kiesel pose="einatmen" size={size} style={[styles.pose, { opacity: phase === 'in' || phase === 'lead' ? 1 : 0 }]} />
          <Kiesel pose="ausatmen" size={size} style={[styles.pose, { opacity: phase === 'out' ? 1 : 0 }]} />
          <Kiesel pose="geschafft" size={size} style={[styles.pose, { opacity: done ? 1 : 0 }]} />
        </Animated.View>
        {!reduced && <AirStream elapsed={elapsed} breaths={breaths} k={size / 280} />}
      </View>
      <View accessible aria-label={`${breath} von ${breaths} Atemzügen`} style={[styles.progress, { bottom: low + 94, gap: breaths > 18 ? 4 : 7 }]}>
        {Array.from({ length: breaths }, (_, i) => (
          <View key={i} testID={i < breath ? 'done-breath' : undefined} style={[styles.pebble, { width: breaths > 18 ? 7 : 10, backgroundColor: i < breath ? colors.text : palette.sky }]} />
        ))}
      </View>
      <View style={[styles.buttons, { bottom: low }]}>
        {done && <Button title="Noch mal" color={palette.sky} onPress={again} style={{ flex: 1 }} />}
        <Button title={done ? 'Fertig' : 'Beenden'} color={palette.sky} onPress={leave} style={{ flex: 1 }} />
      </View>
    </Scene>
  );
}

const styles = StyleSheet.create({
  words: { position: 'absolute', left: 20, right: 20 },
  line: { textAlign: 'center', marginTop: 8 },
  stone: { position: 'absolute', alignSelf: 'center' },
  pose: { position: 'absolute', left: 0, top: 0 },
  progress: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center' },
  pebble: { height: 8 },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

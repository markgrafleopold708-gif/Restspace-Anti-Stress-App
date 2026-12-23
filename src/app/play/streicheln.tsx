import { useKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useFrameCallback, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { Button } from '@/components/button';
import { PixelText } from '@/components/pixel-text';
import { GRASS, Scene } from '@/components/scene';
import { goBack, TopBar } from '@/components/top-bar';
import { strongThud, thud } from '@/logic/haptics';
import { settings } from '@/logic/personal';
import { moodOf, onStone, PULSE, START, stroke, TOO_FAST, type Mood } from '@/logic/stroke';
import { palettes, type } from '@/theme';

const FACES = {
  links: require('@/assets/mitmachen/streicheln-links.png'),
  mitte: require('@/assets/mitmachen/streicheln-mitte.png'),
  rechts: require('@/assets/mitmachen/streicheln-rechts.png'),
  halb: require('@/assets/mitmachen/streicheln-halb.png'),
  wohl: require('@/assets/mitmachen/streicheln-wohl.png'),
};
type Face = keyof typeof FACES;
const HINTS: Record<Mood, string> = {
  wach: 'Streich langsam mit dem Finger über den Stein.',
  halb: 'Er wird schon ganz weich um die Augen.',
  wohl: 'Das tut ihm gut. Bleib, solange du magst.',
};
const HURRY = 'Noch ein bisschen langsamer.';
const palette = palettes.nervoes;

export default function Stroke() {
  useKeepAwake();
  const { vibration } = settings.use();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  // Kiesel besteht aus 28 Blöcken, jeder Block bekommt ganze Punkte.
  const size = Math.floor(Math.min(width - 24, 420, height - top - 278 - low) / 28) * 28;
  const feet = Math.round(low + 118 + (height - top - 278 - low - size) * 0.35); // auf großen iPhones steht er etwas höher

  const [mood, setMood] = useState<Mood>('wach');
  const [look, setLook] = useState<Face>('mitte');
  const [hurry, setHurry] = useState(false);
  const [done, setDone] = useState(false);

  const state = useSharedValue(START);
  const feeling = useSharedValue<Mood>('wach');
  const touching = useSharedValue(false);
  const moved = useSharedValue(0);
  const side = useSharedValue(0); // -1 links bis 1 rechts, wo der Finger ist
  const lean = useSharedValue(0);
  const time = useSharedValue(0);

  // Kiesel schnurrt: erst spürbar, und kräftiger, sobald er sich wohlfühlt.
  const lastPurr = useRef(0);
  const purr = useCallback(() => {
    if (!vibration || Date.now() - lastPurr.current < 55) return; // dichter verschwimmt es
    lastPurr.current = Date.now();
    if (mood === 'wach') thud();
    else strongThud();
  }, [mood, vibration]);

  const clock = useFrameCallback((frame) => {
    'worklet';
    const ms = Math.min(50, frame.timeSincePreviousFrame ?? 0);
    const next = stroke(state.get(), moved.get(), ms / 1000, touching.get());
    moved.set(0);
    state.set(next);
    feeling.set(moodOf(next.calm, feeling.get()));
    time.set(time.get() + ms / 1000);
    // Er lehnt sich der Hand entgegen, weich und mit etwas Verzögerung.
    lean.set(lean.get() + ((touching.get() ? side.get() : 0) - lean.get()) * Math.min(1, ms / 260));
  }, false);
  useEffect(() => {
    clock.setActive(!done);
    const sub = AppState.addEventListener('change', (s) => clock.setActive(s === 'active' && !done));
    return () => { sub.remove(); clock.setActive(false); };
  }, [clock, done]);

  useAnimatedReaction(() => feeling.get(), (is, was) => { if (was !== null && is !== was) scheduleOnRN(setMood, is); });
  useAnimatedReaction(() => Math.floor(state.get().way / PULSE), (is, was) => { if (was !== null && is > was) scheduleOnRN(purr); });
  useAnimatedReaction(() => state.get().speed > TOO_FAST, (is, was) => { if (was !== null && is !== was) scheduleOnRN(setHurry, is); });
  useAnimatedReaction(
    (): Face => (!touching.get() || Math.abs(side.get()) < 0.3 ? 'mitte' : side.get() < 0 ? 'links' : 'rechts'),
    (is, was) => { if (was !== null && is !== was) scheduleOnRN(setLook, is); },
  );

  const pan = usePanGesture({
    enabled: !done,
    minDistance: 0,
    onUpdate: (e) => {
      'worklet';
      const on = onStone(e.x, e.y, size);
      touching.set(on);
      side.set(Math.max(-1, Math.min(1, (e.x - size / 2) / (size / 2))));
      if (on) moved.set(moved.get() + Math.hypot(e.changeX, e.changeY));
    },
    onFinalize: () => { 'worklet'; touching.set(false); },
  });
  // VoiceOver: doppelt tippen streicht einmal über den Stein.
  const activate = () => {
    purr();
    const s = state.get();
    state.set({ ...s, calm: Math.min(1, s.calm + 0.2), alone: 0 });
  };

  const face: Face = mood === 'wach' ? look : mood;
  const body = useAnimatedStyle(() => {
    if (reduced) return {};
    const breath = Math.sin(time.get() * 1.5) * 0.012 * (0.4 + state.get().calm);
    return { transform: [{ translateX: lean.get() * 7 }, { rotate: `${lean.get() * 2.5}deg` }, { scaleX: 1 - breath }, { scaleY: 1 + breath - state.get().calm * 0.03 }] };
  });
  const warm = useAnimatedStyle(() => ({ opacity: state.get().calm * 0.14 }));

  const title = done ? 'Schön war das' : 'Kiesel streicheln';
  const text = done ? 'Kiesel freut sich, wenn du wiederkommst.' : HINTS[mood];
  useEffect(() => { AccessibilityInfo.announceForAccessibility(text); }, [text]);
  const end = () => { touching.set(false); lean.set(reduced ? 0 : withTiming(0, { duration: 400 })); setHurry(false); setDone(true); };
  const again = () => { state.set(START); feeling.set('wach'); setMood('wach'); setLook('mitte'); setDone(false); };

  return (
    <Scene palette={palette} ground={feet + 28} blocks={GRASS} style={{ flex: 1 }}>
      <View style={[styles.words, { top }]} pointerEvents="box-none">
        <TopBar />
        <PixelText size={42} align="center" heading>{title}</PixelText>
        <Text style={[type.body, { textAlign: 'center', marginTop: 4 }]}>{hurry ? HURRY : text}</Text>
      </View>
      <GestureDetector gesture={pan}>
        <View
          testID="touch" accessible role={done ? 'img' : 'button'} aria-label={done ? 'Kiesel' : 'Kiesel streicheln'}
          accessibilityActions={done ? [] : [{ name: 'activate' }]} onAccessibilityAction={activate}
          style={[styles.stone, { bottom: feet, width: size, height: size }]}>
          <Animated.View style={[{ width: size, height: size, transformOrigin: '50% 96%' }, body]}>
            {(Object.keys(FACES) as Face[]).map((f) => (
              <Image key={f} testID={(done ? 'wohl' : face) === f ? `face-${f}` : undefined} source={FACES[f]} fadeDuration={0} style={[styles.layer, { width: size, height: size, opacity: (done ? 'wohl' : face) === f ? 1 : 0 }]} />
            ))}
            <Animated.Image source={FACES.mitte} fadeDuration={0} style={[styles.layer, { width: size, height: size, tintColor: '#e0935f' }, warm]} />
          </Animated.View>
        </View>
      </GestureDetector>
      <View style={[styles.buttons, { bottom: low }]}>
        {done && <Button title="Noch mal" color={palette.sky} onPress={again} style={{ flex: 1 }} />}
        <Button title={done ? 'Fertig' : 'Beenden'} color={palette.sky} onPress={done ? goBack : end} style={{ flex: 1 }} />
      </View>
    </Scene>
  );
}

const styles = StyleSheet.create({
  words: { position: 'absolute', left: 20, right: 20 },
  stone: { position: 'absolute', alignSelf: 'center' },
  layer: { position: 'absolute', left: 0, top: 0 },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

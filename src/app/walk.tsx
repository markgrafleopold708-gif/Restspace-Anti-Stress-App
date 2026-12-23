import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Linking, Pressable, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Button } from '@/components/button';
import { Kiesel } from '@/components/kiesel';
import { usePagePadding } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { Scene } from '@/components/scene';
import { goBack } from '@/components/top-bar';
import { askForSteps, stepsSince, watchSteps, type StepAccess } from '@/logic/steps';
import { catchUp, farewell, withDots } from '@/logic/walk';
import { palettes, type, type SceneId } from '@/theme';

const BLOCK = 5;
const STRIDE = 6 * BLOCK; // so weit zieht der Boden pro Schritt vorbei

type Walk = {
  scene: SceneId;
  title: string;
  hint: string;
  /** Schritte pro Sekunde, wenn Kiesel ohne Schrittzähler läuft */
  pace: number;
  /** Das Handy soll in die Tasche: Der Bildschirm darf ausgehen. */
  pocket?: boolean;
  images: Record<'one' | 'two' | 'far' | 'middle' | 'near', ImageSourcePropType>;
};

// Gezeichnet mit docs/design/kiesel/spaziergang.py
const WALKS: Record<string, Walk> = {
  gehen: {
    scene: 'nervoes', title: 'Geh einfach los', hint: 'Kiesel läuft mit. Schau dabei auf den Weg, nicht aufs Handy.', pace: 1.9,
    images: {
      one: require('@/assets/spaziergang/gehen-1.png'), two: require('@/assets/spaziergang/gehen-2.png'),
      far: require('@/assets/spaziergang/gehen-fern.png'), middle: require('@/assets/spaziergang/gehen-mitte.png'), near: require('@/assets/spaziergang/gehen-nah.png'),
    },
  },
  runde: {
    scene: 'wuetend', title: 'Ganz langsam', hint: 'Du musst nicht mitzählen, das macht Kiesel. Schau einfach auf den Weg.', pace: 1,
    images: {
      one: require('@/assets/spaziergang/runde-1.png'), two: require('@/assets/spaziergang/runde-2.png'),
      far: require('@/assets/spaziergang/runde-fern.png'), middle: require('@/assets/spaziergang/runde-mitte.png'), near: require('@/assets/spaziergang/runde-nah.png'),
    },
  },
  licht: {
    scene: 'niedergeschlagen', title: 'Pack mich ein', hint: 'Steck das Handy in die Tasche und geh raus. Kiesel zählt auch dort mit.', pace: 1.5, pocket: true,
    images: {
      one: require('@/assets/spaziergang/licht-1.png'), two: require('@/assets/spaziergang/licht-2.png'),
      far: require('@/assets/spaziergang/licht-fern.png'), middle: require('@/assets/spaziergang/licht-mitte.png'), near: require('@/assets/spaziergang/licht-nah.png'),
    },
  },
};

export default function WalkPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!id || !Object.hasOwn(WALKS, id)) return <Redirect href="/" />;
  return <Together walk={WALKS[id]} />;
}

function StayAwake() {
  useKeepAwake();
  return null;
}

/** Ein Landschaftsstreifen, der sich endlos wiederholt. speed: 1 = so schnell wie der Boden */
function Strip({ source, steps, speed, columns, rows, bottom }: { source: ImageSourcePropType; steps: SharedValue<number>; speed: number; columns: number; rows: number; bottom: number }) {
  const { width } = useWindowDimensions();
  const length = columns * BLOCK;
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: -((steps.get() * STRIDE * speed) % length) }] }));
  return (
    <Animated.View style={[styles.strip, { bottom }, moving]}>
      {Array.from({ length: Math.ceil(width / length) + 1 }, (_, i) => <Image key={i} source={source} fadeDuration={0} style={{ width: length, height: rows * BLOCK }} />)}
    </Animated.View>
  );
}

function Together({ walk }: { walk: Walk }) {
  const palette = palettes[walk.scene];
  const { top, bottom } = usePagePadding();
  const reduced = useReducedMotion();
  const [access, setAccess] = useState<StepAccess | 'asking'>('asking');
  const [start, setStart] = useState(() => Date.now());
  const [count, setCount] = useState(0); // was gerade zu sehen ist
  const [total, setTotal] = useState(0); // was das iPhone gemeldet hat
  const [done, setDone] = useState(false);
  const target = useSharedValue(0);
  const shown = useSharedValue(0);
  const counting = access === 'on';

  const report = useCallback((steps: number) => {
    target.set(Math.max(target.get(), steps));
    setTotal((t) => Math.max(t, steps));
  }, [target]);

  useEffect(() => { askForSteps().then(setAccess); }, []);
  useEffect(() => {
    if (!counting || done) return;
    return watchSteps(report);
  }, [counting, done, report, start]);
  // Zurück aus der Tasche oder aus den Einstellungen: nachsehen, was sich getan hat.
  useEffect(() => {
    let current = true;
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active' || done) return;
      if (counting) stepsSince(start).then((n) => { if (current) report(n); });
      else if (access === 'denied') askForSteps().then((a) => { if (current) setAccess(a); });
    });
    return () => { current = false; sub.remove(); };
  }, [access, counting, done, report, start]);

  const { pace } = walk;
  const clock = useFrameCallback((frame) => {
    'worklet';
    const seconds = Math.min(100, frame.timeSincePreviousFrame ?? 0) / 1000;
    if (counting) shown.set(catchUp(shown.get(), target.get(), seconds));
    else shown.set(shown.get() + pace * seconds);
  }, false);
  const walking = !done && access !== 'asking';
  useEffect(() => { clock.setActive(walking); return () => clock.setActive(false); }, [clock, walking]);
  useAnimatedReaction(() => Math.floor(shown.get()), (is, was) => { if (counting && is !== was) scheduleOnRN(setCount, is); }, [counting]);

  const finish = () => {
    setDone(true);
    if (counting) stepsSince(start).then(report); // die letzten Schritte kommen sonst zu spät
  };
  const again = () => {
    target.set(0);
    shown.set(0);
    setCount(0);
    setTotal(0);
    setStart(Date.now());
    setDone(false);
  };

  const still = useSharedValue(0);
  const scenery = reduced ? still : shown;
  const one = useAnimatedStyle(() => ({ opacity: !done && Math.floor(scenery.get()) % 2 === 1 ? 1 : 0 }), [done, scenery]);
  const two = useAnimatedStyle(() => ({ opacity: !done && Math.floor(scenery.get()) % 2 === 0 ? 1 : 0 }), [done, scenery]);
  // Die Sonne steigt mit jedem Schritt ein wenig, nach 200 steht sie ganz oben.
  const sun = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - Math.min(1, shown.get() / 200)) * 100 }] }));

  const numbers = counting && count > 0;
  const title = done ? 'Geschafft' : numbers ? withDots(count) : walk.title;
  const text = done ? farewell(total)
    : access === 'denied' ? 'Kiesel darf deine Schritte nicht zählen. Zusammen gehen könnt ihr trotzdem.'
    : numbers ? (count === 1 ? 'Schritt mit Kiesel' : 'Schritte mit Kiesel')
    : walk.hint;
  useEffect(() => { AccessibilityInfo.announceForAccessibility(done ? 'Geschafft' : walk.title); }, [done, walk.title]);

  const ground = bottom + 170;
  return (
    <Scene palette={palette} ground={ground} blocks={[]} style={{ flex: 1 }}>
      {!walk.pocket && !done && <StayAwake />}
      <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
        {walk.pocket && <Animated.Image source={require('@/assets/spaziergang/sonne.png')} fadeDuration={0} style={[styles.sun, { bottom: ground + 150 }, sun]} />}
        <Strip source={walk.images.far} steps={scenery} speed={0.15} columns={96} rows={30} bottom={ground} />
        <Strip source={walk.images.middle} steps={scenery} speed={0.55} columns={128} rows={24} bottom={ground} />
        <View style={[styles.kiesel, { bottom: ground - 20 }]}>
          <Animated.Image source={walk.images.one} fadeDuration={0} style={[styles.frame, one]} />
          <Animated.Image source={walk.images.two} fadeDuration={0} style={[styles.frame, two]} />
          {done && <Kiesel pose="geschafft" size={28 * BLOCK} style={styles.cheer} />}
        </View>
        <Strip source={walk.images.near} steps={scenery} speed={1} columns={128} rows={12} bottom={ground - 88} />
      </View>
      <View style={[styles.words, { top: top + 44 }]}>
        <PixelText size={numbers && !done ? 96 : 56} align="center" heading>{title}</PixelText>
        <Text style={[type.card, styles.line]}>{text}</Text>
        {counting && !done && count === 0 && <Text style={[type.small, styles.line]}>Die Zahl kommt nach ein paar Schritten.</Text>}
        {access === 'denied' && !done && (
          <Pressable role="button" onPress={() => { Linking.openSettings(); }} style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}>
            <Text style={type.action}>In den Einstellungen erlauben</Text>
          </Pressable>
        )}
      </View>
      <View style={[styles.buttons, { bottom }]}>
        {done && <Button title="Noch mal" color={palette.sky} onPress={again} style={{ flex: 1 }} />}
        <Button title={done ? 'Fertig' : 'Beenden'} color={palette.sky} onPress={done ? goBack : finish} style={{ flex: 1 }} />
      </View>
    </Scene>
  );
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', left: 0, flexDirection: 'row' },
  sun: { position: 'absolute', right: 40, width: 9 * BLOCK, height: 9 * BLOCK },
  kiesel: { position: 'absolute', alignSelf: 'center', width: 40 * BLOCK, height: 36 * BLOCK },
  frame: { position: 'absolute', left: 0, top: 0, width: 40 * BLOCK, height: 36 * BLOCK },
  cheer: { position: 'absolute', left: 6 * BLOCK, top: 8 * BLOCK },
  words: { position: 'absolute', left: 20, right: 20 },
  line: { textAlign: 'center', marginTop: 6 },
  link: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

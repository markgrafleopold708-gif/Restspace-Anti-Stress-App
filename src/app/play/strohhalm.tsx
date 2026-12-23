import { useKeepAwake } from 'expo-keep-awake';
import { memo, useEffect, useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { PixelText } from '@/components/pixel-text';
import { GRASS, Scene } from '@/components/scene';
import { goBack, TopBar } from '@/components/top-bar';
import { useSteps } from '@/hooks/use-steps';
import { STRAW, taps } from '@/logic/guided';
import { exhaleTap, strongThud, thud } from '@/logic/haptics';
import { settings } from '@/logic/personal';
import { palettes, type } from '@/theme';

const palette = palettes.nervoes;
const DOTS = 16;
type Air = { index: number; block: number; going: 'in' | 'out'; way: SharedValue<number> };

// Plätze in Blöcken des Bildes: Mund, Höhe des Mundes über dem Boden
const MOUTH = 15.5;
const LIFT = 10;
const SWELL = 0.18; // so viel höher wird Kiesel mit voller Lunge

/** Rein: von der Seite unter den Strohhalm, hinauf, um den Knick und zum Mund. Raus: Luft aus dem Mund nach beiden Seiten. */
const Puff = memo(function Puff({ index, block, going, way }: Air) {
  const style = useAnimatedStyle(() => {
    const q = way.get();
    const c = (q * (going === 'in' ? 4 : 5) + index / DOTS) % 1;
    let x: number;
    let y: number;
    if (going === 'out') {
      const side = index % 2 ? 1 : -1;
      x = MOUTH + side * (3 + 17 * c);
      y = 25 + (((index * 7) % 9) - 4) * c * 1.1 + Math.sin(c * 14 + index) * 0.8;
    } else {
      const spread = ((index * 5) % 9) - 4;
      const far = 1 - c / 0.45;
      const inside = ((c - 0.45) / 0.55) * 19; // 5 Blöcke hoch, dann 14 zur Seite
      x = c < 0.45 ? 31.5 + 11 * far : inside < 5 ? 31 : 31 - (inside - 5);
      y = c < 0.45 ? 31 + Math.sin(far * 3) * 3 + spread * far * 0.9 : inside < 5 ? 30 - inside : 24;
    }
    return {
      opacity: Math.min(1, q * 10, (1 - q) * 10, c * 8, (1 - c) * 6),
      transform: [{ translateX: Math.round(x) * block }, { translateY: Math.round(y) * block }],
    };
  });
  return <Animated.View style={[styles.free, { width: block, height: block, backgroundColor: going === 'in' ? '#93b4d1' : '#ece8df' }, style]} />;
});

export default function Straw() {
  useKeepAwake();
  const { vibration } = settings.use();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  const { index, step, done, active, again, end } = useSteps(STRAW);
  const [finished, setFinished] = useState(false); // bis zum Schluss mitgemacht oder vorher beendet?
  const breath = step?.breath;
  const block = Math.floor(Math.min((width - 30) / 40, (height - top - low - 300) / 40));

  const way = useSharedValue(0);
  const lungs = useSharedValue(0);
  const [flap, setFlap] = useState(false);
  useEffect(() => {
    way.set(0);
    if (!active || !breath || !step) { lungs.set(withTiming(0, { duration: 300 })); return; }
    const duration = step.seconds * 1000;
    way.set(withTiming(1, { duration, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
    lungs.set(withTiming(breath === 'in' ? 1 : 0, { duration, easing: Easing.inOut(Easing.quad) }));
    if (breath === 'out') setFinished(true);
    // Beim Einsaugen wird das Tippen immer kräftiger, beim Schnauben flattert es und wird leiser.
    const every = breath === 'in' ? 260 : 110;
    const all = taps(step.seconds, every);
    const timers = all.map((ms, i) => setTimeout(() => {
      const part = i / all.length;
      if (breath === 'out') setFlap(i % 2 === 1);
      if (vibration) (breath === 'in' ? (part < 0.5 ? thud : strongThud) : part < 0.35 ? strongThud : part < 0.7 ? thud : exhaleTap)();
    }, ms));
    return () => timers.forEach(clearTimeout);
  }, [active, breath, index, lungs, step, vibration, way]);

  const body = useAnimatedStyle(() => ({ transform: [{ scaleX: still ? 1 : 1 + 0.08 * lungs.get() }, { scaleY: still ? 1 : 0.96 + SWELL * lungs.get() }] }));
  // Der Strohhalm bleibt immer gleich groß. Er wandert nur mit dem Mund mit, zum Ausatmen nimmt Kiesel ihn zur Seite.
  const away = useSharedValue(0);
  const drinking = !done && breath !== 'out';
  useEffect(() => { away.set(withTiming(drinking ? 0 : 1, { duration: 260, easing: Easing.out(Easing.quad) })); }, [away, drinking]);
  const aside = useAnimatedStyle(() => ({ transform: [{ translateX: 4 * block * away.get() }] }));
  const straw = useAnimatedStyle(() => ({ transform: [{ translateY: still ? 0 : LIFT * (0.04 - SWELL * lungs.get()) * (1 - away.get()) * block }] }));
  const title = step?.title ?? (finished ? 'Gut gemacht' : 'Bis bald');
  const text = step?.text ?? (finished ? 'Ein Atemzug reicht schon. Noch einer geht immer.' : 'Der Strohhalm läuft nicht weg.');
  const picture = { width: 40 * block, height: 36 * block };
  const look = done ? 'froh' : breath === 'out' ? (flap && !still ? 'b' : 'a') : 'saugt';

  return (
    <Scene palette={palette} ground={low + 150} blocks={GRASS} style={{ flex: 1 }}>
      <View style={[styles.words, { top }]} pointerEvents="box-none">
        <TopBar />
        <View pointerEvents="none">
          <PixelText size={42} align="center" heading>{title}</PixelText>
          <Text style={[type.card, { textAlign: 'center', marginTop: 4 }]}>{text}</Text>
        </View>
      </View>
      <View pointerEvents="none" style={[picture, { position: 'absolute', alignSelf: 'center', bottom: low + 112 }]}>
        <Animated.View accessible role="img" aria-label="Kiesel mit Strohhalm" style={[picture, { transformOrigin: [MOUTH * block, 36 * block, 0] }, body]}>
          <Image source={require('@/assets/mitmachen/strohhalm-saugt.png')} fadeDuration={0} style={[styles.free, picture, { opacity: look === 'saugt' ? 1 : 0 }]} />
          <Image source={require('@/assets/mitmachen/strohhalm-schnaubt-0.png')} fadeDuration={0} style={[styles.free, picture, { opacity: look === 'a' ? 1 : 0 }]} />
          <Image source={require('@/assets/mitmachen/strohhalm-schnaubt-1.png')} fadeDuration={0} style={[styles.free, picture, { opacity: look === 'b' ? 1 : 0 }]} />
          <Image source={require('@/assets/mitmachen/strohhalm-froh.png')} fadeDuration={0} style={[styles.free, picture, { opacity: look === 'froh' ? 1 : 0 }]} />
        </Animated.View>
        <Animated.View style={[styles.free, picture, aside]}>
          <Animated.View style={[styles.free, picture, straw]}>
            <Image source={require('@/assets/mitmachen/strohhalm-halm.png')} fadeDuration={0} style={picture} />
            {breath === 'in' && !still && Array.from({ length: DOTS }, (_, i) => <Puff key={i} index={i} block={block} going="in" way={way} />)}
          </Animated.View>
        </Animated.View>
        {breath === 'out' && !still && Array.from({ length: DOTS }, (_, i) => <Puff key={i} index={i} block={block} going="out" way={way} />)}
      </View>
      <View style={[styles.buttons, { bottom: low }]}>
        {done && <Button title="Noch mal" color={palette.sky} onPress={() => { setFinished(false); again(); }} style={{ flex: 1 }} />}
        <Button title={done ? 'Fertig' : 'Beenden'} color={palette.sky} onPress={done ? goBack : () => { setFinished(false); end(); }} style={{ flex: 1 }} />
      </View>
    </Scene>
  );
}

const styles = StyleSheet.create({
  free: { position: 'absolute', left: 0, top: 0 },
  words: { position: 'absolute', left: 20, right: 20 },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

import { useKeepAwake } from 'expo-keep-awake';
import { memo, useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { PixelText } from '@/components/pixel-text';
import { goBack, TopBar } from '@/components/top-bar';
import { blockFor, CITY, lineFor, toggle, warmth, type WindowPicture } from '@/logic/city';
import { thud } from '@/logic/haptics';
import { settings } from '@/logic/personal';
import { palettes, type } from '@/theme';

const PICTURES: Record<WindowPicture, number> = {
  leer: require('@/assets/mitmachen/fenster-leer.png'),
  katze: require('@/assets/mitmachen/fenster-katze.png'),
  pflanze: require('@/assets/mitmachen/fenster-pflanze.png'),
  lampe: require('@/assets/mitmachen/fenster-lampe.png'),
  vorhang: require('@/assets/mitmachen/fenster-vorhang.png'),
  buecher: require('@/assets/mitmachen/fenster-buecher.png'),
  stein: require('@/assets/mitmachen/fenster-stein.png'),
};
const INSIDE: Record<WindowPicture, string> = {
  leer: 'warmes Licht', katze: 'eine Katze', pflanze: 'eine Pflanze', lampe: 'eine Lampe', vorhang: 'ein Vorhang', buecher: 'ein Bücherregal', stein: 'ein kleiner Stein',
};
const COLD = { sky: '#131b26', street: '#1a2531' };
const WARM = { sky: '#3b3040', street: '#54403d' };
// Sterne in Blöcken, von der linken oberen Ecke der Stadt aus
const STARS = [[14, 5], [23, 11], [49, 4], [60, 8], [12, -9], [24, -16], [36, -6], [47, -20], [58, -11], [17, -27], [53, -32]];
const ALL = CITY.fenster.length;
const ALL_LIT = CITY.fenster.map((_, i) => i);
const palette = palettes.niedergeschlagen;
// Reines Überblenden, kein Bewegen: Das bleibt auch bei reduzierter Bewegung an.
const fade = (duration: number) => ({ duration, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.Never });

const Light = memo(function Light({ index, on, block, off, onPress }: { index: number; on: boolean; block: number; off: number; onPress: (i: number) => void }) {
  const w = CITY.fenster[index];
  const picture = w.bild as WindowPicture;
  const glow = useSharedValue(on ? 1 : 0);
  useEffect(() => { glow.set(withTiming(on ? 1 : 0, fade(on ? 420 : 260))); }, [glow, on]);
  const shine = useAnimatedStyle(() => ({ opacity: glow.get() }));
  return (
    <Pressable
      testID={`window-${index}`} role="switch" aria-checked={on} aria-label={on ? `Fenster ${index + 1}, ${INSIDE[picture]}` : `Fenster ${index + 1}, dunkel`}
      onPress={() => onPress(index)}
      style={{ position: 'absolute', left: off + w.x * block, top: w.y * block, width: CITY.feld[0] * block, height: CITY.feld[1] * block }}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (w.glas[0] - 2 - w.x) * block, top: (w.glas[1] - 2 - w.y) * block }, shine]}>
        <Image source={PICTURES[picture]} fadeDuration={0} style={{ width: 10 * block, height: 11 * block }} />
      </Animated.View>
    </Pressable>
  );
});

export default function Lights() {
  useKeepAwake();
  const { vibration } = settings.use();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  const street = low + 82; // unter der Stadt, dort liegen die Knöpfe
  const block = blockFor(width, height - top - 132 - street);
  const off = Math.round((width - CITY.breit * block) / 2);
  const picture = { width: CITY.breit * block, height: CITY.hoch * block };

  const [lit, setLit] = useState<number[]>(ALL_LIT);
  const [done, setDone] = useState(false);
  const warm = useSharedValue(1);
  const share = warmth(lit.length, ALL);
  useEffect(() => { warm.set(withTiming(share, fade(1400))); }, [share, warm]);
  const warming = useAnimatedStyle(() => ({ opacity: warm.get() }));
  const stars = useAnimatedStyle(() => ({ opacity: 0.85 - 0.65 * warm.get() }));

  const press = useCallback((i: number) => {
    if (vibration) thud(); // wie ein kleiner Schalter
    setLit((l) => toggle(l, i));
  }, [vibration]);

  const title = done ? 'Gute Nacht, Stadt' : 'Lichter ausknipsen';
  const text = done ? (lit.length > 0 ? 'Die anderen machen später aus.' : 'Jetzt ist überall Ruhe.') : lineFor(lit.length, ALL);
  useEffect(() => { AccessibilityInfo.announceForAccessibility(text); }, [text]);
  const asleep = done || lit.length <= ALL / 2;
  const again = () => { setLit(ALL_LIT); setDone(false); };

  return (
    <View style={{ flex: 1, backgroundColor: COLD.sky, overflow: 'hidden' }}>
      <View style={[styles.street, { height: street, backgroundColor: COLD.street }]} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: WARM.sky }, warming]}>
        <View style={[styles.street, { height: street, backgroundColor: WARM.street }]} />
      </Animated.View>
      <Animated.View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, stars]}>
        {STARS.map(([x, y]) => ({ left: off + x * block, top: height - street - picture.height + y * block })).filter((s) => s.top > top + 144).map((s) => (
          <View key={s.left} style={{ position: 'absolute', ...s, width: 4, height: 4, backgroundColor: '#cdd6e0' }} />
        ))}
      </Animated.View>

      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: street, height: picture.height }}>
        <Image aria-hidden source={require('@/assets/mitmachen/stadt-kalt.png')} fadeDuration={0} style={[styles.layer, picture, { left: off }]} />
        <Animated.Image aria-hidden source={require('@/assets/mitmachen/stadt-warm.png')} fadeDuration={0} style={[styles.layer, picture, { left: off }, warming]} />
        <View aria-hidden pointerEvents="none" style={{ position: 'absolute', left: off + CITY.kiesel[0] * block, top: CITY.kiesel[1] * block }}>
          <Image source={require('@/assets/mitmachen/dach-wach.png')} fadeDuration={0} style={{ width: 12 * block, height: 12 * block, opacity: asleep ? 0 : 1 }} />
          <Image source={require('@/assets/mitmachen/dach-froh.png')} fadeDuration={0} style={[styles.layer, { width: 12 * block, height: 12 * block, opacity: asleep ? 1 : 0 }]} />
        </View>
        <View pointerEvents={done ? 'none' : 'box-none'} style={StyleSheet.absoluteFill}>
          {CITY.fenster.map((_, i) => <Light key={i} index={i} on={lit.includes(i)} block={block} off={off} onPress={press} />)}
        </View>
      </View>

      <View style={[styles.words, { top }]} pointerEvents="box-none">
        <TopBar />
        <View pointerEvents="none">
          <PixelText size={42} align="center" heading>{title}</PixelText>
          <Text style={[type.body, { textAlign: 'center', marginTop: 4 }]}>{text}</Text>
        </View>
      </View>
      <View style={[styles.buttons, { bottom: low }]}>
        {done && <Button title="Noch mal" color={palette.ground} onPress={again} style={{ flex: 1 }} />}
        <Button title={done ? 'Fertig' : 'Beenden'} color={palette.ground} onPress={done ? goBack : () => setDone(true)} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, top: 0 },
  street: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  words: { position: 'absolute', left: 20, right: 20 },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

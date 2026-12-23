import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { Kiesel } from '@/components/kiesel';
import { PixelText } from '@/components/pixel-text';
import { goBack, TopBar } from '@/components/top-bar';
import { dimAt, FADE, INTRO, mix, SLOT, type ThingId } from '@/logic/drift';
import { type } from '@/theme';

const PICTURES: Record<ThingId, number> = {
  teekanne: require('@/assets/mitmachen/wort-teekanne.png'),
  kissen: require('@/assets/mitmachen/wort-kissen.png'),
  tasse: require('@/assets/mitmachen/wort-tasse.png'),
  stuhl: require('@/assets/mitmachen/wort-stuhl.png'),
  loeffel: require('@/assets/mitmachen/wort-loeffel.png'),
  leuchtturm: require('@/assets/mitmachen/wort-leuchtturm.png'),
  segelboot: require('@/assets/mitmachen/wort-segelboot.png'),
  muschel: require('@/assets/mitmachen/wort-muschel.png'),
  fisch: require('@/assets/mitmachen/wort-fisch.png'),
  ente: require('@/assets/mitmachen/wort-ente.png'),
  schnecke: require('@/assets/mitmachen/wort-schnecke.png'),
  pilz: require('@/assets/mitmachen/wort-pilz.png'),
  giesskanne: require('@/assets/mitmachen/wort-giesskanne.png'),
  kaktus: require('@/assets/mitmachen/wort-kaktus.png'),
  igel: require('@/assets/mitmachen/wort-igel.png'),
  baum: require('@/assets/mitmachen/wort-baum.png'),
  blatt: require('@/assets/mitmachen/wort-blatt.png'),
  regenschirm: require('@/assets/mitmachen/wort-regenschirm.png'),
  wolke: require('@/assets/mitmachen/wort-wolke.png'),
  drachen: require('@/assets/mitmachen/wort-drachen.png'),
  mond: require('@/assets/mitmachen/wort-mond.png'),
  schneemann: require('@/assets/mitmachen/wort-schneemann.png'),
  socke: require('@/assets/mitmachen/wort-socke.png'),
  birne: require('@/assets/mitmachen/wort-birne.png'),
  schluessel: require('@/assets/mitmachen/wort-schluessel.png'),
  brezel: require('@/assets/mitmachen/wort-brezel.png'),
  laterne: require('@/assets/mitmachen/wort-laterne.png'),
  glocke: require('@/assets/mitmachen/wort-glocke.png'),
  zelt: require('@/assets/mitmachen/wort-zelt.png'),
  hut: require('@/assets/mitmachen/wort-hut.png'),
};
// Fast schwarz und nur gedämpfte Töne, damit im dunklen Zimmer nichts blendet.
const NIGHT = '#0c0a11';
const FAINT = '#8a80a3';
const BUTTON = '#1c1826';
const QUICK = 500;
const fade = (duration: number) => ({ duration, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.Never });

/** Nur solange Wörter kommen. Danach darf sich das iPhone von selbst sperren. */
const StayAwake = () => { useKeepAwake(); return null; };

export default function DriftOff() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  const block = Math.floor(Math.min(width * 0.52, 260, height * 0.3) / 18);

  const [row, setRow] = useState(() => mix());
  const [index, setIndex] = useState(-1); // -1 = die kurze Erklärung am Anfang
  const [active, setActive] = useState(true);
  const done = index >= row.length;
  const thing = index >= 0 && !done ? row[index] : null;
  const seen = useSharedValue(0);
  const skipping = useRef(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    skipping.current = false;
    if (!active) return;
    seen.set(withTiming(1, fade(FADE)));
    if (done) return;
    const slot = index < 0 ? INTRO : SLOT;
    const out = setTimeout(() => seen.set(withTiming(0, fade(FADE))), slot - FADE);
    const next = setTimeout(() => setIndex((i) => (i === index ? i + 1 : i)), slot);
    return () => { clearTimeout(out); clearTimeout(next); };
  }, [active, done, index, seen]);

  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(waiting.current), []);
  /** Ausblenden, dann weiter. Mehrmals tippen beschleunigt nichts. */
  const move = useCallback((change: () => void) => {
    if (skipping.current) return;
    skipping.current = true;
    seen.set(withTiming(0, fade(QUICK)));
    waiting.current = setTimeout(change, QUICK);
  }, [seen]);

  const name = thing?.name;
  const line = index < 0 ? 'Stell dir jedes Ding kurz vor. Dann lass es wieder los.' : done ? 'Du musst dir nichts davon merken.' : '';
  useEffect(() => { AccessibilityInfo.announceForAccessibility(name ?? line); }, [name, line]);

  const showing = useAnimatedStyle(() => ({ opacity: seen.get() }));
  const again = () => move(() => { setRow(mix()); setIndex(-1); });

  return (
    <View style={{ flex: 1, backgroundColor: NIGHT }}>
      <StatusBar hidden />
      {!done && <StayAwake />}
      <View style={{ flex: 1, opacity: dimAt(Math.max(0, index), row.length) }}>
        <Pressable
          testID="touch" role="button" aria-label={name ?? line} accessibilityHint="Doppeltippen zeigt das nächste." disabled={done}
          onPress={() => move(() => setIndex((i) => (i === index ? i + 1 : i)))} style={[StyleSheet.absoluteFill, styles.middle]}>
          <Animated.View style={[styles.middle, { width: width - 48, marginBottom: 72 }, showing]}>
            {thing ? (
              <>
                <Image source={PICTURES[thing.id]} fadeDuration={0} style={{ width: 18 * block, height: 16 * block }} />
                <PixelText size={42} align="center" color={FAINT} style={{ marginTop: 20 }}>{thing.name}</PixelText>
              </>
            ) : (
              <>
                <PixelText size={42} align="center" color={FAINT} heading>{done ? 'Gute Nacht' : 'Wörter mischen'}</PixelText>
                <Text style={[type.body, { textAlign: 'center', marginTop: 8, color: FAINT }]}>{line}</Text>
              </>
            )}
          </Animated.View>
        </Pressable>
        <Kiesel pose="liegt" size={112} style={{ position: 'absolute', alignSelf: 'center', bottom: low + 58, opacity: 0.3 }} />
        <View style={[styles.faint, { top, left: 20, right: 20 }]} pointerEvents="box-none"><TopBar /></View>
        <View style={[styles.faint, styles.buttons, { bottom: low }]}>
          {done && <Button title="Noch mal" color={BUTTON} onPress={again} style={{ flex: 1 }} />}
          <Button title={done ? 'Fertig' : 'Beenden'} color={BUTTON} onPress={done ? goBack : () => move(() => setIndex(row.length))} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { alignItems: 'center', justifyContent: 'center' },
  faint: { position: 'absolute', opacity: 0.5 },
  buttons: { left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

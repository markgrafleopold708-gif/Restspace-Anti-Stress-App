import { useKeepAwake } from 'expo-keep-awake';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { FingerTrail, type Trail } from '@/components/finger-trail';
import { PixelText } from '@/components/pixel-text';
import { goBack, TopBar } from '@/components/top-bar';
import { bubbleAt, sheet, type Bubble } from '@/logic/bubbles';
import { allDone, pop } from '@/logic/haptics';
import { settings } from '@/logic/personal';
import { palettes, type } from '@/theme';

const FULL = require('@/assets/mitmachen/blase-voll.png');
const EMPTY = require('@/assets/mitmachen/blase-leer.png');
const KIESEL = require('@/assets/mitmachen/blase-kiesel.png');
const NEXT = 900; // kurz die platte Folie sehen, dann kommt eine neue
const palette = palettes.nervoes;

const Blister = memo(function Blister({ at, size, popped, kiesel, onPop }: { at: Bubble; size: number; popped: boolean; kiesel: boolean; onPop: () => void }) {
  const press = useSharedValue(1);
  useEffect(() => { if (popped) press.set(withSequence(withTiming(0.86, { duration: 50 }), withTiming(1, { duration: 140 }))); }, [popped, press]);
  const squeeze = useAnimatedStyle(() => ({ transform: [{ scale: press.get() }] }));
  return (
    <Animated.View
      accessible role="button" aria-disabled={popped} aria-label={popped ? (kiesel ? 'Kiesel war in der Blase' : 'Platte Blase') : 'Blase'}
      accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={onPop}
      testID={popped ? 'platt' : 'blase'}
      style={[{ position: 'absolute', left: at.x, top: at.y, width: size, height: size }, squeeze]}>
      <Image source={FULL} fadeDuration={0} style={[styles.picture, { opacity: popped ? 0 : 1 }]} />
      <Image source={kiesel ? KIESEL : EMPTY} fadeDuration={0} style={[styles.picture, { opacity: popped ? 1 : 0 }]} />
    </Animated.View>
  );
}, (a, b) => a.at === b.at && a.size === b.size && a.popped === b.popped && a.kiesel === b.kiesel);

export default function Bubbles() {
  useKeepAwake();
  const { vibration } = settings.use();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const top = Math.max(insets.top, 20) + 128;
  const low = Math.max(insets.bottom, 16);
  const space = height - top - low - 74;
  const foil = useMemo(() => sheet(width, space), [width, space]);
  const all = foil.bubbles.length;
  const pick = () => Math.floor(Math.random() * all);

  const [round, setRound] = useState(0);
  const [popped, setPopped] = useState<ReadonlySet<number>>(new Set());
  const [hidden, setHidden] = useState(pick); // in einer Blase steckt Kiesel
  const [done, setDone] = useState(false);
  // Finger sind schneller als React, darum zählt hier der letzte Stand.
  const flat = useRef(new Set<number>());
  const trail = useRef<Trail>(null);
  const show = useSharedValue(1);
  const foilStyle = useAnimatedStyle(() => ({ opacity: show.get(), transform: [{ translateY: (1 - show.get()) * 40 }] }));

  const fresh = () => {
    flat.current = new Set();
    setPopped(new Set());
    setHidden(pick());
    show.set(0);
    show.set(withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
  };
  const hit = (i: number) => {
    if (done || i < 0 || flat.current.has(i)) return;
    flat.current.add(i);
    if (vibration) pop();
    setPopped(new Set(flat.current));
  };
  // Alle Finger zählen: Man kann mit zwei Daumen drücken oder darüberstreichen.
  const touch = (e: GestureResponderEvent) => {
    for (const t of e.nativeEvent.changedTouches) {
      hit(bubbleAt(foil, t.pageX, t.pageY - top));
      if (!done) trail.current?.move(String(t.identifier), t.pageX, t.pageY - top);
    }
  };
  const lift = (e: GestureResponderEvent) => { for (const t of e.nativeEvent.changedTouches) trail.current?.lift(String(t.identifier)); };

  const finished = popped.size >= all;
  useEffect(() => {
    if (!finished || done) return;
    const cheer = setTimeout(() => { if (vibration) allDone(); }, 250); // nach dem letzten Knack
    const timer = setTimeout(() => { setRound((r) => r + 1); fresh(); }, NEXT);
    return () => { clearTimeout(cheer); clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, done]);

  const text = done ? 'Die nächste Folie liegt schon bereit.'
    : popped.has(hidden) ? 'Huch, da war Kiesel drin.'
    : round > 0 ? 'Und noch eine Folie.' : 'Drück drauf oder streich einfach drüber.';
  useEffect(() => { AccessibilityInfo.announceForAccessibility(text); }, [text]);
  const again = () => { setRound(0); fresh(); setDone(false); };

  return (
    <View style={{ flex: 1, backgroundColor: palette.sky, overflow: 'hidden' }}>
      <View testID="folie" onTouchStart={touch} onTouchMove={touch} onTouchEnd={lift} onTouchCancel={lift} style={{ position: 'absolute', left: 0, right: 0, top, height: space }}>
        <Animated.View style={[StyleSheet.absoluteFill, foilStyle]}>
          {foil.bubbles.map((b, i) => <Blister key={i} at={b} size={foil.size} popped={popped.has(i)} kiesel={i === hidden} onPop={() => hit(i)} />)}
        </Animated.View>
        <FingerTrail ref={trail} block={foil.size / 14} />
      </View>
      <View style={[styles.words, { top: top - 128 }]} pointerEvents="box-none">
        <TopBar />
        <View pointerEvents="none">
          <PixelText size={42} align="center" heading>{done ? 'Luft ist raus' : 'Blasen drücken'}</PixelText>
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
  picture: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  words: { position: 'absolute', left: 20, right: 20 },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

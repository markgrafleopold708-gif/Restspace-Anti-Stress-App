import { useKeepAwake } from 'expo-keep-awake';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, makeMutable, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { Button } from '@/components/button';
import { PixelText } from '@/components/pixel-text';
import { GRASS, Scene } from '@/components/scene';
import { goBack, TopBar } from '@/components/top-bar';
import { exhaleTap, strongThud, thud, tick } from '@/logic/haptics';
import { settings } from '@/logic/personal';
import { heightOf, KIESEL, lineFor, placeFor, settle, STONES } from '@/logic/tower';
import { palettes, type } from '@/theme';

const PICTURES = [
  require('@/assets/mitmachen/stein-0.png'), require('@/assets/mitmachen/stein-1.png'), require('@/assets/mitmachen/stein-2.png'),
  require('@/assets/mitmachen/stein-3.png'), require('@/assets/mitmachen/stein-4.png'), require('@/assets/mitmachen/stein-5.png'),
  require('@/assets/mitmachen/stein-6.png'), require('@/assets/mitmachen/stein-7.png'), require('@/assets/mitmachen/stein-8.png'),
];
const ALL = STONES.length;
const palette = palettes.wuetend;
const LIFT = 26; // der Stein schwebt über dem Finger, sonst sieht man ihn nicht
const glide = { duration: 260, easing: Easing.inOut(Easing.quad) };
const fall = (way: number) => ({ duration: 90 + Math.sqrt(Math.max(0, way)) * 16, easing: Easing.in(Easing.quad) });

type Spot = { x: SharedValue<number>; y: SharedValue<number>; seen: SharedValue<number> };

const Stone = memo(function Stone({ index, spot, block, lying, dip }: { index: number; spot: Spot; block: number; lying: boolean; dip: SharedValue<number> }) {
  const w = STONES[index].wide * block;
  const h = STONES[index].high * block;
  // x ist die Mitte, y die Unterkante
  const style = useAnimatedStyle(() => ({ opacity: spot.seen.get(), transform: [{ translateX: spot.x.get() - w / 2 }, { translateY: spot.y.get() - h + (lying ? dip.get() : 0) }] }));
  return (
    <Animated.View testID={lying ? 'liegt' : `stein-${index}`} style={[styles.free, style]}>
      <Image source={PICTURES[index]} fadeDuration={0} style={{ width: w, height: h }} />
    </Animated.View>
  );
});

export default function Stones() {
  useKeepAwake();
  const { vibration } = settings.use();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  const ground = low + 92;
  const floor = height - ground + 8; // die Steine stehen ein Stück im Boden
  const { block, tower, slot, kiesel } = placeFor(width, floor - top - 128);

  const [lying, setLying] = useState<number[]>([]); // wie weit jeder Stein neben der Mitte liegt
  const [done, setDone] = useState(false);
  const count = lying.length;
  const row = useRef(lying);
  const ended = useRef(false); // ein Stein, der beim Beenden noch fällt, zählt nicht mehr

  const spots = useRef<Spot[] | null>(null);
  spots.current ??= STONES.map(() => ({ x: makeMutable(slot), y: makeMutable(floor), seen: makeMutable(0) }));
  const held = useSharedValue(false);
  const free = useSharedValue(false); // liegt der nächste Stein bereit?
  const way = useSharedValue(0);
  const grip = useSharedValue({ x: 0, y: 0 });
  const dip = useSharedValue(0);
  const kx = useSharedValue(kiesel);
  const ky = useSharedValue(floor);

  const offer = useCallback((i: number) => {
    const s = spots.current![i];
    if (!s) return;
    s.x.set(slot + 40);
    s.y.set(floor);
    s.x.set(withTiming(slot, glide));
    s.seen.set(withTiming(1, { duration: 220 }));
    free.set(true);
  }, [floor, free, slot]);
  useEffect(() => { offer(0); }, [offer]);

  const landed = useCallback((off: number) => {
    if (ended.current) return;
    row.current = [...row.current, off];
    const n = row.current.length;
    setLying(row.current);
    if (vibration) {
      strongThud();
      setTimeout(thud, 70); // der Stein setzt sich
    }
    dip.set(withSequence(withTiming(block * 0.6, { duration: 50 }), withTiming(0, { duration: 160 })));
    if (n < ALL) {
      ky.set(withSequence(withTiming(floor - block * 1.5, { duration: 110, easing: Easing.out(Easing.quad) }), withTiming(floor, { duration: 130, easing: Easing.in(Easing.quad) })));
      offer(n);
    } else setTimeout(() => setDone(true), 500);
  }, [block, dip, floor, ky, offer, vibration]);

  /** Loslassen: Der Stein schwebt über den Turm und fällt. Liegt er zu weit weg, gleitet er einfach zurück. */
  const drop = useCallback((x: number, anywhere: boolean) => {
    const i = row.current.length;
    const s = spots.current![i];
    if (!s) return;
    if (!anywhere && Math.abs(x - tower) > 15 * block) {
      s.x.set(withTiming(slot, glide));
      s.y.set(withTiming(floor, glide));
      free.set(true);
      return;
    }
    const off = settle(row.current, anywhere ? 0 : (x - tower) / block);
    const rest = floor - heightOf(i) * block;
    const above = Math.min(s.y.get(), rest - 3 * block);
    s.y.set(withSequence(
      withTiming(above, { duration: above === s.y.get() ? 1 : 260, easing: Easing.out(Easing.quad) }),
      withDelay(anywhere ? 200 : 0, withTiming(rest, fall(rest - above), (finished) => { 'worklet'; if (finished) scheduleOnRN(landed, off); })),
    ));
    s.x.set(withDelay(anywhere ? 160 : 0, withTiming(tower + off * block, { duration: 200, easing: Easing.out(Easing.quad) })));
  }, [block, floor, free, landed, slot, tower]);

  const picked = useCallback(() => { if (vibration) tick(); }, [vibration]);
  const now = done ? undefined : spots.current[count];
  const half = STONES[Math.min(count, ALL - 1)];
  const pan = usePanGesture({
    enabled: !done,
    minDistance: 0,
    onBegin: (e) => {
      'worklet';
      if (!now || !free.get()) return;
      // Großzügig: Auch knapp daneben greift.
      if (Math.abs(e.x - now.x.get()) > (half.wide / 2) * block + 28 || Math.abs(e.y - now.y.get() + (half.high / 2) * block) > 56) return;
      held.set(true);
      free.set(false);
      way.set(0);
      grip.set({ x: now.x.get() - e.x, y: now.y.get() - e.y });
      scheduleOnRN(picked);
    },
    onUpdate: (e) => {
      'worklet';
      if (!held.get() || !now) return;
      way.set(way.get() + Math.hypot(e.changeX, e.changeY));
      const up = Math.min(1, way.get() / 40) * LIFT;
      now.x.set(Math.max(half.wide * block * 0.5, Math.min(width - half.wide * block * 0.5, e.x + grip.get().x)));
      now.y.set(Math.max(top + 128 + half.high * block, Math.min(floor, e.y + grip.get().y - up)));
    },
    onFinalize: () => {
      'worklet';
      if (!held.get() || !now) return;
      held.set(false);
      scheduleOnRN(drop, now.x.get(), way.get() < 8); // nur angetippt: Der Stein findet allein hin
    },
  });
  const activate = () => { if (!done && free.get()) { free.set(false); drop(tower, true); } };

  // Zum Schluss hüpft Kiesel auf den Turm.
  useEffect(() => {
    if (!done || row.current.length === 0) return;
    const roof = floor - heightOf(row.current.length) * block;
    const last = row.current[row.current.length - 1];
    kx.set(withTiming(tower + last * block, { duration: 620, easing: Easing.inOut(Easing.quad) }));
    ky.set(withSequence(
      withTiming(roof - 5 * block, { duration: 430, easing: Easing.out(Easing.quad) }),
      withTiming(roof, { duration: 190, easing: Easing.in(Easing.quad) }),
    ));
    const timer = setTimeout(() => { if (vibration) exhaleTap(); }, 620);
    return () => clearTimeout(timer);
  }, [block, done, floor, kx, ky, tower, vibration]);
  const kieselStyle = useAnimatedStyle(() => ({ transform: [{ translateX: kx.get() - (KIESEL / 2) * block }, { translateY: ky.get() - KIESEL * block }] }));

  const end = () => {
    ended.current = true;
    held.set(false);
    free.set(false);
    spots.current![count]?.seen.set(withTiming(0, { duration: 200 }));
    setDone(true);
  };
  const again = () => {
    ended.current = false;
    row.current = [];
    setLying([]);
    spots.current!.forEach((s) => s.seen.set(0));
    kx.set(withTiming(kiesel, glide));
    ky.set(withTiming(floor, glide));
    setDone(false);
    offer(0);
  };

  const title = !done ? 'Steine stapeln' : count > 0 ? 'Der steht' : 'Bis bald';
  const text = !done ? lineFor(count) : count > 0 ? 'Kiesel fühlt sich wohl da oben.' : 'Die Steine laufen nicht weg.';
  useEffect(() => { AccessibilityInfo.announceForAccessibility(text); }, [text]);

  return (
    <Scene palette={palette} ground={ground} blocks={GRASS} style={{ flex: 1 }}>
      <GestureDetector gesture={pan}>
        <View
          testID="touch" accessible role={done ? 'img' : 'button'} aria-label={done ? 'Kiesel auf dem Turm' : 'Stein auf den Turm legen'}
          accessibilityActions={done ? [] : [{ name: 'activate' }]} onAccessibilityAction={activate}
          style={StyleSheet.absoluteFill}>
          <View style={{ position: 'absolute', left: tower - 11 * block, top: floor, width: 22 * block, height: block, backgroundColor: palette.accent }} />
          {STONES.map((_, i) => <Stone key={i} index={i} spot={spots.current![i]} block={block} lying={i < count} dip={dip} />)}
          <Animated.View style={[styles.free, kieselStyle]}>
            <Image source={require('@/assets/mitmachen/dach-wach.png')} fadeDuration={0} style={{ width: KIESEL * block, height: KIESEL * block, opacity: done ? 0 : 1 }} />
            <Image source={require('@/assets/mitmachen/dach-froh.png')} fadeDuration={0} style={[styles.free, { width: KIESEL * block, height: KIESEL * block, opacity: done ? 1 : 0 }]} />
          </Animated.View>
        </View>
      </GestureDetector>
      <View style={[styles.words, { top }]} pointerEvents="box-none">
        <TopBar />
        <View pointerEvents="none">
          <PixelText size={42} align="center" heading>{title}</PixelText>
          <Text style={[type.body, { textAlign: 'center', marginTop: 4 }]}>{text}</Text>
        </View>
      </View>
      <View style={[styles.buttons, { bottom: low }]}>
        {done && <Button title="Noch mal" color={palette.sky} onPress={again} style={{ flex: 1 }} />}
        <Button title={done ? 'Fertig' : 'Beenden'} color={palette.sky} onPress={done ? goBack : end} style={{ flex: 1 }} />
      </View>
    </Scene>
  );
}

const styles = StyleSheet.create({
  free: { position: 'absolute', left: 0, top: 0 },
  words: { position: 'absolute', left: 20, right: 20 },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

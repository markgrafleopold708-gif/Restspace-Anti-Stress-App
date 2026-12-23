import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { PixelText } from '@/components/pixel-text';
import { FLOWERS, NAMES, type FlowerId } from '@/logic/garden';
import { rip, tick } from '@/logic/haptics';
import { HEAD, PACKS } from './place';

const W = 100;
const H = 140;
const FLY = 340;
const RIP = 760;

/** Fünf Samenpäckchen. Das gewählte fliegt nach vorne, zittert und reißt oben auf. */
export function Choose({ top, vibration, onOpen }: { top: number; vibration: boolean; onOpen: (kind: FlowerId) => void }) {
  const { width, height } = useWindowDimensions();
  const [picked, setPicked] = useState<FlowerId | null>(null);
  const gap = Math.min(24, (width - 3 * W) / 4);
  const first = top + HEAD + Math.max(8, (height - top - HEAD - 2 * (H + 34) - 24) * 0.3);
  const place = (i: number) => ({
    left: i < 3 ? width / 2 - 1.5 * W - gap + i * (W + gap) : width / 2 - W - gap / 2 + (i - 3) * (W + gap),
    top: first + (i < 3 ? 0 : H + 58),
  });
  return (
    <Animated.View entering={FadeIn.duration(250)} style={StyleSheet.absoluteFill}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0d1418', opacity: 0.45 }]} />
      {FLOWERS.map((kind, i) => {
        const at = place(i);
        if (picked) return kind === picked && <Opening key={kind} kind={kind} dx={at.left + W / 2 - width / 2} dy={at.top + H / 2 - height * 0.5} vibration={vibration} onOpen={() => onOpen(kind)} />;
        return (
          <Pressable key={kind} testID={`pack-${kind}`} role="button" aria-label={`${NAMES[kind]} pflanzen`} onPress={() => { if (vibration) tick(); setPicked(kind); }} style={({ pressed }) => [{ position: 'absolute', left: at.left - 12, top: at.top, width: W + 24, alignItems: 'center' }, pressed && { transform: [{ scale: 0.95 }] }]}>
            <Image source={PACKS[kind].shut} fadeDuration={0} style={{ width: W, height: H }} />
            <PixelText size={22} outline={1} align="center" style={{ marginTop: 6, width: W + 24 }}>{NAMES[kind]}</PixelText>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

function Opening({ kind, dx, dy, vibration, onOpen }: { kind: FlowerId; dx: number; dy: number; vibration: boolean; onOpen: () => void }) {
  const [open, setOpen] = useState(false);
  const fly = useSharedValue(0);
  const shake = useSharedValue(0);
  const strip = useSharedValue(0);
  const done = useRef(onOpen);
  useEffect(() => {
    fly.set(withTiming(1, { duration: FLY, easing: Easing.out(Easing.cubic) }));
    shake.set(withDelay(FLY, withSequence(withRepeat(withSequence(withTiming(1, { duration: 35 }), withTiming(-1, { duration: 35 })), 5), withTiming(0, { duration: 40 }))));
    // Beim Zittern tickt es, beim Aufreißen kommt der Ruck.
    const timers = [0, 80, 160, 240, 320].map((ms) => setTimeout(() => { if (vibration) tick(); }, FLY + ms));
    timers.push(setTimeout(() => {
      setOpen(true);
      if (vibration) rip();
      strip.set(withTiming(1, { duration: 520, easing: Easing.out(Easing.quad) }));
    }, RIP));
    timers.push(setTimeout(() => done.current(), RIP + 700));
    return () => timers.forEach(clearTimeout);
  }, [fly, shake, strip, vibration]);
  const pack = useAnimatedStyle(() => ({ transform: [{ translateX: dx * (1 - fly.get()) }, { translateY: dy * (1 - fly.get()) }, { scale: 1 + 0.6 * fly.get() }, { rotate: `${shake.get() * 4}deg` }] }));
  const torn = useAnimatedStyle(() => ({ opacity: 1 - strip.get(), transform: [{ translateX: 70 * strip.get() }, { translateY: -50 * strip.get() + 90 * strip.get() * strip.get() }, { rotate: `${70 * strip.get()}deg` }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: '50%', top: '50%', marginLeft: -W / 2, marginTop: -H / 2, width: W, height: H }, pack]}>
      <Image source={PACKS[kind][open ? 'open' : 'shut']} fadeDuration={0} style={{ width: W, height: H }} />
      {open && (
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: W, height: 20, overflow: 'hidden' }, torn]}>
          <Image source={PACKS[kind].shut} fadeDuration={0} style={{ width: W, height: H }} />
        </Animated.View>
      )}
    </Animated.View>
  );
}

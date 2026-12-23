import { useKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Keyboard, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useFrameCallback, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { Button } from '@/components/button';
import { Kiesel } from '@/components/kiesel';
import { PixelText } from '@/components/pixel-text';
import { Scene } from '@/components/scene';
import { goBack, TopBar } from '@/components/top-bar';
import { exhaleTap, inhaleTap, thud } from '@/logic/haptics';
import { BLOCK, crumple, INK, PAPER, PAPER_FONT, PAPER_LETTERS, PAPER_PADDING, writeOn, type Shape } from '@/logic/paper';
import { settings } from '@/logic/personal';
import { atHome, FRAME, step, toss, type Room } from '@/logic/throw';
import { colors, palettes, PIXEL_FONT, type } from '@/theme';

type Phase = 'write' | 'crumple' | 'throw' | 'gone';
const TITLES: Record<Phase, string> = { write: 'Wut wegwerfen', crumple: 'Zerknüll ihn', throw: 'Und weg damit', gone: 'Weg.' };
const HINTS: Record<Phase, string> = {
  write: 'Was macht dich gerade wütend?',
  crumple: 'Reib fest mit dem Finger über den Zettel.',
  throw: 'Wisch die Kugel nach oben in den Papierkorb.',
  gone: 'Der Zettel ist im Papierkorb. Was draufstand, gibt es nicht mehr.',
};
const STEPS = 14; // so oft knickt der Zettel, bis er eine Kugel ist
const RUBBING = 1300; // so viele Punkte Weg braucht das
const HEIGHT = 47 * BLOCK;
const BALL = 40;
const BALL_SHAPES = crumple(1, HEIGHT, HEIGHT, BALL);
const palette = palettes.wuetend;

/** Pixelbild aus fertigen Flächen, die Mitte liegt bei 0/0. */
const Pixels = ({ shapes, width, height }: { shapes: Shape[]; width: number; height: number }) => (
  <Svg width={width} height={height} viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`}>
    {shapes.map((s) => <Path key={s.color} d={s.d} fill={s.color} />)}
  </Svg>
);

// Der Papierkorb in Blöcken, seine Öffnung liegt oben bei 0.
const row = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const ROWS = Array.from({ length: 26 }, (_, i) => { const e = Math.floor(i / 7); return { band: i % 6 === 5, d: row(2 + e, 3 + i, 24 - 2 * e, 1) }; });
const BASKET = ROWS.filter((r) => !r.band).map((r) => r.d).join('');
const WEAVE = ROWS.filter((r) => r.band).map((r) => r.d).join('') + [7, 13, 19].map((x) => row(x, 3, 2, 26)).join('');
const PILE = [{ left: -44, top: -8 }, { left: -4, top: -12 }, { left: -24, top: -24 }];

export default function ThrowAnger() {
  useKeepAwake();
  const { vibration } = settings.use();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  const paper = { width: Math.floor((Math.min(width, 460) - 40) / (2 * BLOCK)) * 2 * BLOCK, top: top + 112 };
  const ground = Math.round(height * 0.26);
  const floor = height - ground;
  const room = useMemo<Room>(() => ({
    width, floor: floor + 16, home: { x: width / 2, y: height - low - 76 }, bin: { x: Math.round(width * 0.36), y: floor - 104 },
  }), [width, height, floor, low]);

  // Der Text lebt nur hier im Arbeitsspeicher und verschwindet mit dem Zettel.
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<Phase>('write');
  const [folds, setFolds] = useState(0);
  const [missed, setMissed] = useState(false);
  const [thrown, setThrown] = useState(0);
  const ink = useMemo(() => (phase === 'crumple' ? writeOn(text, paper.width, HEIGHT) : []), [phase, text, paper.width]);
  const sheet = useMemo(() => (phase === 'crumple' ? crumple(folds / STEPS, paper.width, HEIGHT, BALL, ink) : []), [phase, folds, paper.width, ink]);

  const rubbed = useSharedValue(0);
  const ball = useSharedValue({ ...atHome(room), state: 'gone' as ReturnType<typeof atHome>['state'] });
  const pull = useSharedValue({ x: 0, y: 0 });
  const armed = useSharedValue(false);
  const hop = useSharedValue(0);
  const wobble = useSharedValue(0);
  const rest = useSharedValue(0);

  const paperTop = paper.top;
  const fold = useCallback((n: number) => {
    if (n < STEPS) {
      if (vibration) inhaleTap();
      setFolds(n);
      return;
    }
    if (vibration) thud();
    ball.set({ ...atHome(room), state: 'back', y: paperTop + HEIGHT / 2 });
    setText('');
    setMissed(false);
    setPhase('throw');
  }, [ball, paperTop, room, vibration]);
  const hit = useCallback(() => {
    if (vibration) thud();
    setThrown((n) => n + 1);
    setPhase('gone');
    if (reduced) return;
    hop.set(withRepeat(withSequence(withTiming(-36, { duration: 200 }), withTiming(0, { duration: 200 })), 2));
    wobble.set(withSequence(withTiming(-6, { duration: 60 }), withTiming(6, { duration: 90 }), withTiming(-3, { duration: 80 }), withTiming(0, { duration: 70 })));
  }, [hop, reduced, vibration, wobble]);
  const miss = useCallback(() => {
    if (vibration) exhaleTap();
    setMissed(true);
    AccessibilityInfo.announceForAccessibility('Knapp daneben.');
  }, [vibration]);

  const clock = useFrameCallback((frame) => {
    'worklet';
    // Höchstens ein paar Bilder nachholen, sonst springt die Kugel nach einer Pause.
    rest.set(Math.min(100, rest.get() + (frame.timeSincePreviousFrame ?? 0)));
    let next = ball.get();
    while (rest.get() >= FRAME) { next = step(next, room); rest.set(rest.get() - FRAME); }
    if (next !== ball.get()) ball.set(next);
  }, false);
  useEffect(() => { clock.setActive(phase === 'throw'); return () => clock.setActive(false); }, [clock, phase]);
  useAnimatedReaction(() => ball.get().state, (is, was) => {
    if (is === 'gone' && was === 'in') scheduleOnRN(hit);
    if (is === 'back' && was === 'fly') scheduleOnRN(miss);
  });
  useAnimatedReaction(() => Math.min(STEPS, Math.floor((rubbed.get() / RUBBING) * STEPS)), (is, was) => {
    if (was !== null && is > was) scheduleOnRN(fold, is);
  });

  const pan = usePanGesture({
    enabled: phase === 'crumple' || phase === 'throw',
    minDistance: 2,
    onActivate: () => { 'worklet'; armed.set(ball.get().state === 'ready'); },
    onUpdate: (e) => {
      'worklet';
      if (ball.get().state === 'gone') rubbed.set(rubbed.get() + Math.hypot(e.changeX, e.changeY));
      else if (armed.get()) pull.set({ x: Math.max(-56, Math.min(56, e.translationX / 2)), y: Math.max(-56, Math.min(24, e.translationY / 2)) });
    },
    onDeactivate: (e) => {
      'worklet';
      pull.set({ x: 0, y: 0 });
      if (!armed.get() || e.translationY > -40) return;
      const flick = e.velocityY < -300;
      ball.set(flick ? toss(e.velocityX, e.velocityY, room) : toss(e.translationX, e.translationY, room));
    },
  });
  // VoiceOver: doppelt tippen zerknüllt den Zettel und wirft dann genau in den Korb.
  const activate = () => {
    if (phase === 'crumple') fold(STEPS);
    else if (ball.get().state === 'ready') ball.set(toss(room.bin.x - room.home.x, room.bin.y - room.home.y, room));
  };

  const above = useAnimatedStyle(() => {
    const b = ball.get();
    const p = pull.get();
    return { opacity: b.state === 'gone' || b.state === 'in' ? 0 : 1, transform: [{ translateX: b.x - BALL * 1.5 + p.x }, { translateY: b.y - BALL * 1.5 + p.y }, { rotate: `${b.turn}deg` }, { scale: b.scale }] };
  });
  const inside = useAnimatedStyle(() => {
    const b = ball.get();
    return { opacity: b.state === 'in' ? 1 : 0, transform: [{ translateX: b.x - BALL * 1.5 }, { translateY: b.y - BALL * 1.5 }, { rotate: `${b.turn}deg` }, { scale: b.scale }] };
  });
  const jumping = useAnimatedStyle(() => ({ transform: [{ translateY: hop.get() }] }));
  const shaking = useAnimatedStyle(() => ({ transform: [{ translateX: wobble.get() }] }));

  const hint = phase === 'throw' && missed ? 'Knapp daneben. Wirf gleich noch mal.' : HINTS[phase];
  const title = TITLES[phase];
  useEffect(() => { if (phase !== 'write') AccessibilityInfo.announceForAccessibility(`${title} ${HINTS[phase]}`); }, [phase, title]);

  // Auf kleinen iPhones ist beim Schreiben kein Platz für Korb und Kiesel.
  const hidden = phase === 'write' && room.bin.y < paper.top + HEIGHT + 112;
  const ready = text.trim() !== '';
  const finish = () => { Keyboard.dismiss(); rubbed.set(0); setFolds(0); setPhase('crumple'); };
  const pose = phase === 'gone' ? 'geschafft' : phase === 'throw' ? 'neutral' : 'wuetend';
  const ballPicture = <Pixels shapes={BALL_SHAPES} width={BALL * 3} height={BALL * 3} />;

  return (
    <Scene palette={palette} ground={ground} blocks={[]} style={{ flex: 1 }}>
      <Animated.View aria-hidden style={[styles.kiesel, { left: Math.round(width * 0.66) - 56, top: floor - 96, opacity: hidden ? 0 : 1 }, jumping]}>
        {(['wuetend', 'neutral', 'geschafft'] as const).map((p) => <Kiesel key={p} pose={p} size={112} style={[styles.layer, { opacity: p === pose ? 1 : 0 }]} />)}
      </Animated.View>
      <Animated.View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: hidden ? 0 : 1 }, shaking]}>
        <View style={[styles.hole, { left: room.bin.x - 52, top: room.bin.y }]} />
        {PILE.slice(0, thrown).map((p, i) => (
          <View key={i} style={[styles.layer, { transform: [{ translateX: room.bin.x + p.left - 36 }, { translateY: room.bin.y + p.top - 48 }, { rotate: `${i * 90}deg` }, { scale: 0.5 }] }]}>{ballPicture}</View>
        ))}
        <Animated.View style={[styles.layer, inside]}>{ballPicture}</Animated.View>
        <Svg width={112} height={116} viewBox="0 0 28 29" style={{ position: 'absolute', left: room.bin.x - 56, top: room.bin.y }}>
          <Path d={BASKET} fill="#c98a6f" />
          <Path d={WEAVE} fill={palette.accent} />
          <Path d={row(0, 1, 28, 3)} fill="#e0a78d" />
        </Svg>
      </Animated.View>
      <Animated.View aria-hidden pointerEvents="none" style={[styles.layer, above]}>{ballPicture}</Animated.View>

      {phase === 'write' && <Pressable aria-hidden accessible={false} onPress={Keyboard.dismiss} style={StyleSheet.absoluteFill} />}
      <View style={[styles.words, { top }]} pointerEvents="box-none">
        <TopBar />
        <View pointerEvents="none" style={styles.title}><PixelText size={42} align="center" heading>{title}</PixelText></View>
        <Text style={[type.body, { textAlign: 'center', marginTop: 4 }]}>{hint}</Text>
      </View>

      {phase === 'write' && (
        <View style={{ position: 'absolute', alignSelf: 'center', width: paper.width, top: paper.top }}>
          <TextInput
            aria-label="Was macht dich gerade wütend?" placeholder="Schreib es einfach hin …" placeholderTextColor="#6d5a50" selectionColor={INK} keyboardAppearance="dark"
            multiline scrollEnabled={false} maxLength={PAPER_LETTERS} maxFontSizeMultiplier={1} value={text} onChangeText={setText} style={styles.paper}
          />
          <Button title="Zettel fertig" color={palette.accent} disabled={!ready} onPress={finish} style={{ marginTop: 12 }} />
          <Text style={[type.small, styles.promise]}>Nichts davon wird gespeichert.</Text>
        </View>
      )}
      {phase === 'crumple' && (
        <View aria-hidden pointerEvents="none" style={{ position: 'absolute', left: (width - paper.width) / 2 - 20, top: paper.top - 20 }}>
          <Pixels shapes={sheet} width={paper.width + 40} height={HEIGHT + 40} />
        </View>
      )}
      {(phase === 'crumple' || phase === 'throw') && (
        <GestureDetector gesture={pan}>
          <View
            testID="touch" accessible role="button" aria-label={phase === 'crumple' ? 'Zettel zerknüllen' : 'Papierkugel werfen'}
            accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={activate}
            style={[StyleSheet.absoluteFill, { top: top + 52 }]}
          />
        </GestureDetector>
      )}
      {phase === 'gone' && (
        <View style={[styles.buttons, { bottom: low }]}>
          <Button title="Noch einer" color={palette.sky} onPress={() => setPhase('write')} style={{ flex: 1 }} />
          <Button title="Fertig" color={palette.sky} onPress={goBack} style={{ flex: 1 }} />
        </View>
      )}
    </Scene>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, top: 0 },
  kiesel: { position: 'absolute', width: 112, height: 112 },
  hole: { position: 'absolute', width: 104, height: 12, backgroundColor: '#5d3a30' },
  words: { position: 'absolute', left: 20, right: 20 },
  title: { position: 'absolute', left: 0, right: 0, top: 0 },
  paper: {
    height: HEIGHT, backgroundColor: PAPER, color: INK, fontFamily: PIXEL_FONT, fontSize: PAPER_FONT, borderRadius: 0, textAlignVertical: 'top',
    paddingHorizontal: PAPER_PADDING.x, paddingTop: PAPER_PADDING.y, paddingBottom: PAPER_PADDING.y,
  },
  promise: { textAlign: 'center', marginTop: 10, color: colors.text },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
});

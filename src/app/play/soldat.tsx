import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { PixelText } from '@/components/pixel-text';
import { goBack, TopBar } from '@/components/top-bar';
import { useSteps } from '@/hooks/use-steps';
import { SOLDIER, taps } from '@/logic/guided';
import { exhaleTap, inhaleTap, thud } from '@/logic/haptics';
import { settings } from '@/logic/personal';
import { type } from '@/theme';

// Wie bei „Wörter mischen“: fast schwarz, damit im dunklen Zimmer nichts blendet.
const NIGHT = '#0c0a11';
const WATER = '#12101b';
const RIPPLE = '#1f1b2d';
const FAINT = '#8a80a3';
const BUTTON = '#1c1826';
const STARS = [[22, 3], [36, 6], [49, 2], [61, 5], [74, 3], [90, 6], [6, 38], [19, 43], [33, 39], [64, 41], [78, 37], [92, 44]]; // über und unter dem Text
const RIPPLES = [[-6, 8, 34], [40, 22, 50], [4, 40, 62], [58, 54, 40], [20, 74, 30]];

/** Nur während der Übung. Danach darf sich das iPhone von selbst sperren. */
const StayAwake = () => { useKeepAwake(); return null; };

export default function Soldier() {
  const { vibration } = settings.use();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const top = Math.max(insets.top, 20);
  const low = Math.max(insets.bottom, 16);
  const { index, step, done, active, again, end } = useSteps(SOLDIER);
  const breath = step?.breath;
  const block = Math.floor(Math.min((width - 24) / 64, 6));
  const lake = Math.round(height * 0.36);

  const drift = useSharedValue(0);
  const lungs = useSharedValue(0);
  useEffect(() => { drift.set(withRepeat(withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.quad) }), -1, true)); }, [drift]);
  useEffect(() => {
    if (!active || !step) return;
    lungs.set(withTiming(breath === 'in' ? 1 : 0, { duration: breath ? step.seconds * 1000 : 600, easing: Easing.inOut(Easing.quad) }));
    if (!vibration) return;
    // Mit geschlossenen Augen spürt man: dicht = ein, selten = aus, ein einzelner Schlag = neuer Schritt.
    const timers = breath
      ? taps(step.seconds, breath === 'in' ? 450 : 1400).map((ms) => setTimeout(breath === 'in' ? inhaleTap : exhaleTap, ms))
      : index > 0 ? [setTimeout(thud, 0)] : [];
    return () => timers.forEach(clearTimeout);
  }, [active, breath, index, lungs, step, vibration]);

  const boat = useAnimatedStyle(() => ({ transform: [{ translateX: (drift.get() - 0.5) * 14 }, { translateY: drift.get() * 4 - 5 * lungs.get() }, { rotate: `${(drift.get() - 0.5) * 1.6}deg` }] }));
  const waves = useAnimatedStyle(() => ({ transform: [{ translateX: (0.5 - drift.get()) * 24 }] }));
  const title = step?.title ?? 'Gute Nacht';
  const text = index === 0 && !vibration ? 'Lies jeden Schritt kurz mit. Dazwischen darfst du die Augen zumachen.' : step?.text ?? 'Bleib einfach liegen. Du musst nicht sofort einschlafen.';

  return (
    <View style={{ flex: 1, backgroundColor: NIGHT }}>
      <StatusBar hidden />
      {!done && <StayAwake />}
      <View style={{ flex: 1, overflow: 'hidden', opacity: 1 - 0.3 * Math.min(1, index / SOLDIER.length) }}>
        {STARS.map(([x, y], i) => <View key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 4, height: 4, backgroundColor: FAINT, opacity: i % 3 ? 0.35 : 0.7 }} />)}
        <View style={[styles.lake, { height: lake }]} />
        <Animated.View style={[styles.lake, { height: lake, backgroundColor: 'transparent' }, waves]}>
          {RIPPLES.map(([x, y, w], i) => <View key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${w}%`, height: 4, backgroundColor: RIPPLE }} />)}
        </Animated.View>
        <Animated.View accessible role="img" aria-label="Kiesel liegt mit Helm in einem Kanu" pointerEvents="none" style={[{ position: 'absolute', alignSelf: 'center', bottom: lake - 11 * block, opacity: 0.5 }, boat]}>
          <Image source={require('@/assets/mitmachen/kanu.png')} fadeDuration={0} style={{ width: 64 * block, height: 28 * block }} />
        </Animated.View>
        <View style={[styles.words, { top }]} pointerEvents="box-none">
          <View style={{ opacity: 0.5 }}><TopBar /></View>
          <Animated.View key={index} entering={FadeIn.duration(900)} exiting={FadeOut.duration(400)} pointerEvents="none" style={{ marginTop: Math.round(height * 0.05) }}>
            <PixelText size={42} align="center" color={FAINT} heading>{title}</PixelText>
            {text !== '' && <Text style={[type.card, { textAlign: 'center', marginTop: 8, color: FAINT }]}>{text}</Text>}
          </Animated.View>
        </View>
        <View style={[styles.buttons, { bottom: low }]}>
          {done && <Button title="Noch mal" color={BUTTON} onPress={again} style={{ flex: 1 }} />}
          <Button title={done ? 'Fertig' : 'Beenden'} color={BUTTON} onPress={done ? goBack : end} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lake: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: WATER },
  words: { position: 'absolute', left: 24, right: 24 },
  buttons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12, opacity: 0.5 },
});

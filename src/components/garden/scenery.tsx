import { memo } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { fromLeft, HEAD } from './place';

// Sterne: x in Blöcken, y als Anteil am Himmel. Hinter der Überschrift stehen keine.
const STARS = [[13, 0.02], [27, 0.01], [40, 0.03], [50, 0.02], [64, 0.01], [79, 0.03], [12, 0.62], [19, 0.8], [25, 0.55], [31, 0.7], [37, 0.9], [43, 0.58], [47, 0.76], [54, 0.64], [58, 0.88], [62, 0.55], [84, 0.6], [81, 0.95], [16, 0.98], [51, 0.99]];

/** Abend und Sonnenaufgang liegen übereinander, `warm` blendet um. */
export const Scenery = memo(function Scenery({ warm, top }: { warm: SharedValue<number>; top: number }) {
  const { width, height } = useWindowDimensions();
  const glow = useAnimatedStyle(() => ({ opacity: warm.get() }));
  const night = useAnimatedStyle(() => ({ opacity: 1 - 0.7 * warm.get() }));
  // Dort stünde er beim Aufblühen hinter der Schrift, also geht er dann unter.
  const away = useAnimatedStyle(() => ({ opacity: 1 - warm.get() }));
  const land = { width: 480, height: 950, left: (width - 480) / 2 };
  const horizon = height - 470; // darunter beginnen Wald und Berge
  const free = top + HEAD;
  // Auf kleinen iPhones rutscht der Mond in die Lücke zwischen den Bergen.
  const high = height - 111 * 5 - 33 > free;
  const moon = { left: fromLeft(width, high ? 72 : 47) - 32, top: high ? height - 111 * 5 - 33 : Math.max(free, horizon - 24) };
  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#141d2b' }]}>
      <Image source={require('@/assets/garten/abend.png')} fadeDuration={0} style={[styles.land, land]} />
      <Animated.Image source={require('@/assets/garten/warm.png')} fadeDuration={0} style={[styles.land, land, glow]} />
      <Animated.View style={[StyleSheet.absoluteFill, night]}>
        {STARS.map(([x, part]) => {
          const y = part < 0.1 ? top + part * 200 - 8 : free + (part - 0.5) * 2 * Math.max(0, horizon - free);
          return <View key={x} style={{ position: 'absolute', left: fromLeft(width, x), top: Math.round(y), width: 4, height: 4, backgroundColor: '#cdd6e0' }} />;
        })}
      </Animated.View>
      <Animated.Image source={require('@/assets/garten/mond.png')} fadeDuration={0} style={[styles.moon, moon, !high && away]} />
      {high && <Animated.Image source={require('@/assets/garten/mond-warm.png')} fadeDuration={0} style={[styles.moon, moon, glow]} />}
    </View>
  );
});

const styles = StyleSheet.create({ land: { position: 'absolute', bottom: 0 }, moon: { position: 'absolute', width: 65, height: 65 } });

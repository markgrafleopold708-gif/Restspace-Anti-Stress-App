import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { breathAt } from '@/logic/breathing';
import { colors } from '@/theme';

const COUNT = 30; // 6 Bahnen mit je 5 Blöcken
type Props = { elapsed: SharedValue<number>; breaths: number; k: number };
const HEIGHTS = [-95, -10, 75];

/** Ein Block einer Luftbahn: beim Einatmen in die Nase, beim Ausatmen aus dem Mund. k = Größe gegenüber dem Entwurf. */
function AirBlock({ index, elapsed, breaths, k }: { index: number } & Props) {
  const style = useAnimatedStyle(() => {
    const { phase, progress: q, lungs } = breathAt(elapsed.get(), breaths);
    if (phase !== 'in' && phase !== 'out') return { opacity: 0 };
    const inhale = phase === 'in';
    const tail = index % 5;
    const lane = Math.floor(index / 5);
    const side = lane % 2 ? 1 : -1;
    const c = (((q * (inhale ? 2 : 3) + (lane >> 1) / 3) % 1) - tail * 0.07);
    if (c < 0) return { opacity: 0 };
    const d = inhale ? 1 - c : c;
    const x = side * (12 + 168 * d);
    const y = HEIGHTS[lane >> 1] * d * (1.5 - 0.5 * d) - (268.8 - (inhale ? 140 : 165)) * (0.7 + 0.45 * lungs);
    return {
      opacity: Math.min(1, c * 6, (1 - c) * 6, q * 8, (1 - q) * 8) * (1 - tail * 0.17),
      transform: [{ translateX: Math.round((x * k) / 5) * 5 }, { translateY: Math.round((y * k) / 5) * 5 }],
    };
  });
  return <Animated.View style={[styles.block, { width: 10 * k, height: 10 * k }, style]} />;
}

export function AirStream({ elapsed, breaths, k }: Props) {
  return Array.from({ length: COUNT }, (_, i) => <AirBlock key={i} index={i} elapsed={elapsed} breaths={breaths} k={k} />);
}

const styles = StyleSheet.create({ block: { position: 'absolute', bottom: 0, alignSelf: 'center', backgroundColor: colors.text } });

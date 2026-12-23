import { Image, type ImageStyle, type StyleProp } from 'react-native';
import type { Pose } from '@/data/exercises';

export const POSES: Record<Pose, number> = {
  nervoes: require('@/assets/kiesel/nervoes.png'),
  wuetend: require('@/assets/kiesel/wuetend.png'),
  niedergeschlagen: require('@/assets/kiesel/niedergeschlagen.png'),
  schlaflos: require('@/assets/kiesel/schlaflos.png'),
  panisch: require('@/assets/kiesel/panisch.png'),
  neutral: require('@/assets/kiesel/neutral.png'),
  springt: require('@/assets/kiesel/springt.png'),
  liegt: require('@/assets/kiesel/liegt.png'),
  sitzt: require('@/assets/kiesel/sitzt.png'),
  einatmen: require('@/assets/kiesel/einatmen.png'),
  ausatmen: require('@/assets/kiesel/ausatmen.png'),
  geschafft: require('@/assets/kiesel/geschafft.png'),
  blinzeln: require('@/assets/kiesel/blinzeln.png'),
  journal: require('@/assets/kiesel/journal.png'),
};

export function Kiesel({ pose, size, style }: { pose: Pose; size: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={POSES[pose]} aria-hidden fadeDuration={0} style={[{ width: size, height: size }, style]} />;
}

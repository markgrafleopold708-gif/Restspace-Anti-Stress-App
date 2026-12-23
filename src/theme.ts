import { Platform, type TextStyle } from 'react-native';
import type { FeelingId } from '@/data/exercises';

export type SceneId = FeelingId | 'panik';
export type Palette = { sky: string; ground: string; accent: string };

export const colors = {
  background: '#141816',
  surface: '#202623',
  track: '#2a302d',
  raised: '#2e3833',
  off: '#454d48',
  text: '#ece8df',
  muted: '#a8aca4',
  white: '#ffffff',
  black: '#000000',
};

export const palettes: Record<SceneId, Palette> = {
  nervoes: { sky: '#203029', ground: '#35493f', accent: '#5b7a68' },
  wuetend: { sky: '#38241e', ground: '#573930', accent: '#8a5a49' },
  niedergeschlagen: { sky: '#1f2d39', ground: '#33475a', accent: '#5d7d99' },
  schlaflos: { sky: '#2b2638', ground: '#423b55', accent: '#cfc6a8' },
  panik: { sky: '#451d28', ground: '#7d3346', accent: '#99485c' },
};
/** Der Panik-Knopf ist heller als die Panikseite. */
export const panicButton = { sky: '#7d3346', ground: '#99485c' };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 20, xl: 24 } as const;
export const radius = { button: 20, tile: 24, card: 28 } as const;

export const PIXEL_FONT = 'Jersey10_400Regular';
const ROUNDED = Platform.select({ web: 'ui-rounded, system-ui, sans-serif', default: 'ui-rounded' });

export const type = {
  card: { fontFamily: ROUNDED, fontSize: 19, lineHeight: 27, color: colors.text },
  body: { fontFamily: ROUNDED, fontSize: 17, lineHeight: 24, color: colors.text },
  action: { fontFamily: ROUNDED, fontSize: 17, lineHeight: 24, fontWeight: '600', color: colors.text },
  small: { fontFamily: ROUNDED, fontSize: 15, lineHeight: 20, color: colors.muted },
} as const satisfies Record<string, TextStyle>;

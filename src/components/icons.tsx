import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/theme';

const line = { fill: 'none', stroke: colors.text, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Gear = () => (
  <Svg width={32} height={32} viewBox="0 0 24 24" {...line}>
    <Circle cx={12} cy={12} r={3.2} />
    <Path d="M18.79 10.31L21.48 10.50L21.48 13.50L18.79 13.69L18.00 15.61L19.77 17.64L17.64 19.77L15.61 18.00L13.69 18.79L13.50 21.48L10.50 21.48L10.31 18.79L8.39 18.00L6.36 19.77L4.23 17.64L6.00 15.61L5.21 13.69L2.52 13.50L2.52 10.50L5.21 10.31L6.00 8.39L4.23 6.36L6.36 4.23L8.39 6.00L10.31 5.21L10.50 2.52L13.50 2.52L13.69 5.21L15.61 6.00L17.64 4.23L19.77 6.36L18.00 8.39Z" />
  </Svg>
);

export const Book = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" {...line} stroke={colors.white}>
    <Path d="M6 3h12v18H6zM10 3v18" />
  </Svg>
);

export const ArrowRight = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" {...line} stroke={colors.muted}>
    <Path d="M9 5l7 7-7 7" />
  </Svg>
);

/** Pixelblume für den Garten. Der Tropfen heißt: Heute ist noch nicht gegossen. */
export const Flower = ({ thirsty }: { thirsty: boolean }) => (
  <Svg width={40} height={36} viewBox="0 0 20 18">
    <Path fill="#e0a3a8" d="M6 2h4v3h3v4h-3v3h-4v-3h-3v-4h3z" />
    <Path fill="#e3c27a" d="M6 5h4v4h-4z" />
    <Path fill="#8fb39d" d="M7 12h2v6h-2zM9 14h2v-1h3v2h-2v1h-3zM7 16h-2v-1h-3v-2h2v1h3z" />
    {thirsty && <Path fill="#93b4d1" d="M16 0h1v1h1v2h1v2h-1v1h-3v-1h-1v-2h1v-2h1z" />}
  </Svg>
);
export const Drop = () => (
  <Svg width={15} height={20} viewBox="0 0 6 8">
    <Path fill="#93b4d1" d="M2 0h2v2h1v2h1v3h-1v1h-4v-1h-1v-3h1v-2h1z" />
    <Path fill={colors.text} d="M1 5h1v1h-1z" />
  </Svg>
);

const PIXELS = {
  plus: 'M3 0h2v8h-2zM0 3h8v2h-8z',
  check: 'M0 3h1v2h-1zM1 4h1v2h-1zM2 5h1v2h-1zM3 4h1v2h-1zM4 3h1v2h-1zM5 2h1v2h-1zM6 1h1v2h-1zM7 0h1v2h-1z',
  cross: 'M0 0h2v2h-2zM1 1h2v2h-2zM2 2h4v4h-4zM5 1h2v2h-2zM6 0h2v2h-2zM1 5h2v2h-2zM0 6h2v2h-2zM5 5h2v2h-2zM6 6h2v2h-2z',
};

export const PixelIcon = ({ name, size = 28, color = colors.background }: { name: keyof typeof PIXELS; size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 8 8">
    <Path d={PIXELS[name]} fill={color} />
  </Svg>
);

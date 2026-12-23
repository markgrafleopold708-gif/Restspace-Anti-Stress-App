import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { type Palette } from '@/theme';

const U = 8;
type Block = { left?: number; right?: number; up: number; w: number; h: number };

export const GRASS: Block[] = [
  { left: 2, up: 0, w: 1, h: 2 },
  { left: 3, up: 0, w: 1, h: 1 },
  { right: 1, up: 0, w: 3, h: 1 },
  { right: 2, up: 1, w: 1, h: 2 },
];

/** Bodenhöhe in Punkten. Blöcke stehen auf dem Boden und zählen in Pixeln zu 8 Punkten. */
type Props = { palette: Pick<Palette, 'sky' | 'ground'> & { accent?: string }; ground: number; blocks?: Block[]; style?: StyleProp<ViewStyle>; children?: ReactNode };

export function Scene({ palette, ground, blocks = GRASS, style, children }: Props) {
  return (
    <View style={[{ backgroundColor: palette.sky, overflow: 'hidden' }, style]}>
      <View style={[styles.ground, { height: ground, backgroundColor: palette.ground }]} />
      {blocks.map((b, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: b.left === undefined ? undefined : b.left * U,
            right: b.right === undefined ? undefined : b.right * U,
            bottom: ground + b.up * U,
            width: b.w * U,
            height: b.h * U,
            backgroundColor: palette.accent,
          }}
        />
      ))}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ ground: { position: 'absolute', left: 0, right: 0, bottom: 0 } });

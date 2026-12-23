import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { colors, PIXEL_FONT } from '@/theme';

type Props = {
  children: string;
  size: number;
  color?: string;
  /** Dicke der schwarzen Umrandung */
  outline?: 0 | 1 | 2;
  align?: TextStyle['textAlign'];
  heading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const RING = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

/** Text in Jersey 10. React Native kennt keine Textumrandung, darum liegen schwarze Kopien dahinter. */
export function PixelText({ children, size, color = colors.white, outline = 0, align, heading, style }: Props) {
  const text: TextStyle = { fontFamily: PIXEL_FONT, fontSize: size, lineHeight: Math.ceil(size * 1.12), textAlign: align };
  return (
    <View style={style}>
      {outline > 0 &&
        RING.map(([x, y]) => (
          <Text
            key={`${x}${y}`}
            aria-hidden
            maxFontSizeMultiplier={1.15}
            style={[StyleSheet.absoluteFill, text, { color: colors.black, transform: [{ translateX: x * outline }, { translateY: y * outline }] }]}>
            {children}
          </Text>
        ))}
      <Text role={heading ? 'heading' : undefined} maxFontSizeMultiplier={1.15} style={[text, { color }]}>
        {children}
      </Text>
    </View>
  );
}

/** Überschrift mit eng gesetzten Zeilen. Jede Zeile ist ein eigener Text, damit Umlautpunkte nicht abgeschnitten werden. */
export function Headline({ lines, size }: { lines: string[]; size: number }) {
  return (
    <View accessible role="heading" aria-label={lines.join(' ')}>
      {lines.map((line, i) => (
        <PixelText key={line} size={size} outline={2} align="center" style={i > 0 && { marginTop: -size * 0.26 }}>
          {line}
        </PixelText>
      ))}
    </View>
  );
}

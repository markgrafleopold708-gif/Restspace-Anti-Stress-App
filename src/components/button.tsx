import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { radius } from '@/theme';
import { PixelText } from './pixel-text';

type Props = { title: string; color: string; onPress: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean };

export function Button({ title, color, onPress, style, disabled }: Props) {
  return (
    <Pressable role="button" aria-label={title} disabled={disabled} aria-disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, { backgroundColor: color, opacity: disabled ? 0.55 : pressed ? 0.7 : 1 }, style]}>
      <PixelText size={27}>{title}</PixelText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 58, borderRadius: radius.button, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
});

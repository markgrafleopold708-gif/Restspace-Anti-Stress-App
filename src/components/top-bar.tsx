import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { PixelText } from './pixel-text';

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function TopBar({ title, right }: { title?: string; right?: ReactNode }) {
  return (
    <View style={styles.bar}>
      {title && <PixelText size={28} color={colors.text} align="center">{title}</PixelText>}
      <Pressable role="button" aria-label="Zurück" onPress={goBack} style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}>
        <View style={styles.chevron} />
      </Pressable>
      {right && <View style={styles.right}>{right}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 48, justifyContent: 'center' },
  back: { position: 'absolute', left: -10, top: 0, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  right: { position: 'absolute', right: 0, top: 0 },
  chevron: { width: 13, height: 13, borderLeftWidth: 2.4, borderBottomWidth: 2.4, borderColor: colors.text, transform: [{ rotate: '45deg' }], marginLeft: 5 },
});

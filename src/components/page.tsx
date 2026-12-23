import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type } from '@/theme';
import { PixelText } from './pixel-text';

export function usePagePadding() {
  const insets = useSafeAreaInsets();
  return { top: Math.max(insets.top, 20), bottom: Math.max(insets.bottom, 16) };
}

/** Großer Titel links, wie auf den Seiten Journal und Einstellungen. */
export function PageTitle({ lines, note }: { lines: string[]; note?: ReactNode }) {
  return (
    <View style={styles.title}>
      <View accessible role="heading" aria-label={lines.join(' ')}>
        {lines.map((l, i) => <PixelText key={l} size={50} style={i > 0 && { marginTop: -12 }}>{l}</PixelText>)}
      </View>
      {note && <Text style={[type.body, styles.note]}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({ title: { marginTop: 4 }, note: { color: type.small.color, marginBottom: 18 } });

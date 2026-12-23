import { useEffect, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type } from '@/theme';

type Offer = { text: string; undo: () => void };
let offer: Offer | null = null;
const listeners = new Set<() => void>();
const show = (next: Offer | null) => { offer = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
const current = () => offer;

export const offerUndo = (text: string, undo: () => void) => show({ text, undo });

/** Sechs Sekunden lang lässt sich Gelöschtes zurückholen. */
export function UndoBar() {
  const now = useSyncExternalStore(subscribe, current, current);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!now) return;
    AccessibilityInfo.announceForAccessibility(now.text);
    const timer = setTimeout(() => show(null), 6000);
    return () => clearTimeout(timer);
  }, [now]);
  useEffect(() => () => show(null), []);
  if (!now) return null;
  return (
    <View style={[styles.bar, { bottom: Math.max(insets.bottom, 16) + 80 }]}>
      <Text style={[type.body, styles.text]}>{now.text}</Text>
      <Pressable role="button" onPress={() => { now.undo(); show(null); }} style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}>
        <Text style={[type.action, styles.text]}>Rückgängig</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 20, right: 20, minHeight: 56, paddingLeft: 18, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.text, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: { minHeight: 48, paddingHorizontal: 18, justifyContent: 'center' },
  text: { color: colors.background },
});

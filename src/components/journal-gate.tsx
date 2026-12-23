import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Keyboard, StyleSheet, View } from 'react-native';
import { settings } from '@/logic/personal';
import { askOwner } from '@/logic/unlock';
import { colors, palettes, spacing } from '@/theme';
import { Button } from './button';
import { Kiesel } from './kiesel';
import { usePagePadding } from './page';
import { PixelText } from './pixel-text';
import { TopBar } from './top-bar';

/**
 * Deckt das Journal zu, solange es gesperrt ist. Die Seiten bleiben darunter bestehen,
 * damit beim Schreiben nichts verloren geht. Beim Verlassen der App sperrt es wieder.
 */
export function JournalGate({ children }: { children: ReactNode }) {
  const { lock } = settings.use();
  const [open, setOpen] = useState(!lock);
  const [away, setAway] = useState(false); // schon in der App-Übersicht nichts zeigen
  const asking = useRef(false);

  const ask = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    const answer = await askOwner('Journal öffnen');
    asking.current = false;
    // Ohne Code am iPhone gibt es nichts zu prüfen. Dann nicht aussperren.
    if (answer !== 'closed') setOpen(true);
  }, []);

  useEffect(() => {
    if (!lock) return;
    void ask();
    let left = false;
    const sub = AppState.addEventListener('change', (state) => {
      setAway(state !== 'active');
      if (state === 'background') { left = true; setOpen(false); Keyboard.dismiss(); }
      if (state === 'active' && left) { left = false; void ask(); }
    });
    return () => sub.remove();
  }, [lock, ask]);

  const covered = lock && (!open || away);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }} aria-hidden={covered} accessibilityElementsHidden={covered}>{children}</View>
      {covered && <Cover onUnlock={ask} />}
    </View>
  );
}

function Cover({ onUnlock }: { onUnlock: () => void }) {
  const { top, bottom } = usePagePadding();
  return (
    <View testID="journal-locked" style={[StyleSheet.absoluteFill, styles.cover, { paddingTop: top, paddingBottom: bottom }]}>
      <TopBar />
      <View style={styles.middle}>
        <Kiesel pose="journal" size={196} />
        <PixelText size={36} align="center" heading>Journal gesperrt</PixelText>
      </View>
      <Button title="Entsperren" color={palettes.nervoes.ground} onPress={onUnlock} />
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
});

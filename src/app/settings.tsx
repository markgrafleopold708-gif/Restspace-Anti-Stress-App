import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight } from '@/components/icons';
import { Kiesel } from '@/components/kiesel';
import { PageTitle, usePagePadding } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { TopBar } from '@/components/top-bar';
import { useGo } from '@/hooks/use-go';
import { confirmDelete, inform } from '@/logic/confirm';
import { inhaleTap, tick } from '@/logic/haptics';
import { change, deleteEverything, settings, type Minutes } from '@/logic/personal';
import { askOwner } from '@/logic/unlock';
import { colors, palettes, spacing, type } from '@/theme';

const MINUTES: Minutes[] = [1, 3, 5];

export default function SettingsPage() {
  const { minutes, vibration, lock } = settings.use();
  const go = useGo();
  const { top, bottom } = usePagePadding();

  // An und aus nur mit Face ID oder Code. Sonst könnte jeder die Sperre abschalten.
  const toggleLock = async () => {
    const answer = await askOwner(lock ? 'Sperre ausschalten' : 'Sperre einschalten');
    if (answer === 'open' || (lock && answer === 'no-passcode')) change({ lock: !lock });
    else if (answer === 'no-passcode') inform('Kein Code eingerichtet', 'Richte zuerst in den iPhone-Einstellungen einen Code ein.');
  };

  return (
    <View style={{ flex: 1, paddingTop: top }}>
      <View style={{ paddingHorizontal: spacing.lg }}><TopBar /></View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: bottom }}>
        <PageTitle lines={['Einstellungen']} />
        <Group title="Atmen">
          <View style={styles.duration}>
            <Text style={type.body}>Dauer</Text>
            <View role="radiogroup" aria-label="Dauer" style={styles.choices}>
              {MINUTES.map((m) => (
                <Pressable key={m} role="radio" aria-checked={m === minutes} aria-label={m === 1 ? '1 Minute' : `${m} Minuten`} onPress={() => { change({ minutes: m }); tick(); }} style={[styles.choice, m === minutes && { backgroundColor: palettes.nervoes.ground }]}>
                  <PixelText size={25} color={m === minutes ? colors.white : colors.text}>{m === 1 ? '1 Minute' : `${m} Minuten`}</PixelText>
                </Pressable>
              ))}
            </View>
          </View>
          <Toggle line title="Vibration" hint="Du spürst den Takt in der Hand." on={vibration} onPress={() => { change({ vibration: !vibration }); if (!vibration) inhaleTap(); }} />
        </Group>
        <Group title="Journal">
          <Toggle title="Mit Face ID sperren" hint="Oder mit deinem iPhone-Code." on={lock} onPress={toggleLock} />
        </Group>
        <Group title="Restspace">
          <Row title="Woher die Übungen kommen" onPress={() => go('/sources')} />
          <Row line title="Alle Daten löschen" onPress={() => confirmDelete('Alle Daten löschen?', 'Dein Journal, deine Sätze, dein Garten und deine Einstellungen werden gelöscht. Das lässt sich nicht rückgängig machen.', deleteEverything)} />
        </Group>
        <View style={styles.foot}>
          <Kiesel pose="neutral" size={56} />
          <Text style={[type.small, { textAlign: 'center' }]}>Deine Daten bleiben auf deinem iPhone{'\n'}und in deinem eigenen Backup.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <PixelText size={28} heading style={styles.heading}>{title}</PixelText>
      <View style={styles.group}>{children}</View>
    </>
  );
}

function Toggle({ title, hint, on, line, onPress }: { title: string; hint: string; on: boolean; line?: boolean; onPress: () => void }) {
  return (
    <Pressable role="switch" aria-checked={on} aria-label={title} accessibilityHint={hint} onPress={onPress} style={({ pressed }) => [styles.row, line && styles.line, pressed && { opacity: 0.7 }]}>
      <View style={{ flex: 1 }}>
        <Text style={type.body}>{title}</Text>
        <Text style={type.small}>{hint}</Text>
      </View>
      <View style={[styles.track, on && { backgroundColor: palettes.nervoes.accent, alignItems: 'flex-end' }]}><View style={styles.knob} /></View>
    </Pressable>
  );
}

function Row({ title, line, onPress }: { title: string; line?: boolean; onPress: () => void }) {
  return (
    <Pressable role="button" onPress={onPress} style={({ pressed }) => [styles.row, line && styles.line, pressed && { opacity: 0.7 }]}>
      <Text style={[type.body, { flex: 1 }]}>{title}</Text>
      <ArrowRight />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: 20, marginBottom: 8 },
  group: { backgroundColor: colors.surface, borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden' },
  duration: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 14, gap: 10 },
  choices: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.background },
  choice: { flex: 1, height: 44, borderRadius: 12, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  row: { minHeight: 58, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 2, borderTopColor: colors.background },
  track: { width: 60, height: 34, padding: 4, borderRadius: 12, backgroundColor: colors.off },
  knob: { width: 26, height: 26, borderRadius: 9, backgroundColor: colors.text },
  foot: { marginTop: 'auto', paddingTop: 24, alignItems: 'center', gap: 6 },
});

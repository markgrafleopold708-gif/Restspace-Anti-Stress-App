import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { AppState, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PixelIcon } from '@/components/icons';
import { usePagePadding } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { goBack, TopBar } from '@/components/top-bar';
import { offerUndo } from '@/components/undo';
import { dateLine } from '@/logic/dates';
import { journal, removeEntry, saveEntry, type Entry } from '@/logic/personal';
import { colors, spacing, type } from '@/theme';

const QUESTIONS = ['Was ist heute gut gegangen?', 'Was brauchst du gerade?', 'Was geht dir nicht aus dem Kopf?', 'Worauf freust du dich?', 'Was hat dir heute geholfen?'];

export default function EntryPage() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [saved] = useState(() => journal.get().find((e) => e.id === id));
  if (id && !saved) return <Redirect href="/journal" />;
  return <Editor saved={saved} />;
}

function Editor({ saved }: { saved?: Entry }) {
  const [entry, setEntry] = useState<Entry>(() => saved ?? { id: String(Date.now()), date: Date.now(), title: '', text: '' });
  const [question, setQuestion] = useState(0);
  const body = useRef<ComponentRef<typeof TextInput>>(null);
  const draft = useRef<Entry | null>(null); // noch nicht gespeicherter Stand
  const { top, bottom } = usePagePadding();
  const empty = entry.title === '' && entry.text === '';

  // Leere Einträge werden nicht angelegt. Wer einen alten leert, behält die Fassung von vorher.
  const save = useCallback(() => {
    const now = draft.current;
    draft.current = null;
    if (!now) return;
    const clean = { ...now, title: now.title.trim(), text: now.text.trim() };
    if (clean.title || clean.text) saveEntry(clean);
    else if (saved) saveEntry(saved);
    else removeEntry(now.id);
  }, [saved]);

  // Gesichert wird kurz nach dem Tippen, beim Verlassen der Seite und beim Verlassen der App.
  useEffect(() => {
    const timer = setTimeout(save, 800);
    return () => clearTimeout(timer);
  }, [entry, save]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', save);
    return () => { sub.remove(); save(); };
  }, [save]);

  const write = (part: Partial<Entry>) => {
    const next = { ...entry, ...part };
    draft.current = next;
    setEntry(next);
  };
  const remove = () => {
    if (!saved) return;
    save();
    const last = journal.get().find((e) => e.id === saved.id) ?? saved;
    removeEntry(saved.id);
    offerUndo('Eintrag gelöscht', () => saveEntry(last));
    goBack();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, paddingTop: top }}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <TopBar
          right={
            <Pressable role="button" aria-label="Fertig" onPress={goBack} style={({ pressed }) => [styles.done, pressed && { opacity: 0.7 }]}>
              <PixelIcon name="check" />
            </Pressable>
          }
        />
      </View>
      <View style={styles.sheet}>
        <Text style={[type.body, { color: colors.muted }]}>{dateLine(entry.date)}</Text>
        <TextInput
          aria-label="Titel" placeholder="Titel" placeholderTextColor={colors.muted} selectionColor={colors.text} keyboardAppearance="dark"
          value={entry.title} onChangeText={(title) => write({ title })} returnKeyType="next" onSubmitEditing={() => body.current?.focus()}
          style={[type.action, styles.title]}
        />
        <TextInput
          ref={body} aria-label="Text" placeholder="Schreib einfach los …" placeholderTextColor={colors.muted} selectionColor={colors.text} keyboardAppearance="dark"
          multiline value={entry.text} onChangeText={(text) => write({ text })} style={[type.card, styles.text]}
        />
      </View>
      {!saved && empty && (
        <View style={[styles.question, { marginBottom: bottom }]}>
          <PixelText size={28}>{QUESTIONS[question]}</PixelText>
          <View style={styles.row}>
            <Pressable role="button" style={styles.action} onPress={() => setQuestion((question + 1) % QUESTIONS.length)}><Text style={type.action}>Andere Frage</Text></Pressable>
            <Pressable role="button" style={styles.action} onPress={() => { write({ title: QUESTIONS[question] }); body.current?.focus(); }}><Text style={type.action}>Übernehmen</Text></Pressable>
          </View>
        </View>
      )}
      {saved && (
        <Pressable role="button" onPress={remove} style={[styles.action, { alignItems: 'center', marginBottom: bottom }]}><Text style={type.action}>Eintrag löschen</Text></Pressable>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  done: { width: 56, height: 48, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  sheet: { flex: 1, paddingHorizontal: 24, paddingTop: 10 },
  title: { fontSize: 22, lineHeight: undefined, fontWeight: '700', color: colors.white, height: 48, padding: 0 },
  text: { flex: 1, color: colors.white, padding: 0, paddingTop: 6, textAlignVertical: 'top' },
  question: { marginHorizontal: spacing.lg, borderRadius: 24, borderCurve: 'continuous', backgroundColor: colors.surface, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  action: { minHeight: 48, justifyContent: 'center' },
});

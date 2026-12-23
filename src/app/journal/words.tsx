import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { PixelIcon } from '@/components/icons';
import { PageTitle, usePagePadding } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { TopBar } from '@/components/top-bar';
import { offerUndo } from '@/components/undo';
import { words } from '@/logic/personal';
import { colors, spacing, type } from '@/theme';

export default function Words() {
  const list = words.use();
  const [text, setText] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { top, bottom } = usePagePadding();

  const add = () => {
    const sentence = text.trim();
    if (!sentence) return;
    words.set([...list, sentence]);
    setText('');
    setTimeout(() => scroll.current?.scrollToEnd(), 100);
  };
  const remove = (index: number) => {
    const sentence = list[index];
    words.set(list.filter((_, i) => i !== index));
    offerUndo('Satz gelöscht', () => { const now = words.get(); words.set([...now.slice(0, index), sentence, ...now.slice(index)]); });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, paddingTop: top }}>
      <View style={{ paddingHorizontal: spacing.lg }}><TopBar /></View>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 20 }}>
        <PageTitle lines={['Beruhigende', 'Worte']} note="Sätze, die dir guttun. Bei Panik stehen sie beim Atmen." />
        {list.map((sentence, i) => (
          <View key={`${i}${sentence}`} style={styles.sentence}>
            <PixelText size={30} style={{ flex: 1 }}>{sentence}</PixelText>
            <Pressable role="button" aria-label={`Satz löschen: ${sentence}`} onPress={() => remove(i)} style={({ pressed }) => [styles.remove, pressed && { opacity: 0.5 }]}>
              <PixelIcon name="cross" size={20} color={colors.muted} />
            </Pressable>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.add, { marginBottom: bottom }]}>
        <TextInput
          aria-label="Neuer Satz" placeholder="Neuer Satz" placeholderTextColor={colors.muted} selectionColor={colors.text} keyboardAppearance="dark"
          maxLength={80} value={text} onChangeText={setText} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done"
          style={[type.body, styles.input]}
        />
        <Pressable role="button" aria-label="Satz speichern" onPress={add} style={({ pressed }) => [styles.plus, pressed && { opacity: 0.7 }]}>
          <PixelIcon name="plus" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  sentence: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: 22, borderCurve: 'continuous', paddingVertical: 16, paddingLeft: 20, paddingRight: 6, marginBottom: 12 },
  remove: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  add: { marginHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.raised, borderRadius: 22, borderCurve: 'continuous', padding: 8, paddingLeft: 18 },
  input: { flex: 1, minWidth: 0, height: 48, lineHeight: undefined, padding: 0, color: colors.white },
  plus: { width: 56, height: 48, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
});

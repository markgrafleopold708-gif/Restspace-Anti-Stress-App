import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { PixelIcon } from '@/components/icons';
import { Kiesel } from '@/components/kiesel';
import { PageTitle, usePagePadding } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { TopBar } from '@/components/top-bar';
import { useGo } from '@/hooks/use-go';
import { byMonth, dateLine } from '@/logic/dates';
import { journal, words } from '@/logic/personal';
import { colors, radius, spacing, type } from '@/theme';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function Journal() {
  const entries = journal.use();
  const sentences = words.use();
  const go = useGo();
  const { top, bottom } = usePagePadding();
  return (
    <View style={{ flex: 1, paddingTop: top }}>
      <View style={{ paddingHorizontal: spacing.lg }}><TopBar /></View>
      <SectionList
        sections={byMonth(entries)}
        keyExtractor={(e) => e.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottom + 100 }}
        ListHeaderComponent={
          <>
            <PageTitle lines={['Journal']} note={count(entries.length, 'Eintrag', 'Einträge')} />
            <Pressable role="button" aria-label={`Beruhigende Worte, ${count(sentences.length, 'Satz', 'Sätze')}`} onPress={() => go('/journal/words')} style={({ pressed }) => [styles.words, pressed && styles.pressed]}>
              <View style={styles.ground} />
              <Kiesel pose="journal" size={112} style={styles.stone} />
              <View style={styles.label}>
                <PixelText size={27}>Beruhigende Worte</PixelText>
                <Text style={[type.body, { marginTop: 2 }]}>{count(sentences.length, 'Satz', 'Sätze')}</Text>
              </View>
            </Pressable>
          </>
        }
        ListEmptyComponent={<Text style={[type.body, styles.empty]}>Hier ist Platz für deine Gedanken.</Text>}
        renderSectionHeader={({ section }) => <PixelText size={30} heading style={styles.month}>{section.title}</PixelText>}
        renderItem={({ item }) => (
          <Pressable role="button" onPress={() => go({ pathname: '/journal/entry', params: { id: item.id } })} style={({ pressed }) => [styles.entry, pressed && styles.pressed]}>
            {item.title !== '' && <Text style={[type.action, styles.title]}>{item.title}</Text>}
            {item.text !== '' && <Text style={type.body} numberOfLines={3}>{item.text}</Text>}
            <Text style={[type.small, { marginTop: 10 }]}>{dateLine(item.date)}</Text>
          </Pressable>
        )}
      />
      <Pressable role="button" aria-label="Neuer Eintrag" onPress={() => go('/journal/entry')} style={({ pressed }) => [styles.plus, { bottom }, pressed && { backgroundColor: colors.muted }]}>
        <PixelIcon name="plus" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { height: 132, borderRadius: radius.tile, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.surface },
  ground: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 32, backgroundColor: colors.raised },
  stone: { position: 'absolute', left: 14, bottom: 8 },
  label: { position: 'absolute', left: 142, right: 14, top: 20 },
  empty: { marginTop: 28, textAlign: 'center', color: colors.muted },
  month: { marginTop: 24, marginBottom: 8 },
  entry: { backgroundColor: colors.surface, borderRadius: 22, borderCurve: 'continuous', paddingHorizontal: 18, paddingVertical: 16, marginBottom: 12 },
  title: { fontSize: 18, color: colors.white, marginBottom: 4 },
  // Der dunkle Rand hebt den Knopf von den Karten ab.
  plus: { position: 'absolute', right: 14, width: 76, height: 76, borderWidth: 6, borderColor: colors.background, borderRadius: 26, borderCurve: 'continuous', backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.75 },
});

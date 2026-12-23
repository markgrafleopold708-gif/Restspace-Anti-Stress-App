import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight } from '@/components/icons';
import { PageTitle, usePagePadding } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { colors, spacing, type } from '@/theme';

const SOURCES = [
  { name: 'Lang ausatmen', from: 'Überblick zu Atemübungen, 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9828383/' },
  { name: 'Strohhalm-Atmen', from: 'Body2Brain, Claudia Croos-Müller', url: 'https://inter-action.de/wp-content/uploads/2021/01/Body2Brain-Uebungen.pdf' },
  { name: 'Schlafen wie Soldaten', from: 'Cleveland Clinic, Englisch', url: 'https://health.clevelandclinic.org/military-sleep-method' },
  { name: 'Übungen bei Wut', from: 'aponet.de', url: 'https://www.aponet.de/artikel/wuetend-besser-tief-durchatmen-als-dampf-ablassen-30191' },
  { name: 'Fäuste ballen', from: 'Überblick zu Muskelentspannung, 2024', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10844009/' },
  { name: 'Leise summen', from: 'PubMed Central', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10182780/' },
  { name: 'Schmetterling', from: 'besos-sachsen.de', url: 'https://besos-sachsen.de/schmetterlingsumarmung/' },
  { name: 'Wach bleiben dürfen', from: 'Wikipedia, Englisch', url: 'https://en.wikipedia.org/wiki/Paradoxical_intention' },
  { name: 'Kleine schöne Dinge', from: 'Uniambulanz Köln', url: 'https://kijuhochschulambulanz.uni-koeln.de/wp-content/uploads/2024/04/Liste-angenehmer-Aktivitaeten-im-Bett-und-zuhause-1.pdf' },
  { name: 'Reize und Zählen', from: 'dbt-begleitung.com', url: 'https://dbt-begleitung.com/100-dbt-skills' },
];

export default function Sources() {
  const { top, bottom } = usePagePadding();
  return (
    <View style={{ flex: 1, paddingTop: top }}>
      <View style={{ paddingHorizontal: spacing.lg }}><TopBar /></View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottom }}>
        <PageTitle lines={['Woher die', 'Übungen kommen']} />
        <Text style={[type.body, styles.text]}>Manche Ideen stammen aus Therapie und Forschung. Andere sind einfach kleine Dinge, die guttun können. Nicht alles ist belegt, und nicht alles passt zu jedem.</Text>
        <Text style={[type.body, styles.text]}>Restspace ersetzt keine Behandlung.</Text>
        <View style={styles.group}>
          {SOURCES.map((s, i) => (
            <Pressable key={s.name} role="link" onPress={() => void Linking.openURL(s.url).catch(() => {})} style={({ pressed }) => [styles.row, i > 0 && styles.line, pressed && { opacity: 0.7 }]}>
              <View style={{ flex: 1 }}>
                <Text style={type.body}>{s.name}</Text>
                <Text style={type.small}>{s.from}</Text>
              </View>
              <ArrowRight />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { marginTop: 12 },
  group: { marginTop: 20, backgroundColor: colors.surface, borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden' },
  row: { minHeight: 58, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 2, borderTopColor: colors.background },
});

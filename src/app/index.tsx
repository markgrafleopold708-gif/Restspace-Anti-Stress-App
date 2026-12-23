import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Book, Flower, Gear } from '@/components/icons';
import { Kiesel } from '@/components/kiesel';
import { Headline, PixelText } from '@/components/pixel-text';
import { Scene } from '@/components/scene';
import { FEELINGS, type FeelingId } from '@/data/exercises';
import { useGo } from '@/hooks/use-go';
import { useToday } from '@/hooks/use-today';
import { thirsty } from '@/logic/garden';
import { garden } from '@/logic/personal';
import { colors, palettes, panicButton, radius, spacing } from '@/theme';

const BLOCKS: Record<FeelingId, React.ComponentProps<typeof Scene>['blocks']> = {
  nervoes: [{ left: 1, up: 0, w: 1, h: 2 }, { left: 2, up: 0, w: 1, h: 1 }, { right: 1, up: 0, w: 3, h: 1 }, { right: 2, up: 1, w: 1, h: 2 }],
  wuetend: [{ left: 1, up: 0, w: 2, h: 1 }, { right: 1, up: 0, w: 3, h: 1 }, { right: 2, up: 1, w: 1, h: 1 }],
  niedergeschlagen: [{ right: 2, up: -4, w: 7, h: 1 }, { right: 3, up: -3, w: 5, h: 1 }, { left: 1, up: -4, w: 3, h: 1 }],
  schlaflos: [{ right: 2, up: 14, w: 2, h: 1 }, { right: 3, up: 12, w: 2, h: 2 }, { right: 2, up: 11, w: 2, h: 1 }],
};

export default function Start() {
  const go = useGo();
  const today = useToday();
  const dry = thirsty(garden.use(), today);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const top = Math.max(insets.top, 20);
  const bottom = Math.max(insets.bottom, 16);
  // Auf kleinen iPhones werden die Kacheln flacher, damit alles ohne Scrollen passt.
  const small = height < 740;
  const panic = small ? 88 : 118;
  const journal = small ? 50 : 58;
  const tile = Math.round(Math.min(168, Math.max(112, (height - top - bottom - 90 - 128 - panic - journal - 3 * spacing.md - 6) / 2)));
  const stone = tile - 56;

  return (
    <ScrollView bounces={false} contentContainerStyle={{ flexGrow: 1, paddingTop: top, paddingBottom: bottom, paddingHorizontal: spacing.lg }}>
      <View style={styles.logo}>
        <PixelText size={40} color={colors.text}>Restspace</PixelText>
        <Kiesel pose="sitzt" size={56} style={styles.sitting} />
        <Pressable role="button" aria-label="Garten" accessibilityHint={dry ? 'Heute ist noch nicht gegossen' : undefined} onPress={() => go('/garden')} style={({ pressed }) => [styles.flower, pressed && { opacity: 0.5 }]}>
          <Flower thirsty={dry} />
        </Pressable>
        <Pressable role="button" aria-label="Einstellungen" onPress={() => go('/settings')} style={({ pressed }) => [styles.gear, pressed && { opacity: 0.5 }]}>
          <Gear />
        </Pressable>
      </View>
      <View style={styles.headline}>
        <Headline size={50} lines={['Wie fühlst du', 'dich gerade?']} />
      </View>
      <View style={styles.grid}>
        {FEELINGS.map(({ id, name }) => (
          <Pressable key={id} role="button" aria-label={name} style={({ pressed }) => [styles.tile, pressed && styles.pressed]} onPress={() => go({ pathname: '/movement', params: { feeling: id } })}>
            <Scene palette={palettes[id]} ground={40} blocks={id === 'schlaflos' ? BLOCKS[id]!.map((b) => ({ ...b, up: b.up - Math.ceil((168 - tile) / 8) })) : BLOCKS[id]} style={[styles.scene, { height: tile }]}>
              <Kiesel pose={id} size={stone} style={{ position: 'absolute', bottom: 16, alignSelf: 'center' }} />
              <PixelText size={22} outline={1} style={styles.name}>{name}</PixelText>
            </Scene>
          </Pressable>
        ))}
      </View>
      <Pressable role="button" aria-label="Extreme Panik" accessibilityHint="Startet sofort eine Atemübung" style={({ pressed }) => [{ marginTop: spacing.md }, pressed && styles.pressed]} onPress={() => go({ pathname: '/breathe', params: { feeling: 'panik' } })}>
        <Scene palette={panicButton} ground={28} blocks={[]} style={[styles.scene, { height: panic }]}>
          <Kiesel pose="panisch" size={panic - 6} style={{ position: 'absolute', left: 16, bottom: 4 }} />
          <PixelText size={34} outline={1} style={[styles.panic, { top: panic / 2 - 33 }]}>Extreme Panik</PixelText>
        </Scene>
      </Pressable>
      <Pressable role="button" aria-label="Journal" onPress={() => go('/journal')} style={({ pressed }) => [styles.journal, { height: journal }, pressed && styles.pressed]}>
        <Book />
        <PixelText size={27} outline={1}>Journal</PixelText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  logo: { height: 90, alignItems: 'center', justifyContent: 'flex-end' },
  sitting: { position: 'absolute', left: '50%', marginLeft: 2, bottom: 26 },
  headline: { height: 116, marginTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexBasis: '40%', flexGrow: 1 },
  scene: { borderRadius: radius.tile, borderCurve: 'continuous' },
  name: { position: 'absolute', left: 14, top: 12 },
  panic: { position: 'absolute', left: 144 },
  flower: { position: 'absolute', left: -6, top: 0, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  gear: { position: 'absolute', right: -8, top: 0, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  journal: { marginTop: spacing.md + 6, borderRadius: radius.button, borderCurve: 'continuous', backgroundColor: colors.surface, flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.75 },
});

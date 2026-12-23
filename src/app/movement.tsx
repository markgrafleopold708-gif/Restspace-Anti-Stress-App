import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { Kiesel } from '@/components/kiesel';
import { MovementSlider } from '@/components/movement-slider';
import { Headline, PixelText } from '@/components/pixel-text';
import { Scene } from '@/components/scene';
import { TopBar } from '@/components/top-bar';
import { FEELINGS, type Movement, type Pose } from '@/data/exercises';
import { useGo } from '@/hooks/use-go';
import { tick } from '@/logic/haptics';
import { palettes, radius, spacing, type } from '@/theme';

const LEVELS: { name: string; hint: string; pose: Pose; bottom: number }[] = [
  { name: 'So gut wie gar nicht', hint: 'Im Bett, in der Bahn oder im Meeting.', pose: 'liegt', bottom: 8 },
  { name: 'Nur leicht', hint: 'Im Sitzen oder Stehen, ohne aufzufallen.', pose: 'neutral', bottom: 26 },
  { name: 'Stark', hint: 'Du hast Platz und kannst aufstehen.', pose: 'springt', bottom: 58 },
];
const LABELS = LEVELS.map((l) => l.name);

export default function MovementQuestion() {
  const params = useLocalSearchParams<{ feeling: string }>();
  const feeling = FEELINGS.find((f) => f.id === params.feeling);
  const [value, setValue] = useState<Movement>(1);
  const change = useCallback((v: Movement) => { setValue(v); tick(); }, []);
  const go = useGo();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  if (!feeling) return <Redirect href="/" />;

  const palette = palettes[feeling.id];
  const level = LEVELS[value];
  const scene = height < 740 ? 180 : 256;
  const k = scene / 256;

  return (
    <ScrollView bounces={false} contentContainerStyle={{ flexGrow: 1, paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 16), paddingHorizontal: spacing.lg }}>
      <TopBar title={feeling.name} />
      <View style={styles.headline}>
        <Headline size={44} lines={['Wie viel Bewegung', 'ist gerade möglich?']} />
      </View>
      <Scene palette={palette} ground={72 * k} style={{ height: scene, borderRadius: radius.tile, borderCurve: 'continuous' }}>
        {value === 2 && <View style={[styles.shadow, { bottom: 24 * k, backgroundColor: palette.accent }]} />}
        <Kiesel pose={level.pose} size={196 * k} style={{ position: 'absolute', alignSelf: 'center', bottom: level.bottom * k }} />
      </Scene>
      <View style={styles.level}>
        <PixelText size={36} align="center">{level.name}</PixelText>
        <Text style={[type.body, { textAlign: 'center', marginTop: 4 }]}>{level.hint}</Text>
      </View>
      <MovementSlider value={value} labels={LABELS} accent={palette.accent} onChange={change} />
      <View style={styles.ends}>
        <Text style={type.small}>gar nicht</Text>
        <Text style={type.small}>stark</Text>
      </View>
      <Button title="Weiter" color={palette.ground} style={styles.next} onPress={() => go({ pathname: '/cards', params: { feeling: feeling.id, movement: value } })} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headline: { marginTop: 18, marginBottom: 22 },
  shadow: { position: 'absolute', alignSelf: 'center', width: 72, height: 8 },
  level: { minHeight: 92, marginTop: 16, marginBottom: 16 },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, marginBottom: 20 },
  next: { marginTop: 'auto' },
});

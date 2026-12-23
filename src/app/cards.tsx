import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExerciseCard, type CardHandle } from '@/components/exercise-card';
import { TopBar } from '@/components/top-bar';
import { FEELINGS, type Movement } from '@/data/exercises';
import { useGo } from '@/hooks/use-go';
import { tick } from '@/logic/haptics';
import { buildDeck, remember, skip } from '@/logic/selection';
import { palettes, spacing, type } from '@/theme';

// Nur im Arbeitsspeicher: Was du gewählt hast, wird nie gespeichert.
let seen: string[] = [];

export default function Cards() {
  const params = useLocalSearchParams<{ feeling: string; movement: string }>();
  const feeling = FEELINGS.find((f) => f.id === params.feeling);
  const movement = ['0', '1', '2'].indexOf(params.movement);
  if (!feeling || movement < 0) return <Redirect href="/" />;
  return <Deck feeling={feeling} movement={movement as Movement} />;
}

function Deck({ feeling, movement }: { feeling: (typeof FEELINGS)[number]; movement: Movement }) {
  const [deck, setDeck] = useState(() => buildDeck(feeling.id, movement, seen));
  const [space, setSpace] = useState(0);
  const top = useRef<CardHandle>(null);
  const current = deck[0].id;
  useEffect(() => { seen = remember(seen, current); }, [current]);
  const go = useGo();
  const insets = useSafeAreaInsets();
  const next = useCallback((id: string) => {
    tick();
    setDeck((d) => (d[0].id === id ? skip(d) : d));
  }, []);

  return (
    <View style={{ flex: 1, paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 16), paddingHorizontal: spacing.lg }}>
      <TopBar title={feeling.name} />
      <View style={styles.stack} onLayout={(e) => setSpace(e.nativeEvent.layout.height)}>
        {space > 0 && deck.slice(0, 3).map((e, depth) => (
          <ExerciseCard
            key={e.id}
            ref={depth === 0 ? top : undefined}
            exercise={e}
            palette={palettes[feeling.id]}
            depth={depth}
            height={Math.min(566, space - 28)}
            onSkip={next}
            onStart={() => go({ pathname: '/breathe', params: { feeling: feeling.id } })}
          />
        ))}
      </View>
      <Pressable role="button" onPress={() => top.current?.away()} style={({ pressed }) => [styles.other, pressed && { opacity: 0.6 }]}>
        <Text style={type.action}>Andere Übung</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1, marginTop: 10 },
  other: { minHeight: 52, alignItems: 'center', justifyContent: 'center' },
});

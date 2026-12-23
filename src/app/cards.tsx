import { Redirect, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExerciseCard, PEEK } from '@/components/exercise-card';
import { TopBar } from '@/components/top-bar';
import { FEELINGS, type Exercise, type Movement } from '@/data/exercises';
import { useGo } from '@/hooks/use-go';
import { tick } from '@/logic/haptics';
import { swiped } from '@/logic/personal';
import { buildDeck, remember, skip } from '@/logic/selection';
import { palettes, spacing } from '@/theme';

// Nur im Arbeitsspeicher: Was du gewählt hast, wird nie gespeichert.
let seen: string[] = [];
const BEHIND = 3; // so viele Karten schauen höchstens heraus

function pageOf(e: Exercise, feeling: string): Href {
  if (e.kind === 'play') return `/play/${e.id}` as Href;
  if (e.kind === 'walk') return { pathname: '/walk', params: { id: e.id } };
  return { pathname: '/breathe', params: { feeling } };
}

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
  const [hint] = useState(() => !swiped.get());
  const [first] = useState(deck[0].id);
  const current = deck[0];
  useEffect(() => {
    seen = remember(seen, current.id);
    if (current.id !== first) AccessibilityInfo.announceForAccessibility(current.name);
  }, [current, first]);
  const go = useGo();
  const insets = useSafeAreaInsets();
  const next = useCallback((id: string) => {
    tick();
    if (!swiped.get()) swiped.set(true);
    setDeck((d) => (d[0].id === id ? skip(d) : d));
  }, []);

  return (
    <View style={{ flex: 1, paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 16), paddingHorizontal: spacing.lg }}>
      <TopBar title={feeling.name} />
      <View style={styles.stack} onLayout={(e) => setSpace(e.nativeEvent.layout.height)}>
        {space > 0 && deck.slice(0, BEHIND + 1).map((e, depth) => (
          <ExerciseCard
            key={e.id}
            exercise={e}
            palette={palettes[feeling.id]}
            depth={depth}
            height={Math.min(600, space - BEHIND * PEEK)}
            hint={hint && depth === 0 && e.id === first}
            onSkip={next}
            onStart={() => go(pageOf(e, feeling.id))}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1, marginTop: 10 },
});

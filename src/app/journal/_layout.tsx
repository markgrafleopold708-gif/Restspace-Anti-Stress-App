import { Stack } from 'expo-router';
import { JournalGate } from '@/components/journal-gate';
import { UndoBar } from '@/components/undo';
import { colors } from '@/theme';

export default function JournalLayout() {
  return (
    <JournalGate>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      <UndoBar />
    </JournalGate>
  );
}

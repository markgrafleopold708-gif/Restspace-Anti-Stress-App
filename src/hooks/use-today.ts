import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { dayKey } from '@/logic/garden';

/** Der heutige Tag. Wird neu gelesen, wenn man zurückkommt, auch wenn die App über Nacht offen war. */
export function useToday(): string {
  const [today, setToday] = useState(() => dayKey(new Date()));
  useFocusEffect(useCallback(() => {
    const look = () => setToday(dayKey(new Date()));
    look();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') look(); });
    return () => sub.remove();
  }, []));
  return today;
}

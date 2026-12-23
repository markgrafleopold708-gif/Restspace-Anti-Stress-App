import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import type { Step } from '@/logic/guided';

/** Läuft die Schritte einmal durch. Ist die App im Hintergrund, wartet sie und beginnt den Schritt danach neu. */
export function useSteps(steps: readonly Step[]) {
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(true);
  const done = index >= steps.length;
  const step = done ? null : steps[index];
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!active || !step) return;
    AccessibilityInfo.announceForAccessibility(`${step.title}. ${step.text}`);
    const next = setTimeout(() => setIndex((i) => (i === index ? i + 1 : i)), step.seconds * 1000);
    return () => clearTimeout(next);
  }, [active, index, step]);
  const again = useCallback(() => setIndex(0), []);
  const end = useCallback(() => setIndex(steps.length), [steps]);
  return { index, step, done, active, again, end };
}

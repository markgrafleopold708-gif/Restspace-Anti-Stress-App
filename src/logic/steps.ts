import { Pedometer } from 'expo-sensors';

/** on: zählt mit, denied: nicht erlaubt, none: dieses Gerät kann nicht zählen */
export type StepAccess = 'on' | 'denied' | 'none';

export async function askForSteps(): Promise<StepAccess> {
  try {
    if (!(await Pedometer.isAvailableAsync())) return 'none';
    return (await Pedometer.requestPermissionsAsync()).granted ? 'on' : 'denied';
  } catch {
    return 'none';
  }
}

/** Meldet die Schritte seit dem Aufruf. Das iPhone meldet sie nicht einzeln, sondern alle paar Sekunden. */
export function watchSteps(onSteps: (steps: number) => void): () => void {
  const sub = Pedometer.watchStepCount((r) => onSteps(r.steps));
  return () => sub.remove();
}

/** Schritte seit einem Zeitpunkt, auch die bei ausgeschaltetem Bildschirm. */
export async function stepsSince(start: number): Promise<number> {
  try {
    return (await Pedometer.getStepCountAsync(new Date(start), new Date())).steps;
  } catch {
    return 0;
  }
}

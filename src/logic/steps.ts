import { DeviceMotion, Pedometer } from 'expo-sensors';
import { AppState } from 'react-native';
import { createStepDetector, upwards } from './step-detector';
import { createStepLog } from './step-log';

/** on: zählt mit, denied: nicht erlaubt, none: dieses Gerät kann nicht zählen */
export type StepAccess = 'on' | 'denied' | 'none';

export async function askForSteps(): Promise<StepAccess> {
  try {
    if (!(await DeviceMotion.isAvailableAsync())) return 'none';
    return (await DeviceMotion.requestPermissionsAsync()).granted ? 'on' : 'denied';
  } catch {
    return 'none';
  }
}

const PACE = 180; // Millisekunden

/**
 * Meldet jeden Schritt sofort, solange die App offen ist. Kommen mehrere zusammen, dann kurz hintereinander.
 * Live zählt nur, was sich wie Gehen mit dem Handy in der Hand anfühlt. Das iPhone zählt später, aber zuverlässig mit: Kennt es deutlich mehr Schritte, werden sie nachgetragen.
 */
export function watchSteps(onSteps: (steps: number) => void): () => void {
  const detect = createStepDetector();
  const log = __DEV__ ? createStepLog() : undefined;
  let live = 0;
  let waiting = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const release = () => {
    timer = undefined;
    if (!waiting) return;
    waiting--;
    timer = setTimeout(release, PACE);
    onSteps(1);
  };
  const more = (steps: number) => {
    live += steps;
    waiting += steps;
    if (waiting && !timer) release();
  };
  DeviceMotion.setUpdateInterval(20);
  const motion = DeviceMotion.addListener(({ acceleration: own, accelerationIncludingGravity: all, rotationRate: r }) => {
    if (!own) return;
    const up = upwards(own, { x: all.x - own.x, y: all.y - own.y, z: all.z - own.z });
    const turn = r ? (Math.hypot(r.alpha, r.beta, r.gamma) * Math.PI) / 180 : 0;
    const across = Math.sqrt(Math.max(0, own.x ** 2 + own.y ** 2 + own.z ** 2 - up ** 2));
    const steps = detect(up, own.timestamp, turn, across);
    log?.add(up, turn, across, own.timestamp, steps);
    if (steps) more(steps);
  });
  // Nach der Rückkehr aus der Tasche holt die Seite die Schritte selbst ab, hier zählen sie nicht noch einmal.
  let back = -Infinity;
  const app = AppState.addEventListener('change', (state) => { if (state === 'active') back = Date.now(); });
  const phone = Pedometer.watchStepCount(({ steps }) => {
    log?.phone(steps);
    const missed = steps - live;
    if (missed < 3) return;
    live = steps;
    if (AppState.currentState === 'active' && Date.now() - back > 5000) onSteps(missed);
  });
  return () => {
    motion.remove();
    phone.remove();
    app.remove();
    clearTimeout(timer);
    if (waiting) onSteps(waiting);
    waiting = 0;
    log?.print();
  };
}

/** Was das iPhone in dieser Zeit selbst gezählt hat, auch bei ausgeschaltetem Bildschirm. */
export async function stepsBetween(from: number, to: number): Promise<number> {
  try {
    return (await Pedometer.getStepCountAsync(new Date(from), new Date(to))).steps;
  } catch {
    return 0;
  }
}

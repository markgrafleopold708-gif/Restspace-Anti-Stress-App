import { DeviceMotion, Pedometer } from 'expo-sensors';
import { createStepDetector, upwards } from './step-detector';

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

const PACE = 220; // Millisekunden

/**
 * Meldet jeden Schritt sofort, solange die App offen ist.
 * Die ersten vier Schritte werden zusammen erkannt und kommen kurz hintereinander, damit man jeden sieht.
 */
export function watchSteps(onSteps: (steps: number) => void): () => void {
  const detect = createStepDetector();
  let waiting = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const release = () => {
    timer = undefined;
    if (!waiting) return;
    waiting--;
    timer = setTimeout(release, PACE);
    onSteps(1);
  };
  DeviceMotion.setUpdateInterval(20);
  const sub = DeviceMotion.addListener(({ acceleration: own, accelerationIncludingGravity: all }) => {
    if (!own) return;
    waiting += detect(upwards(own, { x: all.x - own.x, y: all.y - own.y, z: all.z - own.z }), own.timestamp);
    if (waiting && !timer) release();
  });
  return () => {
    sub.remove();
    clearTimeout(timer);
    if (waiting) onSteps(waiting);
    waiting = 0;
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

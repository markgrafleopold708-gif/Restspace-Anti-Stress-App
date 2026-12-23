import { DeviceMotion, Pedometer } from 'expo-sensors';
import { newDetector, sense, upwards } from './step-detector';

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

/** Meldet jeden Schritt sofort, solange die App offen ist. */
export function watchSteps(onSteps: (steps: number) => void): () => void {
  let detector = newDetector();
  DeviceMotion.setUpdateInterval(20);
  const sub = DeviceMotion.addListener(({ acceleration: own, accelerationIncludingGravity: all }) => {
    if (!own) return;
    const before = detector.steps;
    detector = sense(detector, upwards(own, { x: all.x - own.x, y: all.y - own.y, z: all.z - own.z }), own.timestamp);
    if (detector.steps > before) onSteps(detector.steps - before);
  });
  return () => sub.remove();
}

/** Was das iPhone in dieser Zeit selbst gezählt hat, auch bei ausgeschaltetem Bildschirm. */
export async function stepsBetween(from: number, to: number): Promise<number> {
  try {
    return (await Pedometer.getStepCountAsync(new Date(from), new Date(to))).steps;
  } catch {
    return 0;
  }
}

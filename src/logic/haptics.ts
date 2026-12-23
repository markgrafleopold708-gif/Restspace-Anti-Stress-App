import * as Haptics from 'expo-haptics';
import { Vibration } from 'react-native';

// Ohne Vibration läuft alles normal weiter, darum werden Fehler geschluckt.
const quiet = (p: Promise<void>) => void p.catch(() => {});
export const tick = () => quiet(Haptics.selectionAsync());
export const inhaleTap = () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
export const thud = () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
export const strongThud = () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
/** Eine Luftblase platzt: erst der Druck, gleich danach der harte Knack. */
export const pop = () => {
  strongThud();
  setTimeout(() => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)), 35);
};
/** Die ganze Folie ist platt. */
export const allDone = () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
/** Samenpäckchen: ein Ruck, dann reißt das Papier. */
export const rip = () => {
  strongThud();
  for (let i = 1; i <= 6; i++) setTimeout(() => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)), 40 * i);
  setTimeout(strongThud, 290);
};
/** Das Stärkste, was das iPhone kann: der lange Vibrationsmotor, zweimal, danach schwere Schläge. */
export const triumph = () => {
  Vibration.vibrate();
  const steps: [number, () => void][] = [[540, () => Vibration.vibrate()], [1080, strongThud], [1200, strongThud], [1320, strongThud], [1520, allDone]];
  const timers = steps.map(([ms, run]) => setTimeout(run, ms));
  return () => timers.forEach(clearTimeout);
};
export const exhaleTap = () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft));

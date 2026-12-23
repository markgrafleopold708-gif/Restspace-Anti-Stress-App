import * as Haptics from 'expo-haptics';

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
export const exhaleTap = () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft));

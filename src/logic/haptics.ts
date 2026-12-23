import * as Haptics from 'expo-haptics';

// Ohne Vibration läuft alles normal weiter, darum werden Fehler geschluckt.
const quiet = (p: Promise<void>) => void p.catch(() => {});
export const tick = () => quiet(Haptics.selectionAsync());
export const inhaleTap = () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
export const exhaleTap = () => quiet(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft));

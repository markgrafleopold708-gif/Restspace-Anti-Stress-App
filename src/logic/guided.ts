/** Geführte Übungen, die einmal durchlaufen und dann von selbst enden. */
export type Step = { title: string; text: string; seconds: number; breath?: 'in' | 'out' };

export const STRAW: Step[] = [
  { title: 'Mach die Lippen rund', text: 'Als wäre da ein dicker Strohhalm.', seconds: 4 },
  { title: 'Einsaugen', text: 'Langsam und genüsslich, bis du voller Luft bist.', seconds: 5, breath: 'in' },
  { title: 'Ausschnauben', text: 'Lass die Lippen locker flattern, wie ein Pferd.', seconds: 6, breath: 'out' },
];

const breaths: Step[] = Array.from({ length: 4 }, () => [
  { title: 'Einatmen', text: '', seconds: 4, breath: 'in' as const },
  { title: 'Ausatmen', text: '', seconds: 7, breath: 'out' as const },
]).flat();

export const SOLDIER: Step[] = [
  { title: 'Leg dich hin', text: 'Immer wenn das Handy sanft tippt, kommt der nächste Schritt. Dazwischen darfst du die Augen zumachen.', seconds: 9 },
  { title: 'Gesicht', text: 'Lass Stirn, Augen und Kiefer weich werden. Auch die Zunge.', seconds: 16 },
  { title: 'Schultern', text: 'Lass sie tief sinken. Dann werden die Arme schwer, erst einer, dann der andere.', seconds: 18 },
  ...breaths,
  { title: 'Beine', text: 'Erst die Oberschenkel, dann die Waden. Lass die Füße einfach zur Seite fallen.', seconds: 18 },
  { title: 'Stiller See', text: 'Du liegst in einem Kanu und treibst ganz langsam. Über dir ist nur der Himmel.', seconds: 24 },
  { title: 'Kopf frei', text: 'Kommt ein Gedanke, lass ihn vorbeiziehen und schau wieder in den Himmel.', seconds: 16 },
];

export const length = (steps: readonly Step[]): number => steps.reduce((sum, s) => sum + s.seconds, 0);

/** Zeitpunkte in Millisekunden, zu denen das iPhone tippt. */
export function taps(seconds: number, every: number): number[] {
  return Array.from({ length: Math.floor((seconds * 1000 - 1) / every) + 1 }, (_, i) => i * every);
}

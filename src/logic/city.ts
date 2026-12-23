import plan from '@/assets/mitmachen/stadt.json';

/** Lichter ausknipsen. Den Plan der Stadt schreibt docs/design/kiesel/mitmachen.py, damit Bild und Tippflächen zusammenpassen. */
export const CITY = plan;
export type WindowPicture = 'leer' | 'katze' | 'pflanze' | 'lampe' | 'vorhang' | 'buecher' | 'stein';

/** Ein Fenster geht aus oder wieder an. */
export const toggle = (lit: readonly number[], i: number): number[] => (lit.includes(i) ? lit.filter((n) => n !== i) : [...lit, i]);

/** 1 = alles hell und warm, 0 = Nacht. Das erste Licht, das ausgeht, verändert am meisten, damit man es gleich merkt. */
export const warmth = (lit: number, all: number): number => 1 - Math.sqrt(1 - Math.max(0, Math.min(1, lit / all)));

/** Kein Zählen und kein Ziel, nur ein ruhiger Satz dazu. */
export function lineFor(lit: number, all: number): string {
  if (lit >= all) return 'Tipp auf ein Fenster und knips es aus.';
  if (lit > all / 2) return 'Die Ersten gehen schon schlafen.';
  if (lit > 0) return 'Schau, wie ruhig es wird.';
  return 'Die ganze Stadt schläft. Kiesel auch.';
}

/** So groß ist ein Block in Punkten: Alle drei Häuser passen in die Breite, die ganze Stadt in die Höhe. */
export const blockFor = (width: number, space: number): number => Math.max(5, Math.floor(Math.min(width / 54, space / CITY.hoch)));

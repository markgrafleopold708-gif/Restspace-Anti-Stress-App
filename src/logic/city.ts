import plan from '@/assets/mitmachen/stadt.json';

/** Lichter anmachen. Den Plan der Stadt schreibt docs/design/kiesel/mitmachen.py, damit Bild und Tippflächen zusammenpassen. */
export const CITY = plan;
export type WindowPicture = 'leer' | 'katze' | 'pflanze' | 'lampe' | 'vorhang' | 'buecher' | 'stein';

/** Ein Fenster geht an oder wieder aus. */
export const toggle = (lit: readonly number[], i: number): number[] => (lit.includes(i) ? lit.filter((n) => n !== i) : [...lit, i]);

/** 0 = kalt und dunkel, 1 = ganz warm. Die ersten Lichter verändern am meisten, damit man es gleich merkt. */
export const warmth = (lit: number, all: number): number => Math.sqrt(Math.max(0, Math.min(1, lit / all)));

/** Kein Zählen und kein Ziel, nur ein ruhiger Satz dazu. */
export function lineFor(lit: number, all: number): string {
  if (lit === 0) return 'Tipp auf ein Fenster. Jemand macht Licht.';
  if (lit < all / 3) return 'Es wird schon ein bisschen heller.';
  if (lit < all) return 'Schau, wie warm es wird.';
  return 'Überall brennt Licht. Bleib gern noch.';
}

/** So groß ist ein Block in Punkten: Alle drei Häuser passen in die Breite, die ganze Stadt in die Höhe. */
export const blockFor = (width: number, space: number): number => Math.max(5, Math.floor(Math.min(width / 54, space / CITY.hoch)));

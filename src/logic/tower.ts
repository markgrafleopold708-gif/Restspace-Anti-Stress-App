import sizes from '@/assets/mitmachen/steine.json';

/** Steine stapeln. Breite und Höhe der Steine in Blöcken schreibt docs/design/kiesel/mitmachen.py. */
export const STONES = sizes.map(([wide, high]) => ({ wide, high }));
export const KIESEL = 12; // Kiesel ist 12 x 12 Blöcke groß
const HIGH = STONES.reduce((sum, s) => sum + s.high, 0);
const WIDE = 62; // Kiesel, Turm und der nächste Stein nebeneinander

export type Place = { block: number; tower: number; slot: number; kiesel: number };

/** Der ganze Turm passt hin, mit Kiesel obendrauf. x-Werte sind Mitten in Punkten. */
export function placeFor(width: number, space: number): Place {
  const block = Math.max(4, Math.floor(Math.min(width / WIDE, space / (HIGH + KIESEL + 2), 8)));
  const left = (width - WIDE * block) / 2;
  return { block, kiesel: left + 8 * block, tower: left + 30 * block, slot: left + 51 * block };
}

/** Wie weit der Stein neben der Turmmitte liegen darf, in Blöcken. Er liegt immer sicher auf dem darunter, der Turm fällt nie um. */
export function settle(below: readonly number[], wanted: number): number {
  const i = below.length;
  const under = i > 0 ? below[i - 1] : 0;
  const reach = i > 0 ? STONES[i - 1].wide * 0.22 : 3;
  const near = Math.max(under - reach, Math.min(under + reach, wanted));
  return Math.round(Math.max(-4, Math.min(4, near)));
}

/** Höhe des Turms in Blöcken, wenn so viele Steine liegen. */
export const heightOf = (count: number): number => STONES.slice(0, count).reduce((sum, s) => sum + s.high, 0);

export function lineFor(count: number): string {
  if (count === 0) return 'Zieh den Stein in die Mitte.';
  if (count < 3) return 'Und jetzt den nächsten obendrauf.';
  if (count < 6) return 'Ganz in Ruhe. Der Turm hält.';
  return 'Der wird richtig hoch.';
}

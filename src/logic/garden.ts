/** Der tägliche Garten. Verpasste Tage schaden nie: Nichts verwelkt, und die Tage zählen einfach weiter. */
export const FLOWERS = ['sonne', 'tulpe', 'glocke', 'marge', 'rose'] as const;
export type FlowerId = (typeof FLOWERS)[number];
export const NAMES: Record<FlowerId, string> = { sonne: 'Sonnenblume', tulpe: 'Tulpe', glocke: 'Glockenblume', marge: 'Margerite', rose: 'Rose' };
export type Stage = 0 | 1 | 2 | 3 | 4;

export type Garden = {
  /** an so vielen Tagen wurde gegossen */
  days: number;
  /** letzter Tag mit Gießen, z. B. 2026-12-23 */
  last: string | null;
  growing: { kind: FlowerId; stage: Stage } | null;
  /** fertige Blumen, die älteste zuerst */
  grown: FlowerId[];
};
export type Phase = 'choose' | 'water' | 'bloom' | 'rest';

export const EMPTY: Garden = { days: 0, last: null, growing: null, grown: [] };
export const BLOOM: Stage = 4;

/** Der Tag nach der Uhr des iPhones, nicht nach Weltzeit. */
export const dayKey = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function phaseOf(g: Garden, today: string): Phase {
  if (g.growing?.stage === BLOOM) return 'bloom';
  if (g.last === today) return 'rest';
  return g.growing ? 'water' : 'choose';
}
export const thirsty = (g: Garden, today: string): boolean => phaseOf(g, today) !== 'rest';

export const plant = (g: Garden, kind: FlowerId): Garden => (g.growing ? g : { ...g, growing: { kind, stage: 0 } });

/** Einmal am Tag wächst die Pflanze eine Stufe. */
export function water(g: Garden, today: string): Garden {
  if (!g.growing || g.last === today || g.growing.stage === BLOOM) return g;
  return { ...g, days: g.days + 1, last: today, growing: { ...g.growing, stage: (g.growing.stage + 1) as Stage } };
}

/** Die blühende Blume bekommt ihren festen Platz. */
export const keep = (g: Garden): Garden => (g.growing?.stage === BLOOM ? { ...g, growing: null, grown: [...g.grown, g.growing.kind] } : g);

/** Plätze im Beet in Blöcken: x von links im Hintergrundbild, y vom unteren Rand, k = Punkte je Bildpunkt. Der Weg bleibt frei. */
export type Spot = { x: number; y: number; k: number };
const row = (y: number, k: number, xs: number[]): Spot[] => xs.map((x) => ({ x, y, k }));
export const SPOTS: Spot[] = [
  ...row(48, 4, [16, 63, 40]), ...row(59, 3, [28, 51, 72, 14]), ...row(20, 5, [15.5, 65]), ...row(48, 4, [28, 52]),
  ...row(59, 3, [39.5, 61.5]), ...row(20, 5, [41]), ...row(64, 3, [20, 33, 45, 56, 66]), ...row(54, 4, [22, 34, 46, 57]),
];

/** Jede Blume behält ihren Platz. Erst wenn alle voll sind, rücken neue an die Stelle der ältesten. Hinten Stehendes zuerst. */
export function beds(grown: readonly FlowerId[]): (Spot & { kind: FlowerId; index: number })[] {
  const at = new Map<number, FlowerId>();
  grown.forEach((kind, i) => at.set(i % SPOTS.length, kind));
  return [...at].map(([index, kind]) => ({ ...SPOTS[index], kind, index })).sort((a, b) => b.y - a.y);
}

export const daysText = (days: number): string => (days === 1 ? '1 Tag' : `${days} Tage`);

export function restLine(g: Garden): string {
  switch (g.growing?.stage) {
    case 1: return 'Ein kleiner Trieb ist da. Bis morgen.';
    case 2: return 'Sie ist ein ganzes Stück gewachsen. Bis morgen.';
    case 3: return 'Eine Knospe! Beim nächsten Gießen geht sie auf.';
    default: return 'Für heute ist alles getan. Bis morgen.';
  }
}

/** Bei jedem Schritt gehen die Beine einmal auf und wieder zu. Auf ganzen Zahlen steht Kiesel. */
export function legsOpen(shown: number): boolean {
  'worklet';
  const part = shown - Math.floor(shown);
  return part > 0.12 && part < 0.62;
}

/**
 * Kiesel folgt jedem Schritt weich und kommt gleich danach zum Stehen.
 * War das Handy in der Tasche, springt er bis kurz vor den neuen Stand.
 */
export function follow(shown: number, target: number, seconds: number): number {
  'worklet';
  const lag = target - shown;
  if (lag <= 0.03) return target;
  if (lag > 8) return target - 4;
  return target - lag * Math.exp(-seconds / 0.3);
}

export const withDots = (n: number): string => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

export function farewell(steps: number): string {
  if (steps < 1) return 'Schön, dass du losgegangen bist.';
  return steps === 1 ? 'Ihr seid einen Schritt zusammen gegangen.' : `Ihr seid ${withDots(steps)} Schritte zusammen gegangen.`;
}

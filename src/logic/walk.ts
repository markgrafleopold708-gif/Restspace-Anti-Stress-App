/**
 * Kiesel holt gemeldete Schritte in ruhigem Tempo auf, denn sie kommen in Schüben.
 * War das Handy länger in der Tasche, springt er bis kurz vor den neuen Stand.
 */
export function catchUp(shown: number, target: number, seconds: number): number {
  'worklet';
  const lag = target - shown;
  if (lag <= 0) return shown;
  if (lag > 30) return target - 12;
  return Math.min(target, shown + Math.min(4, Math.max(1, lag / 2.5)) * seconds);
}

export const withDots = (n: number): string => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

export function farewell(steps: number): string {
  if (steps < 1) return 'Schön, dass du losgegangen bist.';
  return steps === 1 ? 'Ihr seid einen Schritt zusammen gegangen.' : `Ihr seid ${withDots(steps)} Schritte zusammen gegangen.`;
}

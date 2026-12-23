import type { StepAccess } from './steps';

// Im Browser gibt es keinen Schrittzähler. Zum Ausprobieren lassen sich Schritte vorgeben:
// globalThis.testPocket = 0 (Schritte in der Tasche), dann dispatchEvent(new CustomEvent('steps', { detail: 1 }))
const test = globalThis as { testPocket?: number };

export const askForSteps = async (): Promise<StepAccess> => (test.testPocket === undefined ? 'none' : 'on');
export function watchSteps(onSteps: (steps: number) => void): () => void {
  const listen = (e: Event) => onSteps((e as CustomEvent<number>).detail);
  addEventListener('steps', listen);
  return () => removeEventListener('steps', listen);
}
export const stepsBetween = async (_from: number, _to: number): Promise<number> => test.testPocket ?? 0;

import type { StepAccess } from './steps';

// Im Browser gibt es keinen Schrittzähler. Zum Ausprobieren lassen sich Schritte vorgeben:
// globalThis.testSteps = 0, dann dispatchEvent(new CustomEvent('steps', { detail: 12 }))
const test = globalThis as { testSteps?: number };

export const askForSteps = async (): Promise<StepAccess> => (test.testSteps === undefined ? 'none' : 'on');
export function watchSteps(onSteps: (steps: number) => void): () => void {
  const listen = (e: Event) => { test.testSteps = (e as CustomEvent<number>).detail; onSteps(test.testSteps); };
  addEventListener('steps', listen);
  return () => removeEventListener('steps', listen);
}
export const stepsSince = async (_start: number): Promise<number> => test.testSteps ?? 0;

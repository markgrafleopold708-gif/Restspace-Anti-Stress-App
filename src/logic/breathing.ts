export const LEAD = 5;
export const IN = 4;
export const OUT = 6;
export const BREATHS = 18;
const CYCLE = IN + OUT;
export const TOTAL = LEAD + BREATHS * CYCLE;

export type Phase = 'lead' | 'in' | 'out' | 'done';
export type Breath = { phase: Phase; progress: number; breath: number; lungs: number };

/** Stand der Übung nach so vielen Sekunden. lungs: 0 = leer, 1 = voll. */
export function breathAt(seconds: number): Breath {
  'worklet';
  if (seconds < LEAD) return { phase: 'lead', progress: seconds / LEAD, breath: 0, lungs: 0 };
  if (seconds >= TOTAL) return { phase: 'done', progress: 1, breath: BREATHS, lungs: 0 };
  const t = seconds - LEAD;
  const breath = Math.floor(t / CYCLE);
  const r = t - breath * CYCLE;
  const inhale = r < IN;
  const progress = inhale ? r / IN : (r - IN) / OUT;
  const wave = (1 - Math.cos(Math.PI * progress)) / 2;
  return { phase: inhale ? 'in' : 'out', progress, breath, lungs: inhale ? wave : 1 - wave };
}

// Sekunden im Atemzug, zu denen das iPhone kurz tippt. Wird auf dem Gerät abgestimmt.
const PULSES = [0, 0.6, 1.1, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4, 5.2, 6.5, 8];

/** Wie viele Impulse bis hierhin fällig waren. Steigt die Zahl, kommt einer. */
export function pulsesUntil(seconds: number): number {
  'worklet';
  if (seconds < LEAD) return 0;
  if (seconds >= TOTAL) return BREATHS * PULSES.length;
  const t = seconds - LEAD;
  const breath = Math.floor(t / CYCLE);
  const r = t - breath * CYCLE;
  return breath * PULSES.length + PULSES.filter((p) => p <= r).length;
}

import type { Entry } from './personal';

const DAYS = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const two = (n: number) => String(n).padStart(2, '0');

/** „Mi., 23. Dezember, 21:40“ */
export function dateLine(time: number): string {
  const d = new Date(time);
  return `${DAYS[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}, ${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** Einträge nach Monat. Das Jahr steht nur dabei, wenn es nicht das laufende ist. */
export function byMonth(entries: Entry[], now: number = Date.now()): { title: string; data: Entry[] }[] {
  const months: { title: string; data: Entry[] }[] = [];
  for (const e of entries) {
    const d = new Date(e.date);
    const year = d.getFullYear();
    const title = MONTHS[d.getMonth()] + (year === new Date(now).getFullYear() ? '' : ` ${year}`);
    const last = months[months.length - 1];
    if (last?.title === title) last.data.push(e);
    else months.push({ title, data: [e] });
  }
  return months;
}

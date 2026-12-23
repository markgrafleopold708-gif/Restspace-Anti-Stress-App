/** Wörter mischen: ruhige Dinge, die nichts miteinander zu tun haben. `group` hält Verwandtes auseinander. */
export type Thing = { id: string; name: string; group: 'haus' | 'wasser' | 'garten' | 'himmel' | 'kram' };

export const THINGS = [
  { id: 'teekanne', name: 'Teekanne', group: 'haus' },
  { id: 'kissen', name: 'Kissen', group: 'haus' },
  { id: 'tasse', name: 'Tasse', group: 'haus' },
  { id: 'stuhl', name: 'Stuhl', group: 'haus' },
  { id: 'loeffel', name: 'Löffel', group: 'haus' },
  { id: 'leuchtturm', name: 'Leuchtturm', group: 'wasser' },
  { id: 'segelboot', name: 'Segelboot', group: 'wasser' },
  { id: 'muschel', name: 'Muschel', group: 'wasser' },
  { id: 'fisch', name: 'Fisch', group: 'wasser' },
  { id: 'ente', name: 'Ente', group: 'wasser' },
  { id: 'schnecke', name: 'Schnecke', group: 'garten' },
  { id: 'pilz', name: 'Pilz', group: 'garten' },
  { id: 'giesskanne', name: 'Gießkanne', group: 'garten' },
  { id: 'kaktus', name: 'Kaktus', group: 'garten' },
  { id: 'igel', name: 'Igel', group: 'garten' },
  { id: 'baum', name: 'Baum', group: 'garten' },
  { id: 'blatt', name: 'Blatt', group: 'garten' },
  { id: 'regenschirm', name: 'Regenschirm', group: 'himmel' },
  { id: 'wolke', name: 'Wolke', group: 'himmel' },
  { id: 'drachen', name: 'Drachen', group: 'himmel' },
  { id: 'mond', name: 'Mond', group: 'himmel' },
  { id: 'schneemann', name: 'Schneemann', group: 'himmel' },
  { id: 'socke', name: 'Socke', group: 'kram' },
  { id: 'birne', name: 'Birne', group: 'kram' },
  { id: 'schluessel', name: 'Schlüssel', group: 'kram' },
  { id: 'brezel', name: 'Brezel', group: 'kram' },
  { id: 'laterne', name: 'Laterne', group: 'kram' },
  { id: 'glocke', name: 'Glocke', group: 'kram' },
  { id: 'zelt', name: 'Zelt', group: 'kram' },
  { id: 'hut', name: 'Hut', group: 'kram' },
] as const satisfies readonly Thing[];
export type ThingId = (typeof THINGS)[number]['id'];

export const INTRO = 7000;
export const SLOT = 9000; // so lange gehört der Bildschirm einem Wort
export const FADE = 1800;

const fits = (a: Thing, b: Thing) => a.group !== b.group && a.name[0] !== b.name[0];

/** Jedes Ding einmal, Nachbarn sind nie verwandt und fangen nie gleich an. */
export function mix(random: () => number = Math.random): (typeof THINGS)[number][] {
  let best: (typeof THINGS)[number][] = [];
  for (let attempt = 0; attempt < 200 && best.length < THINGS.length; attempt++) {
    const rest = [...THINGS];
    const row: typeof best = [];
    while (rest.length > 0) {
      const last = row[row.length - 1];
      const open = last ? rest.filter((t) => fits(last, t)) : rest;
      if (open.length === 0) break;
      const next = open[Math.floor(random() * open.length)];
      row.push(next);
      rest.splice(rest.indexOf(next), 1);
    }
    if (row.length > best.length) best = row;
  }
  return best;
}

/** Von Wort zu Wort wird der Bildschirm etwas dunkler, bleibt aber lesbar. */
export const dimAt = (index: number, all: number): number => 1 - 0.3 * Math.max(0, Math.min(1, index / Math.max(1, all - 1)));

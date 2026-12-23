import { EMPTY, type Garden } from './garden';
import { createStore } from './store';

export type Minutes = 1 | 3 | 5;
export type Settings = { minutes: Minutes; vibration: boolean; lock: boolean };
export type Entry = { id: string; date: number; title: string; text: string };

const DEFAULTS: Settings = { minutes: 3, vibration: true, lock: false };
export const settings = createStore<Settings>('settings', DEFAULTS, (saved) => ({ ...DEFAULTS, ...(saved as Partial<Settings>) }));
export const change = (part: Partial<Settings>) => settings.set({ ...settings.get(), ...part });

export const words = createStore<string[]>('words', ['Das geht vorbei.', 'Ich muss das nicht sofort lösen.', 'Ein Schritt nach dem anderen.']);

/** Neueste zuerst. */
export const journal = createStore<Entry[]>('journal', []);
export const removeEntry = (id: string) => journal.set(journal.get().filter((e) => e.id !== id));
export const saveEntry = (entry: Entry) =>
  journal.set([...journal.get().filter((e) => e.id !== entry.id), entry].sort((a, b) => b.date - a.date));

/** Wer einmal gewischt hat, braucht den kleinen Hinweis nicht mehr. */
export const swiped = createStore('swiped', false);

/** Der tägliche Garten. */
export const garden = createStore<Garden>('garden', EMPTY, (saved) => ({ ...EMPTY, ...(saved as Partial<Garden>) }));

export function deleteEverything() {
  journal.reset();
  words.reset();
  settings.reset();
  swiped.reset();
  garden.reset();
}

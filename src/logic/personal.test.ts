import { byMonth, dateLine } from './dates';

const mockDisk = new Map<string, string>();
jest.mock('./storage', () => ({
  storage: { get: (k: string) => mockDisk.get(k) ?? null, set: (k: string, v: string) => void mockDisk.set(k, v), remove: (k: string) => void mockDisk.delete(k) },
}));
// Lädt alles neu, wie nach einem Neustart der App.
const start = (): typeof import('./personal') => { jest.resetModules(); return require('./personal'); };
const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const entry = (id: string, date: number, text = 'x') => ({ id, date, title: '', text });

beforeEach(() => mockDisk.clear());

test('Einträge überstehen einen Neustart, neueste zuerst', () => {
  let app = start();
  app.saveEntry(entry('b', 2));
  app.saveEntry(entry('c', 3));
  app.saveEntry(entry('a', 1));
  app.saveEntry(entry('b', 2, 'geändert'));
  app = start();
  expect(app.journal.get().map((e) => e.id + e.text)).toEqual(['cx', 'bgeändert', 'ax']);
  app.removeEntry('c');
  expect(start().journal.get().map((e) => e.id)).toEqual(['b', 'a']);
});

test('Einstellungen: neue Felder bekommen ihren Standard', () => {
  mockDisk.set('settings', '{"minutes":5}');
  const app = start();
  expect(app.settings.get()).toEqual({ minutes: 5, vibration: true, lock: false });
  app.change({ vibration: false });
  expect(start().settings.get()).toEqual({ minutes: 5, vibration: false, lock: false });
});

test('Alle gelöschten Sätze bleiben gelöscht, Alle Daten löschen räumt ganz auf', () => {
  let app = start();
  app.words.set([]);
  app = start();
  expect(app.words.get()).toEqual([]);
  app.saveEntry(entry('a', 1));
  app.change({ minutes: 1 });
  app.swiped.set(true);
  app.deleteEverything();
  expect(mockDisk.size).toBe(0);
  expect(app.journal.get()).toEqual([]);
  expect(app.words.get()).toHaveLength(3);
  expect(app.settings.get().minutes).toBe(3);
});

test('Datum und Monate', () => {
  expect(dateLine(at(2026, 12, 23, 21, 5))).toBe('Mi., 23. Dezember, 21:05');
  const list = [entry('a', at(2027, 1, 2)), entry('b', at(2026, 12, 23)), entry('c', at(2026, 12, 1)), entry('d', at(2025, 12, 1))];
  expect(byMonth(list, at(2027, 1, 5)).map((m) => [m.title, m.data.length])).toEqual([['Januar', 1], ['Dezember 2026', 2], ['Dezember 2025', 1]]);
});

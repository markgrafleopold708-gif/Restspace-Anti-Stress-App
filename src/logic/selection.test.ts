import { EXERCISES, FEELINGS, type Movement } from '@/data/exercises';
import { buildDeck, remember, skip } from './selection';

const levels: Movement[] = [0, 1, 2];
const combos = FEELINGS.flatMap((f) => levels.map((m) => [f.id, m] as const));

test.each(combos)('%s auf Stufe %i: nur Karten mit genau dieser Bewegung', (feeling, movement) => {
  const deck = buildDeck(feeling, movement);
  expect(deck.length).toBeGreaterThanOrEqual(2);
  deck.forEach((e) => {
    expect(e.feelings).toContain(feeling);
    expect(e.movement).toBe(movement);
  });
  expect(new Set(deck.map((e) => e.id)).size).toBe(deck.length);
});

test('auch wenn alle passenden Karten schon dran waren, rutscht keine andere Stufe nach', () => {
  const seen = EXERCISES.filter((e) => e.movement === 2).map((e) => e.id);
  expect(buildDeck('wuetend', 2, seen).map((e) => e.id).sort()).toEqual(['baumeln', 'runde', 'strecken']);
});

test('innerhalb einer Stufe wird gemischt', () => {
  const first = new Set(Array.from({ length: 200 }, () => buildDeck('nervoes', 1)[0].id));
  expect(first.size).toBe(EXERCISES.filter((e) => e.feelings.includes('nervoes') && e.movement === 1).length);
});

test('weggewischte Karte geht nach hinten, nichts geht verloren', () => {
  const deck = buildDeck('wuetend', 2);
  let d = deck;
  d = skip(d);
  expect(d[0]).toBe(deck[1]);
  expect(d[d.length - 1]).toBe(deck[0]);
  for (let i = 1; i < deck.length; i++) d = skip(d);
  expect(d).toEqual(deck);
});

test('Übungsliste ist sauber', () => {
  expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
  for (const e of EXERCISES) {
    expect(e.name.split(' ').length).toBeLessThanOrEqual(3);
    expect(e.text.length).toBeLessThanOrEqual(150);
    expect(e.feelings.length).toBeGreaterThan(0);
  }
});

test.each(combos)('%s auf Stufe %i: keine Karte doppelt, bis alle dran waren', (feeling, movement) => {
  const all = buildDeck(feeling, movement).filter((e) => e.feelings[0] === feeling).length;
  let seen: string[] = [];
  const shown = Array.from({ length: all * 2 }, () => {
    const id = buildDeck(feeling, movement, seen)[0].id;
    seen = remember(seen, id);
    return id;
  });
  expect(new Set(shown.slice(0, all)).size).toBe(all);
  expect(shown.slice(all)).toEqual(shown.slice(0, all));
});

test('Verschiedene Gefühle zeigen verschiedene Karten, nur Atmen darf zusätzlich ganz hinten liegen', () => {
  expect(EXERCISES.filter((e) => e.feelings.length > 1).map((e) => e.id)).toEqual(['ausatmen']);
  for (const [feeling, movement] of combos) {
    const deck = buildDeck(feeling, movement);
    const own = deck.filter((e) => e.feelings[0] === feeling);
    expect(own.length).toBeGreaterThanOrEqual(2);
    expect(deck.slice(0, own.length)).toEqual(own);
  }
});

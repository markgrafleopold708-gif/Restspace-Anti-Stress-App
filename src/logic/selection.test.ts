import { EXERCISES, FEELINGS, type Movement } from '@/data/exercises';
import { buildDeck, skip } from './selection';

const levels: Movement[] = [0, 1, 2];
const combos = FEELINGS.flatMap((f) => levels.map((m) => [f.id, m] as const));

test.each(combos)('%s auf Stufe %i: passend, nie zu viel Bewegung, ruhigere zuletzt', (feeling, movement) => {
  const deck = buildDeck(feeling, movement);
  expect(deck.length).toBeGreaterThanOrEqual(3);
  expect(deck[0].movement).toBe(movement);
  deck.forEach((e, i) => {
    expect(e.feelings).toContain(feeling);
    expect(e.movement).toBeLessThanOrEqual(movement);
    if (i) expect(e.movement).toBeLessThanOrEqual(deck[i - 1].movement);
  });
  expect(new Set(deck.map((e) => e.id)).size).toBe(deck.length);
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

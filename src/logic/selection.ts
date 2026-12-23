import { EXERCISES, type Exercise, type FeelingId, type Movement } from '@/data/exercises';

/**
 * Karten zum Gefühl, nur genau die gewählte Stufe: Wer sich auspowern will, soll nicht rückwärts zählen.
 * Jede Karte gehört zu einem Gefühl, dem ersten in ihrer Liste. Bei anderen liegt sie ganz hinten.
 * Karten, die gerade erst oben lagen, kommen nach den neuen, die älteste davon zuerst.
 */
export function buildDeck(feeling: FeelingId, movement: Movement, seen: readonly string[] = [], random: () => number = Math.random): Exercise[] {
  const deck = EXERCISES.filter((e) => e.feelings.includes(feeling) && e.movement === movement);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const age = (e: Exercise) => seen.indexOf(e.id); // -1 = noch nicht gesehen
  const guest = (e: Exercise) => Number(e.feelings[0] !== feeling);
  return deck.sort((a, b) => guest(a) - guest(b) || age(a) - age(b));
}

/** „Gerade nicht“: oberste Karte nach hinten. */
export const skip = (deck: Exercise[]): Exercise[] => [...deck.slice(1), ...deck.slice(0, 1)];

/** Merkt sich eine gezeigte Karte, die neueste steht hinten. */
export const remember = (seen: readonly string[], id: string): string[] => [...seen.filter((s) => s !== id), id];

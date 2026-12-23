import { EXERCISES, type Exercise, type FeelingId, type Movement } from '@/data/exercises';

/** Karten zum Gefühl: erst die gewählte Stufe, danach nur ruhigere. */
export function buildDeck(feeling: FeelingId, movement: Movement, random: () => number = Math.random): Exercise[] {
  const deck: Exercise[] = [];
  for (let level = movement; level >= 0; level--) {
    const group = EXERCISES.filter((e) => e.feelings.includes(feeling) && e.movement === level);
    for (let i = group.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [group[i], group[j]] = [group[j], group[i]];
    }
    deck.push(...group);
  }
  return deck;
}

/** „Gerade nicht“: oberste Karte nach hinten. */
export const skip = (deck: Exercise[]): Exercise[] => [...deck.slice(1), ...deck.slice(0, 1)];

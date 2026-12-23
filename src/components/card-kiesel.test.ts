import { EXERCISES } from '@/data/exercises';
import { CARD_KIESEL } from './card-kiesel';

test('jede Karte hat ihr eigenes Bild und kein Bild ist übrig', () => {
  expect(Object.keys(CARD_KIESEL).sort()).toEqual(EXERCISES.map((e) => e.id).sort());
});

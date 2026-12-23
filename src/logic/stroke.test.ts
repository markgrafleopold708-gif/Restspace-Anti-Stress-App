import { moodOf, onStone, START, stroke, TOO_FAST, type Mood, type Stroke } from './stroke';

const run = (s: Stroke, speed: number, seconds: number, touching = true) => {
  for (let t = 0; t < seconds; t += 1 / 60) s = stroke(s, speed / 60, 1 / 60, touching);
  return s;
};

test('langsames Streicheln macht Kiesel in etwa einer Viertelminute wohlig', () => {
  expect(run(START, 120, 3).calm).toBeLessThan(0.28);
  expect(run(START, 120, 16).calm).toBe(1);
});

test('zu schnell oder nur Finger auflegen ändert nichts, nimmt aber auch nichts weg', () => {
  const s = run(START, 120, 8);
  expect(run(START, TOO_FAST * 2, 10).calm).toBeLessThan(0.05);
  expect(run(START, 0, 10).calm).toBe(0);
  expect(run(s, TOO_FAST * 2, 10).calm).toBeGreaterThanOrEqual(s.calm);
});

test('nach dem Streicheln bleibt er noch wohlig und schaut dann langsam wieder hoch', () => {
  const s = run(START, 120, 16);
  expect(run(s, 0, 5, false).calm).toBe(1);
  const later = run(s, 0, 20, false).calm;
  expect(later).toBeLessThan(0.75);
  expect(later).toBeGreaterThan(0.3);
  expect(run(s, 0, 60, false).calm).toBe(0);
});

test('nur sanfter Weg zählt für die Vibration, eine Zeitlücke ist harmlos', () => {
  expect(run(START, 100, 2).way).toBeGreaterThan(150);
  expect(run(START, 100, 2, false).way).toBe(0);
  expect(stroke(START, 50, 0, true)).toBe(START);
});

test('das Gesicht flackert an der Grenze nicht', () => {
  let mood: Mood = 'wach';
  const seen: Mood[] = [];
  for (const calm of [0.1, 0.27, 0.29, 0.26, 0.3, 0.76, 0.7, 0.76, 0.5, 0.2, 0.05]) seen.push((mood = moodOf(calm, mood)));
  expect(seen).toEqual(['wach', 'wach', 'halb', 'halb', 'halb', 'wohl', 'wohl', 'wohl', 'halb', 'halb', 'wach']);
});

test('gestreichelt wird nur der Stein', () => {
  expect(onStone(140, 140, 280)).toBe(true);
  expect(onStone(20, 140, 280)).toBe(true);
  expect(onStone(4, 10, 280)).toBe(false);
  expect(onStone(140, 279, 280)).toBe(false);
});

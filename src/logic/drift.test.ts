import { dimAt, FADE, mix, SLOT, THINGS } from './drift';

test('jede Runde zeigt jedes Ding einmal, Nachbarn haben nichts miteinander zu tun', () => {
  for (let n = 0; n < 300; n++) {
    const row = mix();
    expect(new Set(row.map((t) => t.id)).size).toBe(THINGS.length);
    row.forEach((t, i) => {
      if (!i) return;
      expect(t.group).not.toBe(row[i - 1].group);
      expect(t.name[0]).not.toBe(row[i - 1].name[0]);
    });
  }
});

test('die Reihenfolge ist jedes Mal anders', () => {
  expect(new Set(Array.from({ length: 20 }, () => mix().map((t) => t.id).join())).size).toBe(20);
});

test('es wird langsam dunkler, nie heller und nie unlesbar', () => {
  const dim = THINGS.map((_, i) => dimAt(i, THINGS.length));
  expect(dim[0]).toBe(1);
  dim.forEach((d, i) => { if (i) expect(d).toBeLessThan(dim[i - 1]); });
  expect(dim[dim.length - 1]).toBeGreaterThanOrEqual(0.7);
});

test('jedes Wort steht eine Weile still', () => {
  expect(SLOT - 2 * FADE).toBeGreaterThanOrEqual(5000);
});

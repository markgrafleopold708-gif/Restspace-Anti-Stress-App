import { crumple, wrap, writeOn } from './paper';

test('Text wird umgebrochen, nichts geht verloren', () => {
  const text = 'Der Zug kommt schon wieder zu spät und keiner sagt etwas';
  const lines = wrap(text, 200);
  expect(lines.length).toBeGreaterThan(1);
  expect(lines.join(' ')).toBe(text);
  expect(wrap('Donaudampfschifffahrtsgesellschaft', 80).join('')).toBe('Donaudampfschifffahrtsgesellschaft');
  expect(wrap('eins\nzwei', 200)).toEqual(['eins', 'zwei']);
});

test('Schrift bleibt auf dem Zettel, auch mit Emoji und viel Text', () => {
  const dots = writeOn('Grrr 😡 ÄÖÜß „so was“! '.repeat(9), 342, 188);
  expect(dots.length).toBeGreaterThan(500);
  for (const [x, y] of dots) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThan(342);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThan(188);
  }
});

test('glatt ist es ein sauberes Blatt, als Kugel ist die Schrift weg', () => {
  const ink = writeOn('Mist', 342, 188);
  expect(crumple(0, 342, 188, 40, ink).map((s) => s.color)).toEqual(['#ece8df', '#34241e']);
  const ball = crumple(1, 342, 188, 40, ink);
  expect(ball.map((s) => s.color)).not.toContain('#34241e');
  expect(ball.length).toBeGreaterThan(2);
});

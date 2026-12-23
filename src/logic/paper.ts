import FONT from '@/data/jersey-pixels.json';

/** Ein Block der Szene in Punkten. */
export const BLOCK = 4;
/** Schriftgröße auf dem Zettel. Ein Schriftpixel ist dann genau 1,5 Punkte groß. */
export const PAPER_FONT = 28;
export const PAPER_LINE = 30;
export const PAPER_PADDING = { x: 18, y: 16 };
export const PAPER_LETTERS = 100;
const DOT = 1.5;

export type Shape = { color: string; d: string };
type Dot = [x: number, y: number];

const TONES = ['#ece8df', '#d8d1c5', '#bfb5a7', '#a09486'];
export const PAPER = TONES[0];
export const INK = '#34241e';
/** Knickflächen: Jeder Punkt gehört zur nächsten Ecke und bekommt deren Helligkeit. */
const CORNERS = Array.from({ length: 22 }, (_, i) => {
  const dice = (n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); };
  return { u: dice(1) * 2 - 1, v: dice(2) * 2 - 1, tone: Math.floor(dice(3) * 4) };
});

function nearest(u: number, v: number) {
  let first = 99;
  let second = 99;
  let tone = 0;
  for (const c of CORNERS) {
    const d = (u - c.u) ** 2 + (v - c.v) ** 2;
    if (d < first) { second = first; first = d; tone = c.tone; } else if (d < second) second = d;
  }
  return { tone, fold: Math.sqrt(second) - Math.sqrt(first) < 0.05 };
}

const glyphs: Record<string, number[]> = FONT;
const glyph = (letter: string) => glyphs[letter] ?? glyphs['*']; // Emojis und Ähnliches werden zu Sternchen
const lengthOf = (text: string) => [...text].reduce((sum, letter) => sum + glyph(letter)[0], 0);

/** Bricht Text um wie das Eingabefeld. width in Schriftpixeln */
export function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  for (const part of text.trim().split('\n')) {
    let line = '';
    for (let word of part.split(/\s+/)) {
      if (line && lengthOf(`${line} ${word}`) > width) { lines.push(line); line = ''; }
      while (lengthOf(word) > width) {
        const letters = [...word];
        let n = letters.length;
        while (n > 1 && lengthOf(letters.slice(0, n).join('')) > width) n--;
        if (n === letters.length) break;
        lines.push(letters.slice(0, n).join(''));
        word = letters.slice(n).join('');
      }
      line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  }
  return lines;
}

/** Alle Schriftpixel eines Zettels in Punkten ab der linken oberen Ecke. Was nicht auf den Zettel passt, fällt weg. */
export function writeOn(text: string, width: number, height: number): Dot[] {
  const dots: Dot[] = [];
  wrap(text, Math.floor((width - 2 * PAPER_PADDING.x) / DOT)).forEach((line, row) => {
    const top = PAPER_PADDING.y + row * PAPER_LINE;
    if (top + PAPER_LINE > height) return;
    let left = PAPER_PADDING.x;
    for (const letter of line) {
      const [advance, first, ...rows] = glyph(letter);
      rows.forEach((bits, y) => { for (let x = 0; bits >> x; x++) if ((bits >> x) & 1) dots.push([left + x * DOT, top + (first + y) * DOT]); });
      left += advance * DOT;
    }
  });
  return dots;
}

/**
 * Zettel beim Zerknüllen. t: 0 = glatt, 1 = Kugel. Maße in Punkten, die Mitte liegt bei 0/0.
 * Das Papier besteht aus ganzen Blöcken, die Schrift wandert mit ihrer Knickfläche.
 */
export function crumple(t: number, width: number, height: number, ball: number, ink: readonly Dot[] = []): Shape[] {
  const a = (width / 2) * (1 - t) + ball * t;
  const b = (height / 2) * (1 - t) + ball * t;
  const turn = Math.sin(t * 9) * 0.25 * t * (1 - t);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const power = 2 + 90 * (1 - t) ** 6;
  const d = ['', '', '', ''];
  const reach = Math.ceil(Math.max(a, b) / BLOCK) + 3;
  for (let row = -reach; row < reach; row++) {
    let from = 0;
    let last = -1;
    for (let col = -reach; col <= reach; col++) {
      const x = (col + 0.5) * BLOCK;
      const y = (row + 0.5) * BLOCK;
      const u = (x * cos + y * sin) / a;
      const v = (y * cos - x * sin) / b;
      let shade = -1;
      if (Math.abs(u) < 1.3 && Math.abs(v) < 1.3) {
        const { tone, fold } = nearest(u, v);
        const edge = t === 0 ? Math.max(Math.abs(u), Math.abs(v)) : (Math.abs(u) ** power + Math.abs(v) ** power) ** (1 / power);
        if (edge < 1 + (t * 0.17 * (tone - 1.5)) / 1.5) {
          shade = Math.min(3, Math.round(tone * Math.min(1, t * 1.7) + (t > 0.08 && fold ? 1 : 0)));
          if (t > 0.6 && u + v > 0.75) shade = Math.min(3, shade + 1);
        }
      }
      if (shade !== last) {
        if (last >= 0) d[last] += `M${from * BLOCK} ${row * BLOCK}H${col * BLOCK}v${BLOCK}H${from * BLOCK}z`;
        from = col;
        last = shade;
      }
    }
  }
  const shapes = d.map((path, i) => ({ color: TONES[i], d: path })).filter((s) => s.d);
  if (t < 0.92 && ink.length > 0) {
    const size = Math.max(1, DOT * (1 - t * 0.4));
    let path = '';
    for (const [px, py] of ink) {
      const u = (px - width / 2) / (width / 2);
      const v = (py - height / 2) / (height / 2);
      const { tone } = nearest(u, v);
      const x = u * a * 0.96 ** (t * 4) + Math.sin(tone * 9 + v * 5) * t * 14;
      const y = v * b * 0.96 ** (t * 4) + Math.cos(tone * 7 + u * 5) * t * 14;
      path += `M${round(x * cos - y * sin)} ${round(x * sin + y * cos)}h${round(size)}v${round(size)}h-${round(size)}z`;
    }
    shapes.push({ color: INK, d: path });
  }
  return shapes;
}
const round = (n: number) => Math.round(n * 100) / 100;

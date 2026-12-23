/** Blasen drücken: Folie mit versetzten Reihen, wie echte Luftpolsterfolie. x und y sind die linke obere Ecke in Punkten. */
export type Bubble = { x: number; y: number };
export type Sheet = { size: number; bubbles: Bubble[] };

const PER_ROW = 5;

export function sheet(width: number, height: number): Sheet {
  const size = Math.floor(Math.min(width, 480) / PER_ROW / 14) * 14; // eine Blase hat 14 Blöcke, jeder bekommt ganze Punkte
  const step = Math.round(size * 0.9); // die Reihen greifen ineinander
  const rows = Math.max(1, Math.floor((height - size) / step) + 1);
  const left = Math.round((width - PER_ROW * size) / 2);
  const top = Math.round((height - (rows - 1) * step - size) / 2);
  const bubbles: Bubble[] = [];
  for (let r = 0; r < rows; r++) {
    const short = r % 2;
    for (let i = 0; i < PER_ROW - short; i++) bubbles.push({ x: left + i * size + (short * size) / 2, y: top + r * step });
  }
  return { size, bubbles };
}

/** Welche Blase liegt unter dem Finger? Die nächste zählt, auch wenn man knapp daneben tippt. -1 = keine. */
export function bubbleAt({ size, bubbles }: Sheet, x: number, y: number): number {
  let best = -1;
  let near = size * 0.6;
  bubbles.forEach((b, i) => {
    const d = Math.hypot(x - b.x - size / 2, y - b.y - size / 2);
    if (d < near) { near = d; best = i; }
  });
  return best;
}

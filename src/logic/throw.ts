/** ready: wartet auf den Wurf, fly: fliegt, in: fällt in den Korb, back: rollt zurück, gone: weg */
export type Ball = { state: 'ready' | 'fly' | 'in' | 'back' | 'gone'; x: number; y: number; vx: number; vy: number; scale: number; turn: number };
/** Maße in Punkten. bin: Mitte der Korböffnung */
export type Room = { width: number; floor: number; home: { x: number; y: number }; bin: { x: number; y: number } };

export const FRAME = 1000 / 60;
const GRAVITY = 0.44;
const HALF_OPENING = 44;
const HELP = 68; // so weit daneben darf man zielen, ohne danebenzuwerfen
const TOP = 92; // so weit über dem Korb dreht die Kugel um

export const atHome = (room: Room): Ball => {
  'worklet';
  return { state: 'ready', ...room.home, vx: 0, vy: 0, scale: 1, turn: 0 };
};

/** Wirft in die gewischte Richtung. Die Höhe stimmt immer, nur zur Seite kann man danebenwerfen. */
export function toss(dx: number, dy: number, room: Room): Ball {
  'worklet';
  const { home, bin } = room;
  const peak = bin.y - TOP;
  const vy = -Math.sqrt(2 * GRAVITY * (home.y - peak));
  const frames = -vy / GRAVITY + Math.sqrt((2 * TOP) / GRAVITY);
  const land = home.x + (dx / Math.max(0.001, -dy)) * (home.y - bin.y);
  const target = Math.abs(land - bin.x) < HELP ? bin.x : land;
  return { ...atHome(room), state: 'fly', vx: (target - home.x) / frames, vy };
}

/** Ein Bild weiter, 60 je Sekunde. */
export function step(ball: Ball, room: Room): Ball {
  'worklet';
  const { home, bin } = room;
  if (ball.state === 'back') {
    const x = ball.x + (home.x - ball.x) * 0.16;
    const y = ball.y + (home.y - ball.y) * 0.16;
    if (Math.abs(x - home.x) + Math.abs(y - home.y) < 2) return atHome(room);
    return { ...ball, x, y, scale: ball.scale + (1 - ball.scale) * 0.16, turn: ball.turn + 7 };
  }
  if (ball.state !== 'fly' && ball.state !== 'in') return ball;
  const next = { ...ball, vy: ball.vy + GRAVITY };
  next.x += next.vx;
  next.y += next.vy;
  next.turn += next.vx < 0 ? -5 : 5;
  next.scale += (0.65 - next.scale) * 0.04;
  if (next.x < 24 || next.x > room.width - 24) {
    next.x = Math.max(24, Math.min(room.width - 24, next.x));
    next.vx *= -0.5;
  }
  if (ball.state === 'in') return next.y > bin.y + 40 ? { ...next, state: 'gone' } : next;
  if (next.vy > 0 && ball.y <= bin.y && next.y > bin.y && Math.abs(next.x - bin.x) < HALF_OPENING) return { ...next, state: 'in', vx: 0 };
  if (next.vy > 0 && next.y > room.floor) {
    if (next.vy < 4) return { ...next, state: 'back' };
    return { ...next, y: room.floor, vx: next.vx * 0.6, vy: next.vy * -0.4 };
  }
  return next;
}

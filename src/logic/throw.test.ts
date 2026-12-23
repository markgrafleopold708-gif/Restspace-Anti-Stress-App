import { atHome, step, toss, type Ball, type Room } from './throw';

const rooms: Room[] = [[390, 844], [375, 667], [430, 932]].map(([w, h]) => ({ width: w, floor: h * 0.74 + 16, home: { x: w / 2, y: h - 110 }, bin: { x: w * 0.36, y: h * 0.74 - 104 } }));

function land(ball: Ball, room: Room): Ball['state'] {
  let b = ball;
  for (let i = 0; i < 600; i++) {
    b = step(b, room);
    expect(b.x).toBeGreaterThanOrEqual(24);
    expect(b.x).toBeLessThanOrEqual(room.width - 24);
    if (b.state === 'gone' || b.state === 'back') return b.state;
  }
  throw new Error('kommt nie an');
}

test.each(rooms)('Würfe bei Breite $width', (room) => {
  const { home, bin } = room;
  expect(land(toss(bin.x - home.x, bin.y - home.y, room), room)).toBe('gone'); // genau gezielt
  expect(land(toss(0, -100, room), room)).toBe('gone'); // gerade hoch
  expect(land(toss(-100, -90, room), room)).toBe('back'); // weit links
  expect(land(toss(90, -100, room), room)).toBe('back'); // weit rechts
  expect(land(toss(500, -1, room), room)).toBe('back'); // fast waagerecht
});

test('danebengeworfen kommt die Kugel an ihren Platz zurück', () => {
  const [room] = rooms;
  let b: Ball = { ...atHome(room), state: 'back', x: 30, y: 200, scale: 0.65 };
  for (let i = 0; i < 120; i++) b = step(b, room);
  expect(b).toEqual(atHome(room));
});

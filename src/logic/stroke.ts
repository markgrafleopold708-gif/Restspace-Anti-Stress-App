/** Kiesel streicheln: Aus dem Weg des Fingers wird, wie wohl sich Kiesel fühlt. Rechnet ohne React, damit es testbar bleibt. */
export type Stroke = {
  /** 0 = hellwach, 1 = ganz wohlig */
  calm: number;
  /** gestreichelter Weg in Punkten, gibt den Takt der Vibration vor */
  way: number;
  /** geglättetes Tempo in Punkten je Sekunde */
  speed: number;
  /** Sekunden seit der letzten Berührung */
  alone: number;
};
export type Mood = 'wach' | 'halb' | 'wohl';

export const START: Stroke = { calm: 0, way: 0, speed: 0, alone: 0 };
export const PULSE = 34; // alle so viele Punkte Weg brummt es einmal sanft
export const TOO_FAST = 560;
const TOO_SLOW = 12; // ein ruhender Finger zählt nicht als Streicheln
const UNTIL_CALM = 14; // Sekunden Streicheln, bis Kiesel ganz wohlig ist
const LINGER = 6; // so lange bleibt das Gefühl, wenn der Finger weg ist
const UNTIL_AWAKE = 30;

/** Ein Zeitschritt: `moved` Punkte in `seconds` Sekunden, `touching` = der Finger liegt auf Kiesel. */
export function stroke(s: Stroke, moved: number, seconds: number, touching: boolean): Stroke {
  'worklet';
  if (seconds <= 0) return s;
  const mix = Math.min(1, seconds / 0.25);
  const speed = touching ? s.speed + (moved / seconds - s.speed) * mix : 0;
  const alone = touching ? 0 : s.alone + seconds;
  const soft = touching && speed > TOO_SLOW && speed < TOO_FAST;
  const calm = soft ? s.calm + seconds / UNTIL_CALM : alone > LINGER ? s.calm - seconds / UNTIL_AWAKE : s.calm;
  return { calm: Math.max(0, Math.min(1, calm)), way: soft ? s.way + moved : s.way, speed, alone };
}

/** Kleine Lücke zwischen Aufwachen und Einkuscheln, sonst flackert das Gesicht an der Grenze. */
export function moodOf(calm: number, was: Mood): Mood {
  'worklet';
  if (calm >= (was === 'wohl' ? 0.55 : 0.75)) return 'wohl';
  return calm >= (was === 'wach' ? 0.28 : 0.12) ? 'halb' : 'wach';
}

/** Liegt der Finger auf dem Stein? Mitte und Größe gehören zum Bild, der Stein ist breiter als hoch. */
export function onStone(x: number, y: number, size: number): boolean {
  'worklet';
  const dx = (x - size / 2) / (size * 0.48);
  const dy = (y - size * 0.5) / (size * 0.44);
  return dx * dx + dy * dy <= 1;
}

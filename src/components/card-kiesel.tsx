import { Image, PixelRatio, type ImageStyle, type StyleProp } from 'react-native';

/** Zu jeder Übung ein eigenes Bild. Gezeichnet mit docs/design/kiesel/karten.py */
export const CARD_KIESEL: Record<string, number> = {
  ausatmen: require('@/assets/kiesel/karten/ausatmen.png'),
  tiere: require('@/assets/kiesel/karten/tiere.png'),
  farbe: require('@/assets/kiesel/karten/farbe.png'),
  blick: require('@/assets/kiesel/karten/blick.png'),
  faeuste: require('@/assets/kiesel/karten/faeuste.png'),
  schmetterling: require('@/assets/kiesel/karten/schmetterling.png'),
  summen: require('@/assets/kiesel/karten/summen.png'),
  schuh: require('@/assets/kiesel/karten/schuh.png'),
  fingertango: require('@/assets/kiesel/karten/fingertango.png'),
  ohren: require('@/assets/kiesel/karten/ohren.png'),
  fingerbruecke: require('@/assets/kiesel/karten/fingerbruecke.png'),
  gehen: require('@/assets/kiesel/karten/gehen.png'),
  schuetteln: require('@/assets/kiesel/karten/schuetteln.png'),
  wand: require('@/assets/kiesel/karten/wand.png'),
  loewe: require('@/assets/kiesel/karten/loewe.png'),
  trommel: require('@/assets/kiesel/karten/trommel.png'),
  apfelernte: require('@/assets/kiesel/karten/apfelernte.png'),
  streicheln: require('@/assets/kiesel/karten/streicheln.png'),
  wut: require('@/assets/kiesel/karten/wut.png'),
  zaehlen: require('@/assets/kiesel/karten/zaehlen.png'),
  zehnjahre: require('@/assets/kiesel/karten/zehnjahre.png'),
  schultern: require('@/assets/kiesel/karten/schultern.png'),
  tisch: require('@/assets/kiesel/karten/tisch.png'),
  anderehand: require('@/assets/kiesel/karten/anderehand.png'),
  muenzturm: require('@/assets/kiesel/karten/muenzturm.png'),
  runde: require('@/assets/kiesel/karten/runde.png'),
  strecken: require('@/assets/kiesel/karten/strecken.png'),
  baumeln: require('@/assets/kiesel/karten/baumeln.png'),
  lichter: require('@/assets/kiesel/karten/lichter.png'),
  lied: require('@/assets/kiesel/karten/lied.png'),
  handinhand: require('@/assets/kiesel/karten/handinhand.png'),
  darfschwer: require('@/assets/kiesel/karten/darfschwer.png'),
  morgenklein: require('@/assets/kiesel/karten/morgenklein.png'),
  gesicht: require('@/assets/kiesel/karten/gesicht.png'),
  warmehaende: require('@/assets/kiesel/karten/warmehaende.png'),
  licht: require('@/assets/kiesel/karten/licht.png'),
  oper: require('@/assets/kiesel/karten/oper.png'),
  federn: require('@/assets/kiesel/karten/federn.png'),
  wach: require('@/assets/kiesel/karten/wach.png'),
  geraeusch: require('@/assets/kiesel/karten/geraeusch.png'),
  augen: require('@/assets/kiesel/karten/augen.png'),
  kopf: require('@/assets/kiesel/karten/kopf.png'),
  grille: require('@/assets/kiesel/karten/grille.png'),
  falschherum: require('@/assets/kiesel/karten/falschherum.png'),
  stirn: require('@/assets/kiesel/karten/stirn.png'),
  aufstehen: require('@/assets/kiesel/karten/aufstehen.png'),
  bett: require('@/assets/kiesel/karten/bett.png'),
  sohlen: require('@/assets/kiesel/karten/sohlen.png'),
};

/** Die Bilder haben 40 x 36 Blöcke. Jeder Block bekommt gleich viele ganze Bildpunkte, damit die Kanten scharf bleiben. */
export function CardKiesel({ id, maxWidth, maxHeight, style }: { id: string; maxWidth: number; maxHeight: number; style?: StyleProp<ImageStyle> }) {
  const block = Math.floor(PixelRatio.get() * Math.min(maxWidth / 40, maxHeight / 36)) / PixelRatio.get();
  return <Image source={CARD_KIESEL[id]} aria-hidden fadeDuration={0} style={[{ width: block * 40, height: block * 36 }, style]} />;
}

import type { FlowerId, Stage } from '@/logic/garden';

/** Ein Block im Hintergrundbild ist 5 Punkte groß, das Bild ist 96 Blöcke breit und sitzt mittig. */
export const B = 5;
export const fromLeft = (width: number, x: number) => width / 2 + (x - 48) * B;
export const BED = { x: 54, y: 32, k: 7 }; // hier wächst die neue Pflanze
export const KIESEL = { x: 27, y: 32, k: 7 };
export const HEAD = 150; // so viel Platz braucht die Überschrift ab der sicheren Kante

export const PLANTS: Record<FlowerId, Record<Stage, number>> = {
  sonne: { 0: require('@/assets/mitmachen/blume-sonne-0.png'), 1: require('@/assets/mitmachen/blume-sonne-1.png'), 2: require('@/assets/mitmachen/blume-sonne-2.png'), 3: require('@/assets/mitmachen/blume-sonne-3.png'), 4: require('@/assets/mitmachen/blume-sonne-4.png') },
  tulpe: { 0: require('@/assets/mitmachen/blume-tulpe-0.png'), 1: require('@/assets/mitmachen/blume-tulpe-1.png'), 2: require('@/assets/mitmachen/blume-tulpe-2.png'), 3: require('@/assets/mitmachen/blume-tulpe-3.png'), 4: require('@/assets/mitmachen/blume-tulpe-4.png') },
  glocke: { 0: require('@/assets/mitmachen/blume-glocke-0.png'), 1: require('@/assets/mitmachen/blume-glocke-1.png'), 2: require('@/assets/mitmachen/blume-glocke-2.png'), 3: require('@/assets/mitmachen/blume-glocke-3.png'), 4: require('@/assets/mitmachen/blume-glocke-4.png') },
  marge: { 0: require('@/assets/mitmachen/blume-marge-0.png'), 1: require('@/assets/mitmachen/blume-marge-1.png'), 2: require('@/assets/mitmachen/blume-marge-2.png'), 3: require('@/assets/mitmachen/blume-marge-3.png'), 4: require('@/assets/mitmachen/blume-marge-4.png') },
  rose: { 0: require('@/assets/mitmachen/blume-rose-0.png'), 1: require('@/assets/mitmachen/blume-rose-1.png'), 2: require('@/assets/mitmachen/blume-rose-2.png'), 3: require('@/assets/mitmachen/blume-rose-3.png'), 4: require('@/assets/mitmachen/blume-rose-4.png') },
};
export const PACKS: Record<FlowerId, { shut: number; open: number }> = {
  sonne: { shut: require('@/assets/garten/tuete-sonne.png'), open: require('@/assets/garten/tuete-sonne-offen.png') },
  tulpe: { shut: require('@/assets/garten/tuete-tulpe.png'), open: require('@/assets/garten/tuete-tulpe-offen.png') },
  glocke: { shut: require('@/assets/garten/tuete-glocke.png'), open: require('@/assets/garten/tuete-glocke-offen.png') },
  marge: { shut: require('@/assets/garten/tuete-marge.png'), open: require('@/assets/garten/tuete-marge-offen.png') },
  rose: { shut: require('@/assets/garten/tuete-rose.png'), open: require('@/assets/garten/tuete-rose-offen.png') },
};

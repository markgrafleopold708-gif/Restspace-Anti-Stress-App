/** Bewegung: 0 = so gut wie gar nicht, 1 = nur leicht, 2 = stark */
export type Movement = 0 | 1 | 2;
export type FeelingId = 'nervoes' | 'wuetend' | 'niedergeschlagen' | 'schlaflos';
export type Pose =
  | FeelingId | 'panisch' | 'neutral' | 'springt' | 'liegt' | 'sitzt'
  | 'einatmen' | 'ausatmen' | 'geschafft' | 'blinzeln' | 'journal';

export type Exercise = {
  id: string;
  name: string;
  text: string;
  feelings: FeelingId[];
  movement: Movement;
  pose: Pose;
  /** read: die Karte ist die ganze Anleitung. timed: „Los geht’s“ startet das Atmen. */
  kind: 'read' | 'timed';
  safety?: string;
};

export const FEELINGS: { id: FeelingId; name: string }[] = [
  { id: 'nervoes', name: 'Nervös' },
  { id: 'wuetend', name: 'Wütend' },
  { id: 'niedergeschlagen', name: 'Niedergeschlagen' },
  { id: 'schlaflos', name: 'Schlaflos' },
];

const PAIN = 'Lass es aus, wenn dir etwas wehtut.';

// Quellen und Begründungen: docs/exercises/sammlung.md
export const EXERCISES: Exercise[] = [
  { id: 'ausatmen', name: 'Lang ausatmen', text: 'Atme ruhig ein und dann länger wieder aus. Kiesel gibt den Takt vor.', feelings: ['nervoes', 'wuetend', 'niedergeschlagen', 'schlaflos'], movement: 0, pose: 'ausatmen', kind: 'timed' },

  { id: 'tiere', name: 'Tiere-ABC', text: 'Such zu jedem Buchstaben ein Tier: Affe, Biber, Chamäleon … Bei X darfst du schummeln.', feelings: ['nervoes'], movement: 0, pose: 'blinzeln', kind: 'read' },
  { id: 'farbe', name: 'Eine Farbe suchen', text: 'Such dir eine Farbe aus. Finde um dich herum fünf Dinge, die diese Farbe haben.', feelings: ['nervoes'], movement: 0, pose: 'neutral', kind: 'read' },
  { id: 'bereit', name: 'Ich bin bereit', text: 'Herzklopfen heißt auch: Dein Körper macht sich bereit. Sag dir in Gedanken: „Ich bin bereit.“', feelings: ['nervoes'], movement: 0, pose: 'geschafft', kind: 'read' },
  { id: 'faeuste', name: 'Fäuste ballen', text: 'Balle beide Fäuste. Halte kurz und lass dann ganz locker. Spür den Unterschied.', feelings: ['nervoes'], movement: 1, pose: 'neutral', kind: 'read', safety: PAIN },
  { id: 'schmetterling', name: 'Schmetterling', text: 'Kreuz die Arme vor der Brust. Tipp dir abwechselnd links und rechts sanft auf die Schultern.', feelings: ['nervoes'], movement: 1, pose: 'blinzeln', kind: 'read' },
  { id: 'summen', name: 'Leise summen', text: 'Atme ein und summe beim Ausatmen einen tiefen Ton. Spür, wie er in der Brust brummt.', feelings: ['nervoes'], movement: 1, pose: 'ausatmen', kind: 'read' },
  { id: 'kalt', name: 'Kalte Hände', text: 'Lass kühles Wasser über Hände und Handgelenke laufen. Achte nur darauf, wie es sich anfühlt.', feelings: ['nervoes', 'wuetend'], movement: 1, pose: 'neutral', kind: 'read' },
  { id: 'sauer', name: 'Etwas Saures', text: 'Nimm ein saures Bonbon oder einen Kaugummi. Achte ganz auf den Geschmack.', feelings: ['nervoes'], movement: 1, pose: 'blinzeln', kind: 'read' },
  { id: 'gehen', name: 'Zügig gehen', text: 'Geh ein paar Minuten so schnell, dass dir wärmer wird. Draußen oder einfach durch die Wohnung.', feelings: ['nervoes'], movement: 2, pose: 'springt', kind: 'read', safety: PAIN },
  { id: 'tanzen', name: 'Ein Lied tanzen', text: 'Mach ein Lied an, das du magst, und beweg dich dazu. Egal, wie es aussieht.', feelings: ['nervoes', 'niedergeschlagen'], movement: 2, pose: 'springt', kind: 'read', safety: PAIN },
  { id: 'schuetteln', name: 'Alles ausschütteln', text: 'Schüttle erst die Hände, dann die Arme, dann die Beine. Werd langsamer und bleib still stehen.', feelings: ['nervoes'], movement: 2, pose: 'springt', kind: 'read', safety: PAIN },

  { id: 'zaehlen', name: 'Rückwärts zählen', text: 'Fang bei 100 an und zieh immer 7 ab. Verzählt? Macht nichts, mach einfach weiter.', feelings: ['wuetend'], movement: 0, pose: 'blinzeln', kind: 'read' },
  { id: 'kiefer', name: 'Kiefer lockern', text: 'Lass die Zähne ein Stück auseinander. Leg die Zunge locker ab und lass die Stirn weich werden.', feelings: ['wuetend'], movement: 0, pose: 'liegt', kind: 'read' },
  { id: 'schultern', name: 'Schultern fallen lassen', text: 'Zieh die Schultern hoch zu den Ohren. Halte kurz und lass sie dann fallen.', feelings: ['wuetend'], movement: 1, pose: 'neutral', kind: 'read', safety: PAIN },
  { id: 'tisch', name: 'Hände auflegen', text: 'Leg beide Hände flach auf den Tisch. Mach die Finger lang und spür den Druck.', feelings: ['wuetend'], movement: 1, pose: 'blinzeln', kind: 'read' },
  { id: 'runde', name: 'Langsam gehen', text: 'Dreh eine Runde, bewusst langsam. Zähl dabei deine Schritte.', feelings: ['wuetend'], movement: 2, pose: 'neutral', kind: 'read', safety: PAIN },
  { id: 'strecken', name: 'Groß strecken', text: 'Streck die Arme weit nach oben. Lass sie dann langsam sinken und den Oberkörper locker hängen.', feelings: ['wuetend'], movement: 2, pose: 'springt', kind: 'read', safety: PAIN },

  { id: 'lied', name: 'Ein Lieblingslied', text: 'Hör ein Lied, das du magst, von Anfang bis Ende. Mach nichts nebenbei.', feelings: ['niedergeschlagen'], movement: 0, pose: 'blinzeln', kind: 'read' },
  { id: 'foto', name: 'Ein schönes Foto', text: 'Such auf deinem Handy ein Bild, das dich zum Lächeln bringt. Schau es dir in Ruhe an.', feelings: ['niedergeschlagen'], movement: 0, pose: 'geschafft', kind: 'read' },
  { id: 'nachricht', name: 'Jemandem schreiben', text: 'Schreib einem Menschen, den du magst, eine kurze Nachricht. Ein Gruß reicht.', feelings: ['niedergeschlagen'], movement: 0, pose: 'neutral', kind: 'read' },
  { id: 'fenster', name: 'Fenster auf', text: 'Mach ein Fenster auf. Hol frische Luft und hör, was draußen los ist.', feelings: ['niedergeschlagen'], movement: 1, pose: 'einatmen', kind: 'read' },
  { id: 'warm', name: 'Etwas Warmes trinken', text: 'Mach dir einen Tee oder Kakao. Halte die Tasse mit beiden Händen.', feelings: ['niedergeschlagen'], movement: 1, pose: 'blinzeln', kind: 'read' },
  { id: 'kleinigkeit', name: 'Eine kleine Sache', text: 'Räum genau ein Ding weg. Mehr musst du gerade nicht schaffen.', feelings: ['niedergeschlagen'], movement: 1, pose: 'neutral', kind: 'read' },
  { id: 'licht', name: 'Raus ans Licht', text: 'Geh fünf Minuten vor die Tür. Du musst nirgendwo ankommen.', feelings: ['niedergeschlagen'], movement: 2, pose: 'springt', kind: 'read' },

  { id: 'wach', name: 'Wach bleiben dürfen', text: 'Du musst jetzt nicht einschlafen. Lass die Augen offen und ruh dich einfach nur aus.', feelings: ['schlaflos'], movement: 0, pose: 'liegt', kind: 'read' },
  { id: 'schwer', name: 'Schwer werden', text: 'Fang bei den Füßen an. Lass Stück für Stück alles schwer in die Matratze sinken, bis zum Kopf.', feelings: ['schlaflos'], movement: 0, pose: 'liegt', kind: 'read' },
  { id: 'kopf', name: 'Kopf ausleeren', text: 'Schreib auf einen Zettel, was morgen dran ist. Dann muss dein Kopf es nicht festhalten.', feelings: ['schlaflos'], movement: 1, pose: 'journal', kind: 'read' },
  { id: 'kissen', name: 'Kissen umdrehen', text: 'Dreh das Kissen auf die kühle Seite und leg dich noch einmal ganz neu hin.', feelings: ['schlaflos'], movement: 1, pose: 'liegt', kind: 'read' },
  { id: 'aufstehen', name: 'Kurz aufstehen', text: 'Setz dich bei wenig Licht woanders hin. Geh erst wieder ins Bett, wenn du müde wirst.', feelings: ['schlaflos'], movement: 2, pose: 'sitzt', kind: 'read' },
];

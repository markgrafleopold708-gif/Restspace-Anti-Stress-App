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
  /** read: die Karte ist die ganze Anleitung. timed: „Los geht’s“ startet das Atmen. play: „Los geht’s“ öffnet src/app/play/<id>. walk: Kiesel geht mit und zählt Schritte. */
  kind: 'read' | 'timed' | 'play' | 'walk';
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
  { id: 'ausatmen', name: 'Lang ausatmen', text: 'Atme ruhig ein und dann länger wieder aus. Kiesel gibt den Takt vor.', feelings: ['nervoes', 'wuetend', 'schlaflos'], movement: 0, kind: 'timed' },
  { id: 'strohhalm', name: 'Strohhalm-Atmen', text: 'Saug langsam Luft ein, wie durch einen Strohhalm. Dann lass sie locker wieder raus.', feelings: ['nervoes'], movement: 0, kind: 'play', safety: 'Wird dir schwindlig, atme normal weiter.' },
  { id: 'streicheln', name: 'Kiesel streicheln', text: 'Fahr langsam mit dem Finger über den Stein. Kiesel mag das.', feelings: ['nervoes'], movement: 0, kind: 'play' },
  { id: 'blasen', name: 'Blasen drücken', text: 'Eine ganze Folie voller Blasen. Drück sie platt, eine nach der anderen.', feelings: ['nervoes'], movement: 0, kind: 'play' },
  { id: 'tiere', name: 'Tiere-ABC', text: 'Such zu jedem Buchstaben ein Tier: Affe, Biber, Chamäleon … Bei X darfst du schummeln.', feelings: ['nervoes'], movement: 0, kind: 'read' },
  { id: 'farbe', name: 'Eine Farbe suchen', text: 'Such dir eine Farbe aus. Finde um dich herum fünf Dinge, die diese Farbe haben.', feelings: ['nervoes'], movement: 0, kind: 'read' },
  { id: 'blick', name: 'Weiter Blick', text: 'Schau auf einen Punkt und lass den Blick weich werden. Was siehst du links und rechts, ohne hinzuschauen?', feelings: ['nervoes'], movement: 0, kind: 'read' },
  { id: 'faeuste', name: 'Fäuste ballen', text: 'Balle beide Fäuste. Halte kurz und lass dann ganz locker. Spür den Unterschied.', feelings: ['nervoes'], movement: 1, kind: 'read', safety: PAIN },
  { id: 'schmetterling', name: 'Schmetterling', text: 'Kreuz die Arme vor der Brust. Tipp dir abwechselnd links und rechts sanft auf die Schultern.', feelings: ['nervoes'], movement: 1, kind: 'read' },
  { id: 'summen', name: 'Leise summen', text: 'Atme ein und summe beim Ausatmen einen tiefen Ton. Spür, wie er in der Brust brummt.', feelings: ['nervoes'], movement: 1, kind: 'read' },
  { id: 'schuh', name: 'Schuhschreiber', text: 'Schreib mit dem großen Zeh ein geheimes Wort in deinen Schuh. Niemand sieht es, also darf es frech sein.', feelings: ['nervoes'], movement: 1, kind: 'read' },
  { id: 'fingertango', name: 'Fingertango', text: 'Tipp mit dem Daumen nacheinander jeden Finger an. Klappt es, geh rückwärts oder nimm beide Hände.', feelings: ['nervoes'], movement: 1, kind: 'read' },
  { id: 'ohren', name: 'Ohren ausstreichen', text: 'Streich mit Daumen und Zeigefinger sanft am Ohrrand entlang. Von oben bis zum Ohrläppchen und wieder zurück.', feelings: ['nervoes'], movement: 1, kind: 'read' },
  { id: 'fingerbruecke', name: 'Fingerbrücke', text: 'Leg die Fingerkuppen beider Hände aneinander. Drück sie sanft zusammen und lass dann los.', feelings: ['nervoes'], movement: 1, kind: 'read' },
  { id: 'gehen', name: 'Zügig gehen', text: 'Geh ein paar Minuten so schnell, dass dir wärmer wird. Draußen oder einfach durch die Wohnung.', feelings: ['nervoes'], movement: 2, kind: 'walk', safety: PAIN },
  { id: 'schuetteln', name: 'Alles ausschütteln', text: 'Schüttle erst die Hände, dann die Arme, dann die Beine. Werd langsamer und bleib still stehen.', feelings: ['nervoes'], movement: 2, kind: 'read', safety: PAIN },
  { id: 'wand', name: 'Wand verschieben', text: 'Leg beide Hände an eine feste Wand und schieb, als wäre das Zimmer zu klein. Atme normal weiter, dann lass los.', feelings: ['nervoes'], movement: 2, kind: 'read', safety: 'Nimm keine Glaswand und keine Tür. Halbe Kraft reicht.' },
  { id: 'loewe', name: 'Zitrone und Löwe', text: 'Zieh dein Gesicht klein zusammen wie bei einer Zitrone. Mach es dann riesig wie ein Löwe, fünfmal im Wechsel.', feelings: ['nervoes'], movement: 2, kind: 'read', safety: PAIN },
  { id: 'trommel', name: 'Körpertrommel', text: 'Klopf mit flachen Händen sanft deine Arme ab, dann deine Beine. Finde einen Rhythmus, der sich gut anfühlt.', feelings: ['nervoes'], movement: 2, kind: 'read', safety: PAIN },
  { id: 'apfelernte', name: 'Apfelernte', text: 'Pflück mit gestreckten Armen Äpfel von einem unsichtbaren Baum. Leg jeden in einen Korb neben dir.', feelings: ['nervoes'], movement: 2, kind: 'read', safety: PAIN },

  { id: 'wut', name: 'Wut wegwerfen', text: 'Schreib auf, was dich nervt. Zerknüll den Zettel und wirf ihn in den Papierkorb.', feelings: ['wuetend'], movement: 0, kind: 'play' },
  { id: 'steine', name: 'Steine stapeln', text: 'Leg schwere Steine in Ruhe aufeinander. Der Turm hält immer.', feelings: ['wuetend'], movement: 0, kind: 'play' },
  { id: 'zaehlen', name: 'Rückwärts zählen', text: 'Fang bei 100 an und zieh immer 7 ab. Verzählt? Macht nichts, mach einfach weiter.', feelings: ['wuetend'], movement: 0, kind: 'read' },
  { id: 'zehnjahre', name: 'In zehn Jahren', text: 'Stell dir vor, heute ist zehn Jahre her. Was würdest du über diesen Moment erzählen?', feelings: ['wuetend'], movement: 0, kind: 'read' },
  { id: 'schultern', name: 'Schultern fallen lassen', text: 'Zieh die Schultern hoch zu den Ohren. Halte kurz und lass sie dann fallen.', feelings: ['wuetend'], movement: 1, kind: 'read', safety: PAIN },
  { id: 'tisch', name: 'Hände auflegen', text: 'Leg beide Hände flach auf den Tisch. Mach die Finger lang und spür den Druck.', feelings: ['wuetend'], movement: 1, kind: 'read' },
  { id: 'anderehand', name: 'Die andere Hand', text: 'Schreib deinen Namen langsam mit der anderen Hand. Versuch es dann noch mal, so schön du kannst.', feelings: ['wuetend'], movement: 1, kind: 'read' },
  { id: 'muenzturm', name: 'Münzturm', text: 'Stapel Münzen oder andere kleine Dinge zu einem Turm. Bau ihn dann Stück für Stück wieder ab.', feelings: ['wuetend'], movement: 1, kind: 'read' },
  { id: 'runde', name: 'Langsam gehen', text: 'Dreh eine Runde, bewusst langsam. Kiesel zählt deine Schritte mit.', feelings: ['wuetend'], movement: 2, kind: 'walk', safety: PAIN },
  { id: 'strecken', name: 'Groß strecken', text: 'Streck die Arme weit nach oben. Lass sie dann langsam sinken und den Oberkörper locker hängen.', feelings: ['wuetend'], movement: 2, kind: 'read', safety: PAIN },
  { id: 'baumeln', name: 'Arme baumeln', text: 'Dreh deinen Oberkörper sanft hin und her. Lass die Arme dabei locker mitbaumeln.', feelings: ['wuetend'], movement: 2, kind: 'read', safety: 'Lass es aus, wenn dir schwindlig ist oder der Rücken wehtut.' },

  { id: 'lichter', name: 'Lichter ausknipsen', text: 'Überall brennt noch Licht. Tipp auf die Fenster und bring die Stadt ins Bett.', feelings: ['niedergeschlagen'], movement: 0, kind: 'play' },
  { id: 'lied', name: 'Ein Lieblingslied', text: 'Hör ein Lied, das du magst, von Anfang bis Ende. Mach nichts nebenbei.', feelings: ['niedergeschlagen'], movement: 0, kind: 'read' },
  { id: 'handinhand', name: 'Hand in Hand', text: 'Leg eine Hand in die andere, wie bei einem guten Freund. Spür, wie es dazwischen warm wird.', feelings: ['niedergeschlagen'], movement: 0, kind: 'read' },
  { id: 'darfschwer', name: 'Darf schwer sein', text: 'Sag dir im Kopf: Heute ist es schwer, und das darf so sein. Mehr musst du gerade nicht tun.', feelings: ['niedergeschlagen'], movement: 0, kind: 'read' },
  { id: 'morgenklein', name: 'Morgen klein', text: 'Denk an eine kleine Sache, die morgen nett sein könnte. Ein freier Sitzplatz zählt auch.', feelings: ['niedergeschlagen'], movement: 0, kind: 'read' },
  { id: 'gesicht', name: 'Gesicht halten', text: 'Leg beide Hände an deine Wangen. Halt dein Gesicht so sanft wie das von jemandem, den du lieb hast.', feelings: ['niedergeschlagen'], movement: 1, kind: 'read' },
  { id: 'warmehaende', name: 'Warme Hände', text: 'Lass warmes Wasser über deine Hände laufen. Mach es so langsam, als hättest du alle Zeit der Welt.', feelings: ['niedergeschlagen'], movement: 1, kind: 'read' },
  { id: 'licht', name: 'Raus ans Licht', text: 'Geh fünf Minuten vor die Tür. Du musst nirgendwo ankommen.', feelings: ['niedergeschlagen'], movement: 2, kind: 'walk' },
  { id: 'oper', name: 'Alltagsoper', text: 'Sing laut, was du gerade tust, wie in einer Oper. Falsche Töne gehören dazu.', feelings: ['niedergeschlagen'], movement: 2, kind: 'read' },
  { id: 'federn', name: 'Federnder Gang', text: 'Geh eine Runde durchs Zimmer, schwing die Arme und federe bei jedem Schritt. Klein anfangen reicht.', feelings: ['niedergeschlagen'], movement: 2, kind: 'read' },

  { id: 'woerter', name: 'Wörter mischen', text: 'Im Dunkeln kommt ein Ding nach dem anderen. Stell sie dir einfach kurz vor.', feelings: ['schlaflos'], movement: 0, kind: 'play' },
  { id: 'soldat', name: 'Schlafen wie Soldaten', text: 'Leg dich hin. Werde Stück für Stück weich, atme lang aus und treib in Gedanken über einen stillen See.', feelings: ['schlaflos'], movement: 0, kind: 'play' },
  { id: 'wach', name: 'Wach bleiben dürfen', text: 'Du musst jetzt nicht einschlafen. Lass die Augen offen und ruh dich einfach nur aus.', feelings: ['schlaflos'], movement: 0, kind: 'read' },
  { id: 'geraeusch', name: 'Leisestes Geräusch', text: 'Such mit den Ohren das leiseste Geräusch. Dann such eins, das noch weiter weg ist.', feelings: ['schlaflos'], movement: 0, kind: 'read' },
  { id: 'augen', name: 'Kleine Augenkreise', text: 'Mal mit geschlossenen Augen ein paar winzige, langsame Kreise. Danach ruhen die Augen einfach.', feelings: ['schlaflos'], movement: 0, kind: 'read', safety: 'Hör auf, wenn dir schwindlig wird.' },
  { id: 'kopf', name: 'Kopf ausleeren', text: 'Schreib auf einen Zettel, was morgen dran ist. Dann muss dein Kopf es nicht festhalten.', feelings: ['schlaflos'], movement: 1, kind: 'read' },
  { id: 'grille', name: 'Grillenfüße', text: 'Reib deine Füße unter der Decke langsam aneinander. Wie eine Grille, nur ganz leise.', feelings: ['schlaflos'], movement: 1, kind: 'read' },
  { id: 'falschherum', name: 'Falsch herum', text: 'Leg dich mit dem Kopf ans Fußende. Dasselbe Bett fühlt sich gleich ein bisschen neu an.', feelings: ['schlaflos'], movement: 1, kind: 'read' },
  { id: 'stirn', name: 'Stirn streicheln', text: 'Leg einen Finger zwischen deine Augenbrauen. Streich ganz sanft nach unten, immer wieder.', feelings: ['schlaflos'], movement: 1, kind: 'read' },
  { id: 'aufstehen', name: 'Kurz aufstehen', text: 'Setz dich bei wenig Licht woanders hin. Geh erst wieder ins Bett, wenn du müde wirst.', feelings: ['schlaflos'], movement: 2, kind: 'read' },
  { id: 'bett', name: 'Bett neu machen', text: 'Streich das Laken glatt und leg die Decke schön hin. Schlüpf dann hinein wie in ein frisches Bett.', feelings: ['schlaflos'], movement: 2, kind: 'read', safety: 'Mach vorher ein kleines Licht an.' },
  { id: 'sohlen', name: 'Leise Sohlen', text: 'Geh ein paar Schritte so leise und langsam wie möglich. Spür, wie jeder Fuß abrollt.', feelings: ['schlaflos'], movement: 2, kind: 'read', safety: 'Mach vorher ein kleines Licht an.' },
];

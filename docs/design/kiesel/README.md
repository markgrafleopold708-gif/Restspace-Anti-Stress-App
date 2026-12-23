# Kiesel – Maskottchen von Restspace

- `kiesel.py` erzeugt alle Dateien neu (benötigt Pillow).
- Posen: transparente PNGs, 560 x 560. `app-symbol.png`: 1024 x 1024 ohne Transparenz.
- Farben: #8F8F8F, #737373, #545454; Augen und Hintergrund #12171F.
- Animationen (geplant, in der App): Atmen, Blinzeln, kleiner Hüpfer bei "geschafft", zufallende Augen bei "schlaflos". Auf der Startseite steht Kiesel still.
- `spaziergang.py` zeichnet Kiesels Laufbilder und die Landschaften für die Geh-Übungen nach `assets/spaziergang`.
- `karten.py` zeichnet zu jeder Übungskarte ein eigenes Bild und legt es in `assets/kiesel/karten` ab. Der Dateiname ist die `id` der Karte.
- `atmen.py` zeichnet Kiesel mit Strohhalm und Kiesel mit Helm im Kanu, dazu die beiden Karten.
- `garten.py` zeichnet den Garten (Abend, Sonnenaufgang, Mond, Strahlen) und die Samenpäckchen nach `assets/garten`. Die Blumen und die Gießkanne kommen aus `mitmachen.py`.
- `mitmachen.py` zeichnet die Bilder für „Kiesel streicheln“, „Lichter ausknipsen“, „Wörter mischen“, „Blasen drücken“ und „Steine stapeln“ nach `assets/mitmachen`. `stadt.json` enthält die Plätze der Fenster, die App liest sie von dort.

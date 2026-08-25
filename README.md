# FIFA 26 — Browser-Fußball

Ein 5-gegen-5 Arcade-Fußballspiel, das komplett im Browser läuft.
Keine Installation, kein Build, keine Abhängigkeiten — **`index.html` doppelklicken und spielen**.

## Steuerung

| Taste | Aktion |
|---|---|
| **Pfeiltasten** | Laufen |
| **Leertaste** | Schuss — gedrückt halten lädt die Schusskraft auf |
| **A** | Dribbeln / Sprint — schneller, engere Ballführung, schützt den Ball |
| **B** | Grätsche (Slide Tackle) |
| **C** | Spieler wechseln |
| **Enter** | Pass zum besten Mitspieler |
| **P** | Pause · **R** Neues Spiel · **M** Sound an/aus |

## Spielmechanik

- **Schuss (Leertaste):** Die Powerleiste über dem Spieler füllt sich in ca. 0,85 s.
  Gezielt wird in Blickrichtung, mit Zielhilfe auf die Torecke, die vom Torwart
  weiter entfernt ist. Volle Power schießt härter, aber ungenauer — und zu hoch
  angesetzte Bälle gehen über die Latte.
- **Dribbeln (A):** Erhöht das Tempo und hält den Ball dichter am Fuß. Solange du
  dribbelst, ist ein Ballverlust durch gegnerischen Druck deutlich unwahrscheinlicher.
  Kostet Ausdauer (Balken unter dem aktiven Spieler), die sich im Gehen wieder auffüllt.
- **Grätsche (B):** Kurzer Sprint-Tackle. Trifft sie, verliert der Gegner den Ball und
  liegt kurz am Boden. Danach ist der Grätschende ca. 1,2 s nicht erneut einsatzbereit —
  ein Fehlversuch wird also bestraft.
- **Spielerwechsel (C):** Springt zum Mitspieler, der dem Ball am nächsten ist. Beim
  Ballgewinn wechselt die Steuerung automatisch auf den ballführenden Spieler.
- **Torwart:** Läuft bei Gefahr aus dem Tor, hält Schüsse und schlägt den Ball
  anschließend auf einen freien Mitspieler ab.
- **Abpraller:** Scharf geschossene Bälle lassen sich nicht sauber annehmen — sie
  prallen von Feldspielern ab, statt einfach liegen zu bleiben.
- **Spielzeit:** 2 Halbzeiten à 120 Sekunden. Banden an den Seiten (Futsal-Stil), also
  kein Einwurf — der Ball bleibt im Spiel.

## Aufstellung

Beide Teams spielen 1-2-1-1: Torwart (gelb), zwei Verteidiger, ein Mittelfeldspieler,
ein Stürmer. Die Formation verschiebt sich mit dem Ball — bei eigenem Ballbesitz rückt
das Team auf, bei gegnerischem fällt es zurück.

## Technik

Eine einzelne HTML-Datei: Canvas-2D-Rendering, feste Physikschrittweite (60 Hz) mit
Akkumulator, WebAudio für die Soundeffekte. Kein Framework, keine externen Assets.

Konstanten zum Schrauben stehen oben im `<script>`-Block: `HALF_LENGTH` (Länge einer
Halbzeit), `GOAL_HALF` (Torbreite), `CROSSBAR` (Lattenhöhe), `P_R`/`B_R` (Spieler- und
Ballradius).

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
| **Esc** | Menü öffnen (Modus & Schwierigkeit wechseln, dann weiterspielen oder neu starten) |

## Modus und Schwierigkeit

Beides wird im Startmenü gewählt — voreingestellt ist **1 gegen 1 auf Einfach**.
Mit **Esc** kommst du auch mitten im Spiel wieder ins Menü.

| Modus | Aufstellung | Spielzeit |
|---|---|---|
| **1 gegen 1** | Du und dein Torwart gegen einen Gegner und seinen Keeper. **C** wechselt zwischen Feldspieler und Torwart, **Enter** spielt zum eigenen Keeper zurück. | 2 × 60 s |
| **5 gegen 5** | Torwart, zwei Verteidiger, Mittelfeld, Sturm — pro Seite. | 2 × 120 s |

Die Schwierigkeit verändert **nur den Gegner**, nie dein eigenes Team: Lauftempo,
Grätschfreude, Zweikampfdruck, Schussgenauigkeit und -reichweite sowie Tempo,
Stellungsspiel und Reaktionszeit seines Torwarts.

| Stufe | So spielt es sich |
|---|---|
| **Einfach** | Der Gegner läuft langsamer, grätscht selten und sein Keeper reagiert spät. Du triffst aus dem Strafraum in rund der Hälfte der Fälle. |
| **Normal** | Ausgeglichen — beide Seiten kommen etwa gleich oft zum Abschluss. |
| **Schwer** | Der Gegner ist schneller, presst härter, schießt genauer und aus größerer Distanz. |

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
- **Torwart:** Reagiert nicht sofort, sondern liest die Flugbahn eines Schusses erst nach
  einer kurzen Reaktionszeit — deshalb sind platzierte Schüsse in die Ecke wirksam.
- **Spielzeit:** Zwei Halbzeiten (Länge je nach Modus). Banden an den Seiten (Futsal-Stil),
  also kein Einwurf — der Ball bleibt im Spiel.

## Aufstellung

Im 5 gegen 5 spielen beide Teams 1-2-1-1: Torwart (gelb), zwei Verteidiger, ein
Mittelfeldspieler, ein Stürmer. Die Formation verschiebt sich mit dem Ball — bei eigenem
Ballbesitz rückt das Team auf, bei gegnerischem fällt es zurück. Im 1 gegen 1 bleiben pro
Seite ein Feldspieler und ein Torwart.

## Technik

Eine einzelne HTML-Datei: Canvas-2D-Rendering, feste Physikschrittweite (60 Hz) mit
Akkumulator, WebAudio für die Soundeffekte. Kein Framework, keine externen Assets.

Konstanten zum Schrauben stehen oben im `<script>`-Block: `HALF_LENGTH` und
`HALF_LENGTH_1V1` (Halbzeitlängen), `GOAL_HALF` (Torbreite), `CROSSBAR` (Lattenhöhe),
`P_R`/`B_R` (Spieler- und Ballradius). Die komplette Balance steckt in der Tabelle
`DIFFS` sowie in `GK_DIVE`, `GK_1V1_REACH`, `GK_1V1_SAVE`, `GOAL_SIDE` und `LANE_W`.

# FIFA 26 — Browser-Fußball

Ein Arcade-Fußballspiel, das komplett im Browser läuft — allein gegen die KI oder
**mit Freunden in einem Raum**. Keine Installation, kein Build, keine Abhängigkeiten.

- **Allein spielen:** `index.html` doppelklicken.
- **Mit Freunden spielen:** `node server.js` starten, Adresse teilen (siehe unten).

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

## Mit Freunden spielen

### 1. Server starten

Im Projektordner:

```bash
node server.js
```

Der Server braucht keine Installation und keine Pakete — nur Node.js. Er zeigt beim Start
die Adressen an, unter denen das Spiel erreichbar ist:

```
  Auf diesem Rechner:   http://localhost:3000
  Im gleichen WLAN:     http://192.168.1.42:3000
```

Ein anderer Port geht mit `PORT=8080 node server.js`.

### 2. Raum erstellen und beitreten

1. Du öffnest die Adresse im Browser, gibst deinen Namen ein und klickst **Raum erstellen**.
2. Du bekommst einen vierstelligen **Raumcode**.
3. Deine Freunde öffnen dieselbe Adresse, geben ihren Namen und den Code ein und klicken **Beitreten**.
4. Wenn alle da sind, drückst du (als Gastgeber) auf **Anpfiff**.

Bis zu **vier Spieler**, höchstens zwei pro Mannschaft. Neue Spieler landen abwechselnd im
blauen und roten Team; mit **Seite wechseln** kann jeder die Mannschaft tauschen, solange
dort noch Platz ist. Alle nicht besetzten Positionen übernimmt die KI.

### Wer sitzt wo

- Jeder steuert **einen** Feldspieler, erkennbar am gelben Ring; die Namen stehen über den Köpfen.
  Alle anderen laufen mit — jeder Spieler ist eine eigene Figur mit Trikotnummer.
- Wer den Ball bekommt, wird automatisch übernommen. **C** wechselt zum nächsten freien
  Mitspieler — nie zu einem, den schon jemand anderes steuert.
- Wie im echten Spiel: eine Mannschaft spielt von links nach rechts, die andere umgekehrt.
- Der Gastgeber wählt Modus und Schwierigkeit und pfeift an. Verlässt er den Raum,
  wird der Raum geschlossen und alle landen wieder im Einzelspieler-Menü.
- Bricht ein Mitspieler weg, übernimmt sofort die KI seinen Spieler. Wer mitten im Spiel
  beitritt, bekommt einen freien Feldspieler, sonst schaut er bis zum nächsten Anpfiff zu.

### Freunde außerhalb deines WLANs

Der Server läuft auf deinem Rechner. Im selben WLAN reicht die angezeigte Adresse. Von
außerhalb brauchst du entweder eine Portfreigabe in deinem Router (Port 3000 auf deinen
Rechner) oder einen Tunnel-Dienst wie `cloudflared` oder `ngrok`, der dir eine öffentliche
Adresse gibt. Der Server spricht auch über `https`/`wss`, wenn der Tunnel das mitbringt.

### Wie es technisch läuft

Der Rechner, der den Raum erstellt, **rechnet das ganze Spiel** und schickt 20-mal pro
Sekunde den Spielstand an alle anderen. Die Mitspieler schicken nur ihre Tasten zurück.
Der Server verteilt die Nachrichten und mischt sich nicht ein. Das heißt: Die Mitspieler
haben so viel Eingabeverzögerung, wie die Verbindung zum Gastgeber braucht — im WLAN
sind das wenige Millisekunden, die Anzeige oben rechts zeigt den Wert an.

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
  ein Fehlversuch wird also bestraft. Und der Schiedsrichter schaut zu, siehe unten.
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

## Gelbe und rote Karten

Jede Grätsche wird bewertet: Wer den Ball trifft und von vorn kommt, spielt sauber weiter.
Alles andere pfeift der Schiedsrichter ab.

| Wie hart? | Folge |
|---|---|
| Ball verfehlt, aber nur leichter Kontakt | Freistoß |
| Zwei von drei: von hinten, mit vollem Tempo, weit weg vom Ball | **Gelbe Karte** |
| Alle drei — oder der Gegner ohne Ball umgerannt | **Rote Karte** |
| Notbremse: letzter Mann stoppt einen freien Weg aufs Tor (nur 5 gegen 5) | **Rote Karte** |
| Drittes Foul desselben Spielers | **Gelbe Karte** |
| Zweite Verwarnung | **Gelb-Rot** |

Ein verwarnter Spieler trägt eine kleine gelbe Karte an der Schulter, die Zähler beider
Mannschaften stehen oben in der Anzeige. Wer Rot sieht, ist raus — seine Mannschaft spielt
den Rest der Partie in Unterzahl, und die KI übernimmt seine Position nicht mehr. Karten
gelten über die Halbzeit hinweg.

Ein paar Regeln machen das Ganze spielbar statt frustrierend:

- Eine Mannschaft wird **nie unter einen Spieler** dezimiert. Stünde sonst niemand mehr auf
  dem Feld, bleibt es beim Freistoß.
- Fliegt der **Torwart** vom Platz, geht der hinterste Feldspieler ins Tor.
- Steuerst du gerade den Spieler, der Rot sieht, springt die Steuerung sofort auf den
  Mitspieler, der dem Ball am nächsten ist.
- Die **KI geht mit Gelb im Rücken deutlich vorsichtiger** in den Zweikampf.
- Im **1 gegen 1** gibt es keine Notbremse — dort ist jeder Verteidiger der letzte Mann.

Nach jedem Pfiff gibt es einen **Freistoß**: Der Ball liegt am Tatort, der nächste Mitspieler
der gefoulten Mannschaft legt ihn sich zurecht, und der Gegner muss den Mauerabstand halten.

## Aufstellung

Im 5 gegen 5 spielen beide Teams 1-2-1-1: Torwart (gelb), zwei Verteidiger, ein
Mittelfeldspieler, ein Stürmer. Die Formation verschiebt sich mit dem Ball — bei eigenem
Ballbesitz rückt das Team auf, bei gegnerischem fällt es zurück. Im 1 gegen 1 bleiben pro
Seite ein Feldspieler und ein Torwart.

## Technik

`index.html` ist das komplette Spiel: Canvas-2D-Rendering, feste Physikschrittweite (60 Hz)
mit Akkumulator, WebAudio für die Soundeffekte. Kein Framework, keine externen Assets.

Die Spieler sind gezeichnete Menschen — Kopf, Schultern, Trikot, Hose, Stutzen und Schuhe,
dazu Arme und Beine, die im Laufzyklus gegenläufig schwingen. Die Figur dreht sich in
Blickrichtung, in der Grätsche liegt sie gestreckt am Boden. Hautton und Haarfarbe kommen
aus `HAUT` und `HAAR` und hängen an Rückennummer und Mannschaft — deshalb sieht jeder
Mitspieler dieselben Gesichter, ohne dass etwas übers Netz muss. Die Rückennummer bleibt
immer aufrecht lesbar, der Torwart trägt gelb und Handschuhe.

`server.js` ist der Raum-Server: ein HTTP-Server für die Dateien plus eine selbst
geschriebene WebSocket-Implementierung (Handshake und Framing nach RFC 6455) — deshalb
ganz ohne `npm install`.

Konstanten zum Schrauben stehen oben im `<script>`-Block: `HALF_LENGTH` und
`HALF_LENGTH_1V1` (Halbzeitlängen), `GOAL_HALF` (Torbreite), `CROSSBAR` (Lattenhöhe),
`P_R`/`B_R` (Spieler- und Ballradius). Die komplette Balance steckt in der Tabelle
`DIFFS` sowie in `GK_DIVE`, `GK_1V1_REACH`, `GK_1V1_SAVE`, `GOAL_SIDE` und `LANE_W`.

Wie streng der Schiedsrichter ist, hängt an `FOUL_BALL_NAH` (ab hier gilt die Grätsche als
sauber), `FOUL_BALL_WEIT`, `FOUL_TEMPO`, `FOUL_STRAFE` (das wievielte Foul Gelb gibt),
`FK_ABSTAND` (Mauerabstand) und `FK_NOTBREMSE` (Torentfernung für die klare Chance).

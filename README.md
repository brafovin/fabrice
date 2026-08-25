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

Bis zu **vier Spieler**, höchstens zwei pro Mannschaft — zu viert passt **2 gegen 2** am
besten, denn dort ist jeder Feldspieler von einem Menschen besetzt. Neue Spieler landen
abwechselnd im blauen und roten Team; mit **Seite wechseln** kann jeder die Mannschaft
tauschen, solange dort noch Platz ist. Alle nicht besetzten Positionen übernimmt die KI.

### Wer sitzt wo

- Jeder steuert **einen** Feldspieler, erkennbar am gelben Ring; die Namen stehen über den Köpfen.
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
| **2 gegen 2** | Verteidiger, Stürmer und Torwart pro Seite. Der Modus für zwei Freunde je Mannschaft: dann steuert ihr beide Feldspieler selbst. | 2 × 90 s |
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
Mittelfeldspieler, ein Stürmer. Im 2 gegen 2 steht pro Seite ein Verteidiger links versetzt
und ein Stürmer rechts versetzt vor dem Torwart — versetzt, damit sich immer eine
Passlinie öffnet. Die Formation verschiebt sich mit dem Ball — bei eigenem Ballbesitz rückt
das Team auf, bei gegnerischem fällt es zurück. Im 1 gegen 1 bleiben pro Seite ein
Feldspieler und ein Torwart.

## Technik

`index.html` ist das komplette Spiel: Canvas-2D-Rendering, feste Physikschrittweite (60 Hz)
mit Akkumulator, WebAudio für die Soundeffekte. Kein Framework, keine externen Assets.

`server.js` ist der Raum-Server: ein HTTP-Server für die Dateien plus eine selbst
geschriebene WebSocket-Implementierung (Handshake und Framing nach RFC 6455) — deshalb
ganz ohne `npm install`.

Konstanten zum Schrauben stehen oben im `<script>`-Block: `HALF_LENGTH`, `HALF_LENGTH_2V2`
und `HALF_LENGTH_1V1` (Halbzeitlängen), `GOAL_HALF` (Torbreite), `CROSSBAR` (Lattenhöhe),
`P_R`/`B_R` (Spieler- und Ballradius). Was sich je Modus unterscheidet — Formation,
Halbzeitlänge, Menütext — steht gebündelt in der Tabelle `MODI`; ein weiterer Modus ist dort
ein Eintrag plus ein Knopf im Menü. Die komplette Balance steckt in der Tabelle `DIFFS`
sowie in `GK_DIVE`, `GK_1V1_REACH`, `GK_1V1_SAVE`, `GOAL_SIDE` und `LANE_W`.

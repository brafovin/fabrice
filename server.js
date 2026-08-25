"use strict";
/* ============================================================
   FIFA 26 – Raum-Server
   Startet den Spielserver ohne jede Abhaengigkeit:  node server.js
   - liefert das Spiel selbst aus (http://<deine-ip>:3000)
   - verwaltet Raeume mit Code und reicht Spielstand/Eingaben weiter
   Der Rechner, der den Raum erstellt, rechnet das Spiel. Der Server
   verteilt nur die Nachrichten.
   ============================================================ */

const http   = require("http");
const fs     = require("fs");
const path   = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;

const MAX_PRO_TEAM = 2;                 // hoechstens zwei Menschen je Mannschaft
const CODE_ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // ohne I/O/0/1

/* ---------------------- Dateien ausliefern ------------------ */
const TYPEN = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
                ".css":"text/css; charset=utf-8", ".png":"image/png", ".ico":"image/x-icon",
                ".md":"text/plain; charset=utf-8" };

const srv = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || "/").split("?")[0]);
  if (rel === "/") rel = "/index.html";
  const file = path.join(ROOT, path.normalize(rel).replace(/^(\.\.[/\\])+/, ""));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end("verboten"); return; }
  fs.readFile(file, (err, data) => {
    if (err){ res.writeHead(404, {"content-type":"text/plain; charset=utf-8"}).end("nicht gefunden"); return; }
    res.writeHead(200, { "content-type": TYPEN[path.extname(file)] || "application/octet-stream",
                         "cache-control": "no-cache" });
    res.end(data);
  });
});

/* ------------------- WebSocket ohne Bibliothek -------------- */
const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

class Conn {
  constructor(sock){
    this.sock = sock;
    this.buf = Buffer.alloc(0);
    this.frag = [];
    this.fragOp = 0;
    this.offen = true;
    this.id = crypto.randomBytes(6).toString("hex");
    this.onNachricht = () => {};
    this.onZu = () => {};

    sock.on("data", d => this.rein(d));
    sock.on("error", () => this.zu());
    sock.on("close", () => this.zu());
    sock.setNoDelay(true);
  }

  rein(d){
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
    for (;;){
      const f = this.rahmen();
      if (!f) break;
      if (f.op === 8){ this.zu(); return; }
      if (f.op === 9){ this.roh(10, f.data); continue; }   // ping -> pong
      if (f.op === 10) continue;
      if (f.op === 0){                                     // Fortsetzung
        this.frag.push(f.data);
        if (f.fin){ this.text(this.fragOp, Buffer.concat(this.frag)); this.frag = []; }
        continue;
      }
      if (!f.fin){ this.frag = [f.data]; this.fragOp = f.op; continue; }
      this.text(f.op, f.data);
    }
  }

  text(op, data){
    if (op !== 1) return;
    let msg; try { msg = JSON.parse(data.toString("utf8")); } catch { return; }
    this.onNachricht(msg);
  }

  rahmen(){
    const b = this.buf;
    if (b.length < 2) return null;
    const fin = (b[0] & 0x80) !== 0, op = b[0] & 0x0f;
    const maskiert = (b[1] & 0x80) !== 0;
    let len = b[1] & 0x7f, off = 2;
    if (len === 126){ if (b.length < 4) return null; len = b.readUInt16BE(2); off = 4; }
    else if (len === 127){
      if (b.length < 10) return null;
      const gross = b.readBigUInt64BE(2);
      if (gross > 8n * 1024n * 1024n){ this.zu(); return null; }   // zu grosse Nachricht
      len = Number(gross); off = 10;
    }
    const maskLen = maskiert ? 4 : 0;
    if (b.length < off + maskLen + len) return null;
    const mask = maskiert ? b.subarray(off, off + 4) : null;
    const data = Buffer.from(b.subarray(off + maskLen, off + maskLen + len));
    if (mask) for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
    this.buf = b.subarray(off + maskLen + len);
    return { fin, op, data };
  }

  roh(op, nutz){
    if (!this.offen) return;
    const len = nutz.length;
    let kopf;
    if (len < 126){ kopf = Buffer.alloc(2); kopf[1] = len; }
    else if (len < 65536){ kopf = Buffer.alloc(4); kopf[1] = 126; kopf.writeUInt16BE(len, 2); }
    else { kopf = Buffer.alloc(10); kopf[1] = 127; kopf.writeBigUInt64BE(BigInt(len), 2); }
    kopf[0] = 0x80 | op;
    try { this.sock.write(Buffer.concat([kopf, nutz])); } catch { this.zu(); }
  }

  send(obj){ this.roh(1, Buffer.from(JSON.stringify(obj), "utf8")); }

  zu(){
    if (!this.offen) return;
    this.offen = false;
    try { this.sock.destroy(); } catch {}
    this.onZu();
  }
}

srv.on("upgrade", (req, sock) => {
  const key = req.headers["sec-websocket-key"];
  if (!key){ sock.destroy(); return; }
  const acc = crypto.createHash("sha1").update(key + GUID).digest("base64");
  sock.write("HTTP/1.1 101 Switching Protocols\r\n" +
             "Upgrade: websocket\r\nConnection: Upgrade\r\n" +
             "Sec-WebSocket-Accept: " + acc + "\r\n\r\n");
  neuerSpieler(new Conn(sock));
});

/* -------------------------- Raeume -------------------------- */
const raeume = new Map();     // code -> raum

function neuerCode(){
  for (;;){
    let c = "";
    for (let i = 0; i < 4; i++) c += CODE_ZEICHEN[crypto.randomInt(CODE_ZEICHEN.length)];
    if (!raeume.has(c)) return c;
  }
}

const saeubern = n => String(n || "").replace(/[^\p{L}\p{N} _.\-]/gu, "").trim().slice(0, 14) || "Spieler";

function sitzListe(raum){
  return raum.sitze.map(s => ({ id: s.id, name: s.name, team: s.team, host: s.id === raum.hostId }));
}

function anAlle(raum, msg, ausser){
  for (const s of raum.sitze) if (s.id !== ausser && s.conn.offen) s.conn.send(msg);
}

function kleineresTeam(raum){
  const a = raum.sitze.filter(s => s.team === 0).length;
  const b = raum.sitze.filter(s => s.team === 1).length;
  return b < a ? 1 : 0;
}

function betreten(conn, raum, name){
  const team = kleineresTeam(raum);
  const sitz = { id: conn.id, name: saeubern(name), team, conn };
  raum.sitze.push(sitz);
  conn.raum = raum;
  conn.send({ t:"beigetreten", code: raum.code, id: conn.id, host: raum.hostId === conn.id,
              sitze: sitzListe(raum), modus: raum.modus, stufe: raum.stufe, laeuft: raum.laeuft });
  anAlle(raum, { t:"sitze", sitze: sitzListe(raum) }, conn.id);
  return sitz;
}

function verlassen(conn){
  const raum = conn.raum;
  if (!raum) return;
  conn.raum = null;
  raum.sitze = raum.sitze.filter(s => s.id !== conn.id);
  if (conn.id === raum.hostId || raum.sitze.length === 0){
    for (const s of raum.sitze) s.conn.send({ t:"raum_zu", grund:"Der Gastgeber hat den Raum verlassen." });
    raeume.delete(raum.code);
    log("Raum " + raum.code + " geschlossen");
  } else {
    anAlle(raum, { t:"sitze", sitze: sitzListe(raum) });
  }
}

function neuerSpieler(conn){
  conn.onZu = () => verlassen(conn);
  conn.onNachricht = msg => {
    if (!msg || typeof msg.t !== "string") return;
    const raum = conn.raum;

    switch (msg.t){
      case "erstellen": {
        if (raum) return;
        const code = neuerCode();
        const r = { code, hostId: conn.id, sitze: [], modus: "1v1", stufe: "einfach", laeuft: false };
        raeume.set(code, r);
        betreten(conn, r, msg.name);
        log("Raum " + code + " erstellt von " + saeubern(msg.name));
        break;
      }
      case "beitreten": {
        if (raum) return;
        const r = raeume.get(String(msg.code || "").toUpperCase().trim());
        if (!r){ conn.send({ t:"fehler", text:"Diesen Raum gibt es nicht." }); return; }
        if (r.sitze.length >= MAX_PRO_TEAM * 2){ conn.send({ t:"fehler", text:"Der Raum ist voll." }); return; }
        betreten(conn, r, msg.name);
        break;
      }
      case "team": {                                  // Seite wechseln
        if (!raum) return;
        const s = raum.sitze.find(x => x.id === conn.id);
        if (!s) return;
        const andere = s.team === 0 ? 1 : 0;
        if (raum.sitze.filter(x => x.team === andere).length >= MAX_PRO_TEAM) return;
        s.team = andere;
        anAlle(raum, { t:"sitze", sitze: sitzListe(raum) });
        break;
      }
      case "aufstellung": {                           // Gastgeber waehlt Modus/Stufe
        if (!raum || raum.hostId !== conn.id) return;
        raum.modus = ["1v1","2v2","5v5"].includes(msg.modus) ? msg.modus : "1v1";
        raum.stufe = ["einfach","normal","schwer"].includes(msg.stufe) ? msg.stufe : "einfach";
        anAlle(raum, { t:"aufstellung", modus: raum.modus, stufe: raum.stufe }, conn.id);
        break;
      }
      case "start": {
        if (!raum || raum.hostId !== conn.id) return;
        raum.laeuft = true;
        anAlle(raum, { t:"start", modus: raum.modus, stufe: raum.stufe, sitze: sitzListe(raum) });
        break;
      }
      case "stand": {                                 // Spielstand vom Gastgeber
        if (!raum || raum.hostId !== conn.id) return;
        anAlle(raum, msg, conn.id);
        break;
      }
      case "eingabe": {                               // Eingaben zum Gastgeber
        if (!raum) return;
        const host = raum.sitze.find(s => s.id === raum.hostId);
        if (host && host.conn.offen){ msg.von = conn.id; host.conn.send(msg); }
        break;
      }
      case "ping": conn.send({ t:"pong", z: msg.z }); break;
    }
  };
}

const log = (...a) => console.log(new Date().toTimeString().slice(0,8), ...a);

/* --------------------- Adressen anzeigen -------------------- */
function adressen(){
  const os = require("os");
  const list = [];
  for (const [, netze] of Object.entries(os.networkInterfaces()))
    for (const n of netze || []) if (n.family === "IPv4" && !n.internal) list.push(n.address);
  return list;
}

srv.listen(PORT, () => {
  console.log("\n  FIFA 26 – Raum-Server laeuft\n");
  console.log("  Auf diesem Rechner:   http://localhost:" + PORT);
  for (const a of adressen()) console.log("  Im gleichen WLAN:     http://" + a + ":" + PORT);
  console.log("\n  Diese Adresse an deine Freunde schicken. Beenden mit Strg+C.\n");
});

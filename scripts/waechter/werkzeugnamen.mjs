#!/usr/bin/env node
// Wächter 5: Werkzeugnamen. Ein Modell ruft auf, was im Text steht. Ein vertippter, umbenannter oder erfundener Name
// endet dort als Fehlschlag. Darum muss jedes Wort mit Unterstrich in werkzeugnamen.json stehen: als Werkzeug,
// Eingabeparameter, festes Wort aus Prüfantworten oder Prompt. `search` und `fetch` sind gewöhnliche Wörter und
// zählen nur als Code. Links und amtliche Kennungen (Ziffer und Großbuchstabe, z. B. P9_TA) fallen weg.
//
// Die Liste kommt beim Spiegeln aus dem Hauptrepo. Dort prüft dieselbe Regel die Quelltexte vor dem Spiegeln.
//
// Exit 0 sauber · 1 Fund · 2 nicht prüfbar (Liste fehlt, unlesbar oder zu klein; Text fehlt oder nennt kaum Werkzeuge).

import { readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getrackteTextdateien, nichtPruefbar, zeileVon } from "./gemeinsam.mjs";

const HIER = dirname(fileURLToPath(import.meta.url));

/** Geprüfte Texte mit Mindestzahl genannter Werkzeuge; ein leerer Text fällt damit auf.
 *  CHANGELOG.md fehlt mit Absicht: Die Historie darf Namen nennen, die es heute nicht mehr gibt. */
const TEXTE = [
  { re: /^plugins\/parliamentos\/skills\/[^/]+\/SKILL\.md$/, mindestens: 5 },
  { re: /^plugins\/parliamentos\/README\.md$/, mindestens: 1 },
  { re: /^README\.md$/, mindestens: 1 },
];

/** Mindestgröße je Abschnitt der Liste. Weniger heißt: beim Spiegeln ging etwas verloren. */
const MINDESTENS = { werkzeuge: 60, felder: 40, feste_woerter: 1, prompts: 1 };

/** Prüft den Aufbau der Liste und gibt { werkzeuge, bekannt } als Sets zurück. Wirft, wenn sie unplausibel ist. */
export function leseListe(roh) {
  for (const [abschnitt, mindestens] of Object.entries(MINDESTENS)) {
    const eintraege = roh?.[abschnitt];
    if (!Array.isArray(eintraege) || eintraege.some((e) => typeof e !== "string" || !e)) throw new Error(`${abschnitt}: Liste von Namen erwartet`);
    if (eintraege.length < mindestens) throw new Error(`${abschnitt}: ${eintraege.length} Einträge, erwartet mindestens ${mindestens}`);
  }
  return { werkzeuge: new Set(roh.werkzeuge), bekannt: new Set(Object.keys(MINDESTENS).flatMap((a) => roh[a])) };
}

const istKennung = (wort) => /\p{N}/u.test(wort) && /\p{Lu}/u.test(wort);

/** Wörter mit Unterstrich sowie `search` und `fetch` am Anfang einer Codestelle, je mit Position. */
function kandidaten(inhalt) {
  // Links durch gleich viele Leerzeichen ersetzen, damit die Zeilennummern stimmen.
  const text = inhalt.replace(/https?:\/\/[^\s)\]"“”`<>|]+/g, (l) => " ".repeat(l.length));
  const woerter = [...text.matchAll(/[\p{L}\p{N}_]+/gu)]
    .filter(([w]) => w.includes("_") && /[^_]/.test(w) && !istKennung(w))
    .map((t) => ({ name: t[0], index: t.index }));
  const alsCode = [...text.matchAll(/`(search|fetch)(?![\w-])/g)].map((t) => ({ name: t[1], index: t.index }));
  return [...woerter, ...alsCode];
}

/** Unbekannte Namen als [{ name, zeile }], je Name und Zeile einmal. */
export function pruefeInhalt(inhalt, { bekannt }) {
  const funde = new Map();
  for (const { name, index } of kandidaten(inhalt)) {
    if (bekannt.has(name)) continue;
    const zeile = zeileVon(inhalt, index);
    funde.set(`${zeile} ${name}`, { name, zeile });
  }
  return [...funde.values()];
}

/** Anzahl verschiedener Werkzeuge, die der Text nennt. */
export const zaehleWerkzeuge = (inhalt, { werkzeuge }) =>
  new Set(kandidaten(inhalt).map((k) => k.name).filter((n) => werkzeuge.has(n))).size;

function ladeListe() {
  try {
    return leseListe(JSON.parse(readFileSync(join(HIER, "werkzeugnamen.json"), "utf8")));
  } catch (e) {
    nichtPruefbar(`werkzeugnamen.json: ${e.message}`);
  }
}

function main() {
  const liste = ladeListe();
  const alle = getrackteTextdateien();
  const luecken = [];
  let dateien = 0;
  let n = 0;
  for (const { re, mindestens } of TEXTE) {
    const treffer = alle.filter(({ pfad }) => re.test(pfad));
    if (!treffer.length) luecken.push(`keine Datei zu ${re.source}`);
    for (const { pfad, inhalt } of treffer) {
      dateien++;
      const funde = pruefeInhalt(inhalt, liste);
      // Ein vertippter Name zählt mit: Er ist ein Fund, der Text ist deshalb nicht leer.
      const genannt = zaehleWerkzeuge(inhalt, liste) + new Set(funde.map((f) => f.name)).size;
      if (genannt < mindestens) luecken.push(`${pfad} nennt ${genannt} Werkzeuge, erwartet mindestens ${mindestens}`);
      for (const f of funde) {
        console.log(`FUND ${pfad}:${f.zeile}  Name steht nicht in der Werkzeugliste  (${f.name})`);
        n++;
      }
    }
  }
  if (luecken.length) nichtPruefbar(luecken.join("; "));
  if (n) {
    console.log(`\n${n} unbekannte(r) Name(n). Schreibweise prüfen; ist der Name neu, bringt ihn das nächste Spiegeln in die Liste.`);
    process.exit(1);
  }
  console.log(`Werkzeugnamen: sauber (${dateien} Dateien, ${liste.werkzeuge.size} Werkzeuge).`);
}

// realpath: auch über Symlink und Pfade mit Leerzeichen, sonst endete der Wächter still mit 0.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();

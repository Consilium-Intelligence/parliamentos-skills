#!/usr/bin/env node
// Wächter 5: README. Hält Versionsangaben und Dateitabelle auf dem Stand des Plugins.
//
// Quelle der Wahrheit ist die Version in plugins/parliamentos/.claude-plugin/plugin.json. Verglichen werden:
//   Version des Skills belegen, Versionsabzeichen im README, Eintrag im Marktplatz, Versionszeile im Plugin-README, oberster Eintrag im CHANGELOG
// Dazu die Vollständigkeit:
//   Dateitabelle „Was im Plugin steckt“: jeder Skill, .mcp.json und plugin.json stehen darin, jeder Pfad ist getrackt
//   Skillnamen: jeder steht im englischen Teil des README und im Plugin-README, als `name` oder **name**
//     (die Auszeichnung ist nötig, weil „belegen“ auch ein gewöhnliches Verb ist)
//
//   Zusagen des README: Abschnitte „Sicherheit“ und „Security“ vorhanden, im Plugin keine Hooks und keine Skripte
//
// Vor dem Setzen eines Git-Tags: node scripts/waechter/readme.mjs --tag vX.Y.Z
// Der Abschnitt „[Unveröffentlicht]“ im CHANGELOG muss dann leer sein, sonst enthielte der Tag Unbenanntes.
// Ohne --tag wird kein Tag geprüft. Der Wächter braucht kein Netz.
//
// Exit 0 sauber · 1 Fund · 2 nicht prüfbar (Datei fehlt, JSON kaputt, falscher Aufruf).

import { readFileSync } from "node:fs";
import { getrackteDateien, nichtPruefbar } from "./gemeinsam.mjs";

const PLUGIN = "plugins/parliamentos";
export const MANIFEST = `${PLUGIN}/.claude-plugin/plugin.json`;
export const MARKTPLATZ = ".claude-plugin/marketplace.json";
export const PLUGIN_README = `${PLUGIN}/README.md`;

const BELEGEN = `${PLUGIN}/skills/belegen/SKILL.md`;
/** Ausführbares im Plugin; das README sagt zu, dass es dort nichts davon gibt. */
const AUSFUEHRBAR = new RegExp(`^${PLUGIN}/((hooks|scripts|bin)/|.*\\.(sh|zsh|bash|py|rb|m?js|cjs|ts|ps1)$)`);

const ABSCHNITT = "## Was im Plugin steckt";
const ENGLISCH = '<a id="english"></a>';
const SKILL = new RegExp(`^${PLUGIN}/skills/([^/]+)/SKILL\\.md$`);

/** Pfade aus der ersten Spalte der Dateitabelle; null, wenn der Abschnitt fehlt. */
export function tabellenpfade(readme) {
  const zeilen = readme.split(/\r?\n/);
  const start = zeilen.findIndex((z) => z.trim() === ABSCHNITT);
  if (start < 0) return null;
  const rest = zeilen.slice(start + 1);
  const ende = rest.findIndex((z) => /^##? /.test(z));
  return (ende < 0 ? rest : rest.slice(0, ende))
    .filter((z) => z.startsWith("|"))
    .slice(2) // Kopf und Trennzeile
    .map((z) => z.split("|")[1].trim().replace(/^`|`$/g, ""));
}

/** true, wenn der Skill als `name` oder **name** im Text steht. */
export const nenntSkill = (text, name) => text.includes(`\`${name}\``) || text.includes(`**${name}**`);

/** Vergleicht einen eingelesenen Stand; jeder Fund nennt Datei, Regel, Soll und Ist. */
export function pruefeStand({ version, skillVersion, manifestHooks = false, getrackt, marktplatz, readme, pluginReadme, changelog, tag }) {
  const funde = [];
  const fund = (datei, regel, soll, ist = "fehlt") => funde.push({ datei, regel, soll, ist });
  const gleich = (datei, regel, ist, soll = version) => ist === soll || fund(datei, regel, soll, ist);

  // shields.io schreibt einen Bindestrich im Text doppelt (2.0.0--beta).
  const abzeichen = [...readme.matchAll(/img\.shields\.io\/badge\/plugin-((?:[^-\s)]|--)+)-/g)].map((t) => t[1].replaceAll("--", "-"));
  if (abzeichen.length === 0) fund("README.md", "Versionsabzeichen", version);
  for (const a of abzeichen) gleich("README.md", "Versionsabzeichen", a);

  gleich(BELEGEN, "Version des Skills", skillVersion);
  gleich(MARKTPLATZ, "Version im Eintrag parliamentos", marktplatz?.plugins?.find?.((p) => p?.name === "parliamentos")?.version);
  gleich(PLUGIN_README, "Versionszeile", pluginReadme.match(/^Version (\d+\.\d+\.\d+\S*)/m)?.[1]);
  gleich("CHANGELOG.md", "Oberster Versionseintrag", changelog.match(/^## \[(\d+\.\d+\.\d+[^\]]*)\]/m)?.[1]);
  if (tag !== undefined) {
    gleich("Git-Tag", "Tag", tag, `v${version}`);
    const offen = changelog.match(/^## \[Unveröffentlicht\][^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1].trim();
    if (offen) fund("CHANGELOG.md", "Abschnitt [Unveröffentlicht]", "leer vor dem Tag", `${offen.split("\n").length} Zeilen`);
  }

  for (const p of getrackt.filter((p) => AUSFUEHRBAR.test(p))) fund("README.md", "Hooks oder Skripte im Plugin", "keine", p);
  if (manifestHooks) fund(MANIFEST, "Hooks oder Skripte im Plugin", "keine", "Feld hooks");
  for (const titel of ["## Sicherheit", "### Security"]) {
    if (!readme.split(/\r?\n/).includes(titel)) fund("README.md", "Sicherheitsabschnitt", titel);
  }

  const skills = getrackt.filter((p) => SKILL.test(p));
  const pfade = tabellenpfade(readme);
  if (pfade === null) {
    fund("README.md", "Abschnitt der Dateitabelle", ABSCHNITT);
  } else {
    for (const p of [...skills, `${PLUGIN}/.mcp.json`, MANIFEST]) if (!pfade.includes(p)) fund("README.md", "Zeile in der Dateitabelle", p);
    for (const p of pfade) if (!getrackt.includes(p)) fund("README.md", "Pfad in der Dateitabelle", "getrackte Datei", p);
  }

  const start = readme.indexOf(ENGLISCH);
  if (start < 0) fund("README.md", "Anker des englischen Teils", ENGLISCH);
  for (const name of skills.map((p) => p.match(SKILL)[1])) {
    if (start >= 0 && !nenntSkill(readme.slice(start), name)) fund("README.md", "Skill im englischen Teil", `\`${name}\``);
    if (!nenntSkill(pluginReadme, name)) fund(PLUGIN_README, "Skill genannt", `\`${name}\``);
  }
  return funde;
}

/** Kennt nur --tag <tag>. Alles andere ist ein Fehler, damit ein Tippfehler die Tag-Prüfung nicht still auslässt. */
export function leseArgumente(args) {
  if (args.length === 0) return {};
  if (args.length === 2 && args[0] === "--tag" && args[1]) return { tag: args[1] };
  throw new Error("Aufruf: node scripts/waechter/readme.mjs [--tag vX.Y.Z]");
}

function lies(pfad, umwandeln = (text) => text) {
  try {
    return umwandeln(readFileSync(pfad, "utf8"));
  } catch (e) {
    nichtPruefbar(`${pfad}: ${e.message}`);
  }
}

function main() {
  let argumente;
  try {
    argumente = leseArgumente(process.argv.slice(2));
  } catch (e) {
    nichtPruefbar(e.message);
  }
  const manifest = lies(MANIFEST, JSON.parse);
  const version = manifest?.version;
  if (typeof version !== "string" || !version) nichtPruefbar(`${MANIFEST}: keine Version`);
  const getrackt = getrackteDateien();
  const anzahl = getrackt.filter((p) => SKILL.test(p)).length;
  if (anzahl === 0) nichtPruefbar(`kein getrackter Skill unter ${PLUGIN}/skills/`);

  const funde = pruefeStand({
    version,
    skillVersion: lies(BELEGEN).match(/^version: (\S+)$/m)?.[1],
    manifestHooks: manifest.hooks !== undefined,
    getrackt,
    marktplatz: lies(MARKTPLATZ, JSON.parse),
    readme: lies("README.md"),
    pluginReadme: lies(PLUGIN_README),
    changelog: lies("CHANGELOG.md"),
    ...argumente,
  });
  for (const f of funde) console.log(`FUND ${f.datei}  ${f.regel}  Soll: ${f.soll}  Ist: ${f.ist}`);
  if (funde.length) {
    console.log(`\n${funde.length} Fund(e). Maßgeblich ist die Version in ${MANIFEST}.`);
    process.exit(1);
  }
  console.log(`README: sauber (Version ${version}, ${anzahl} Skills${argumente.tag ? `, Tag ${argumente.tag}` : ""}).`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();

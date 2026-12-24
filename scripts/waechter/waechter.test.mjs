// Tests der Wächter: Jeder muss anschlagen, wenn er soll, und schweigen, wenn alles sauber ist.
// Testwerte werden zur Laufzeit zusammengesetzt, damit kein Scanner sie als echte Schlüssel liest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as geheim from "./geheimnisse.mjs";
import * as spuren from "./spuren.mjs";
import { adressen, art, holen } from "./links.mjs";
import * as readme from "./readme.mjs";
import * as namen from "./werkzeugnamen.mjs";

const wdh = (z, n) => z.repeat(n);
const jwt = (nutzlast) => ["eyJhbGciOiJIUzI1NiJ9", Buffer.from(JSON.stringify(nutzlast)).toString("base64url"), wdh("x", 20)].join(".");

test("Geheimnisse: echte Schlüsselformen schlagen an, Werte erscheinen nie in der Meldung", () => {
  const faelle = [
    ["sk-" + "ant-" + wdh("a", 40), "Anthropic-Schlüssel"],
    ["gh" + "p_" + wdh("A", 36), "GitHub-Token"],
    ["re" + "_" + wdh("b", 30), "Resend-Schlüssel"],
    ["nm" + "k_" + wdh("c", 20), "ParliamentOS-MCP-Schlüssel"],
    [jwt({ role: "service_role" }), "JWT"],
  ];
  for (const [wert, artName] of faelle) {
    const funde = geheim.pruefeInhalt(`x = "${wert}"`);
    assert.equal(funde.length, 1, artName);
    assert.equal(funde[0].art, artName);
    assert.equal(JSON.stringify(funde).includes(wert), false, "Wert darf nicht in der Meldung stehen");
  }
});

test("Geheimnisse: anon-JWT, gekürzte Erwähnungen und Wortteile sind kein Fund", () => {
  assert.deepEqual(geheim.pruefeInhalt(jwt({ role: "anon" })), []);
  assert.deepEqual(geheim.pruefeInhalt("Schlüssel beginnen mit sk-" + "ant-… und re" + "_…"), []);
  assert.deepEqual(geheim.pruefeInhalt("procedu" + "re_" + wdh("c", 30)), []);
});

test("Spuren: Sperrwort über Hash erkannt, auch als Teil eines Bindestrich-Worts, ohne Klartext in der Meldung", () => {
  const wort = ["ge", "heim", "projekt"].join("");
  const liste = new Set([spuren.hashWort(wort)]);
  for (const text of [`Siehe ${wort}.`, `Pfad x-${wort}-y`, `${wort.toUpperCase()}`]) {
    const f = spuren.pruefeInhalt(text, liste);
    assert.equal(f.length >= 1, true, text);
    assert.equal(JSON.stringify(f).includes(wort), false);
  }
  assert.deepEqual(spuren.pruefeInhalt("Belegte Antworten zu Bundestag und Nationalrat.", liste), []);
});

test("Spuren: Klartext-Muster und fremde Mailadressen", () => {
  const leer = new Set();
  const art = (t) => spuren.pruefeInhalt(t, leer).map((f) => f.art);
  assert.deepEqual(art("<!-- INTERN-" + "ANFANG -->"), ["Markierung eines internen Abschnitts"]);
  assert.deepEqual(art("/Us" + "ers/jemand/x"), ["Lokaler Pfad"]);
  assert.deepEqual(art("notion:" + wdh("a", 32)), ["Notion-Kennung"]);
  assert.deepEqual(art("Lauf AS-" + "2026-11-11"), ["Sitzungs- oder Laufkennung"]);
  assert.deepEqual(art("Entscheidung " + "MA"), ["Vermerk einer Entscheidung"]);
  assert.deepEqual(art("jemand@" + "example.org"), ["Mailadresse außerhalb der Erlaubnisliste"]);
  assert.deepEqual(art("Rückmeldungen an albrecht@consiliumos.io"), []);
});

test("Spuren: Sperrliste ist geladen und enthält nur Hash-Präfixe", () => {
  const liste = spuren.ladeSperrliste();
  assert.ok(liste.size > 100);
  for (const h of liste) assert.match(h, /^[0-9a-f]{16}$/);
});

test("Links: Platzhalter fallen weg, Satzzeichen am Ende gehören nicht zur Adresse, Arten richtig erkannt", () => {
  const text = "Siehe https://consiliumos.io/mcp. und „https://consiliumos.io/quellen“ sowie https://consiliumos.io/beleg/bt-rede/ID und https://consiliumos.io/pruefschein/…";
  assert.deepEqual(adressen(text).map((a) => a.url), ["https://consiliumos.io/mcp", "https://consiliumos.io/quellen"]);
  assert.equal(art("https://consiliumos.io/beleg/ds/279704"), "beleg");
  assert.equal(art("https://consiliumos.io/pruefschein/f3a8112c-8498-4075-a64a-8f613298bd7b"), "pruefschein");
  assert.equal(art("https://consiliumos.io/.well-known/normos-keys.json"), "datei");
  assert.equal(art("https://consiliumos.io/privacy"), "seite");
  assert.equal(art("https://slbysjtdcfwilupwqerr.supabase.co/functions/v1/parliamentos-mcp"), "connector");
});

// README-Wächter: ein kleiner, sauberer Stand; jeder Test verstellt genau eine Stelle.
const SKILLS = ["belegen", "rede-belegen"];
const skillPfad = (name) => `plugins/parliamentos/skills/${name}/SKILL.md`;

function stand({ version = "1.10.0", abzeichen = version, tabelle = SKILLS } = {}) {
  return {
    version,
    getrackt: ["README.md", "CHANGELOG.md", readme.MANIFEST, readme.MARKTPLATZ, readme.PLUGIN_README, "plugins/parliamentos/.mcp.json", ...SKILLS.map(skillPfad)],
    skillVersion: version,
    marktplatz: { plugins: [{ name: "parliamentos", version }] },
    readme: [
      `![Plugin-Version](https://img.shields.io/badge/plugin-${abzeichen}-1f6f5c)`,
      "## Was im Plugin steckt",
      "",
      "| Datei | Inhalt |",
      "|---|---|",
      ...tabelle.map((n) => `| \`${skillPfad(n)}\` | Regeln |`),
      "| `plugins/parliamentos/.mcp.json` | Connector |",
      `| \`${readme.MANIFEST}\` | Manifest |`,
      "",
      "## Sicherheit",
      "## Datenschutz",
      '<a id="english"></a>',
      "### Security",
      "The skill `belegen` and the skill `rede-belegen`.",
    ].join("\n"),
    pluginReadme: `Skill **belegen**, darauf baut **rede-belegen** auf.\n\nVersion ${version} · Lizenz MIT\n`,
    changelog: `# Änderungen\n\n## [${version}] – 2026-12-18\n\n## [1.9.3] – 2026-12-18\n`,
  };
}

/** Genau ein Fund mit diesen Werten. */
function einFund(s, erwartet) {
  const funde = readme.pruefeStand(s);
  assert.equal(funde.length, 1, JSON.stringify(funde));
  for (const [k, v] of Object.entries(erwartet)) assert.equal(funde[0][k], v);
}

test("README: sauberer Stand ergibt keinen Fund, auch mit passendem Tag und offenem Abschnitt im CHANGELOG", () => {
  assert.deepEqual(readme.pruefeStand(stand()), []);
  assert.deepEqual(readme.pruefeStand({ ...stand(), tag: "v1.10.0" }), []);
  const s = stand();
  s.changelog = s.changelog.replace("## [1.10.0]", "## [Unveröffentlicht]\n\n## [1.10.0]");
  assert.deepEqual(readme.pruefeStand(s), []);
});

test("README: Versionsabzeichen veraltet oder nicht vorhanden", () => {
  einFund(stand({ abzeichen: "1.9.0" }), { datei: "README.md", soll: "1.10.0", ist: "1.9.0" });
  const s = stand();
  s.readme = s.readme.replace(/^!.*\n/, "");
  einFund(s, { datei: "README.md", soll: "1.10.0", ist: "fehlt" });
});

test("README: Version im Marktplatz weicht ab oder der Eintrag fehlt", () => {
  einFund({ ...stand(), marktplatz: { plugins: [{ name: "parliamentos", version: "1.9.3" }] } }, { datei: readme.MARKTPLATZ, soll: "1.10.0", ist: "1.9.3" });
  einFund({ ...stand(), marktplatz: { plugins: [{ name: "anderes", version: "1.10.0" }] } }, { datei: readme.MARKTPLATZ, ist: "fehlt" });
});

test("README: Versionszeile im Plugin-README weicht ab oder fehlt", () => {
  const s = stand();
  einFund({ ...s, pluginReadme: s.pluginReadme.replace("Version 1.10.0", "Version 1.9.3") }, { datei: readme.PLUGIN_README, soll: "1.10.0", ist: "1.9.3" });
  einFund({ ...s, pluginReadme: s.pluginReadme.replace("Version 1.10.0", "") }, { datei: readme.PLUGIN_README, ist: "fehlt" });
});

test("README: oberster Eintrag im CHANGELOG zählt, ein tieferer genügt nicht", () => {
  einFund({ ...stand(), changelog: "## [1.9.3] – 2026-12-18\n\n## [1.10.0] – 2026-12-18\n" }, { datei: "CHANGELOG.md", soll: "1.10.0", ist: "1.9.3" });
  einFund({ ...stand(), changelog: "# Änderungen\n" }, { datei: "CHANGELOG.md", ist: "fehlt" });
});

test("README: Dateitabelle nennt jede Pflichtdatei und nur getrackte Pfade", () => {
  einFund(stand({ tabelle: ["belegen"] }), { datei: "README.md", soll: skillPfad("rede-belegen"), ist: "fehlt" });
  for (const pfad of ["plugins/parliamentos/.mcp.json", readme.MANIFEST]) {
    const s = stand();
    s.readme = s.readme.split("\n").filter((z) => !z.includes(pfad)).join("\n");
    einFund(s, { datei: "README.md", soll: pfad, ist: "fehlt" });
  }
  einFund(stand({ tabelle: [...SKILLS, "umbenannt"] }), { datei: "README.md", soll: "getrackte Datei", ist: skillPfad("umbenannt") });
  const s = stand();
  s.readme = s.readme.replace("## Was im Plugin steckt", "## Inhalt");
  einFund(s, { datei: "README.md", soll: "## Was im Plugin steckt", ist: "fehlt" });
});

test("README: jeder Skill steht im englischen Teil und im Plugin-README; rede-belegen zählt nicht als belegen", () => {
  const s = stand();
  einFund({ ...s, readme: s.readme.replace("`belegen` and", "and") }, { datei: "README.md", soll: "`belegen`", ist: "fehlt" });
  einFund({ ...s, pluginReadme: s.pluginReadme.replace("**rede-belegen**", "") }, { datei: readme.PLUGIN_README, soll: "`rede-belegen`", ist: "fehlt" });
  // Das Verb „belegen“ im Fließtext ist keine Nennung des Skills.
  einFund({ ...s, pluginReadme: s.pluginReadme.replace("**belegen**", "belegen") }, { datei: readme.PLUGIN_README, soll: "`belegen`", ist: "fehlt" });
  einFund({ ...s, readme: s.readme.replace('<a id="english"></a>', "") }, { datei: "README.md", soll: '<a id="english"></a>', ist: "fehlt" });
});

test("README: Version des Skills belegen weicht ab", () => {
  einFund({ ...stand(), skillVersion: "1.9.3" }, { datei: skillPfad("belegen"), soll: "1.10.0", ist: "1.9.3" });
  einFund({ ...stand(), skillVersion: undefined }, { datei: skillPfad("belegen"), ist: "fehlt" });
});

test("README: Tag erst, wenn unter [Unveröffentlicht] nichts mehr steht", () => {
  const s = stand();
  const offen = { ...s, changelog: s.changelog.replace("## [1.10.0]", "## [Unveröffentlicht]\n\n- Neu\n\n## [1.10.0]") };
  assert.deepEqual(readme.pruefeStand(offen), []);
  einFund({ ...offen, tag: "v1.10.0" }, { datei: "CHANGELOG.md", soll: "leer vor dem Tag" });
  const leer = { ...s, changelog: s.changelog.replace("## [1.10.0]", "## [Unveröffentlicht]\n\n## [1.10.0]") };
  assert.deepEqual(readme.pruefeStand({ ...leer, tag: "v1.10.0" }), []);
});

test("README: Zusage „keine Hooks und keine Skripte“ und beide Sicherheitsabschnitte", () => {
  const s = stand();
  for (const p of ["hooks/hooks.json", "scripts/x.sh", "skills/belegen/x.py"]) {
    einFund({ ...s, getrackt: [...s.getrackt, `plugins/parliamentos/${p}`] }, { regel: "Hooks oder Skripte im Plugin", ist: `plugins/parliamentos/${p}` });
  }
  einFund({ ...s, manifestHooks: true }, { datei: readme.MANIFEST, regel: "Hooks oder Skripte im Plugin" });
  einFund({ ...s, readme: s.readme.replace("## Sicherheit\n", "") }, { soll: "## Sicherheit", ist: "fehlt" });
  einFund({ ...s, readme: s.readme.replace("### Security\n", "") }, { soll: "### Security", ist: "fehlt" });
});

test("README: Tag nur auf Wunsch geprüft, Schreibweise v + Version", () => {
  for (const tag of ["v1.9.0", "1.10.0"]) einFund({ ...stand(), tag }, { soll: "v1.10.0", ist: tag });
  assert.deepEqual(readme.leseArgumente([]), {});
  assert.deepEqual(readme.leseArgumente(["--tag", "v1.10.0"]), { tag: "v1.10.0" });
  for (const falsch of [["--tag"], ["--tga", "v1.10.0"], ["--tag", "v1.10.0", "x"]]) assert.throws(() => readme.leseArgumente(falsch));
});

test("README: historischer Fehler, Abzeichen 1.9.0 bei Plugin 1.10.0 und Tabelle nur mit belegen", () => {
  const funde = readme.pruefeStand(stand({ abzeichen: "1.9.0", tabelle: ["belegen"] }));
  assert.deepEqual(funde.map((f) => [f.soll, f.ist]), [["1.10.0", "1.9.0"], [skillPfad("rede-belegen"), "fehlt"]]);
});

test("README: Exit-Codes 0, 1 und 2 im echten Aufruf", () => {
  const ordner = mkdtempSync(join(tmpdir(), "readme-waechter-"));
  const skript = join(dirname(fileURLToPath(import.meta.url)), "readme.mjs");
  const schreibe = (pfad, text) => {
    mkdirSync(dirname(join(ordner, pfad)), { recursive: true });
    writeFileSync(join(ordner, pfad), text);
  };
  const lauf = (...args) => spawnSync(process.execPath, [skript, ...args], { cwd: ordner, encoding: "utf8" });
  try {
    const s = stand();
    for (const pfad of s.getrackt) schreibe(pfad, "{}");
    schreibe("README.md", s.readme);
    schreibe(skillPfad("belegen"), `---\nname: belegen\nversion: ${s.version}\n---\n`);
    schreibe("CHANGELOG.md", s.changelog);
    schreibe(readme.PLUGIN_README, s.pluginReadme);
    schreibe(readme.MANIFEST, JSON.stringify({ version: s.version }));
    schreibe(readme.MARKTPLATZ, JSON.stringify(s.marktplatz));
    execFileSync("git", ["init", "-q"], { cwd: ordner });
    execFileSync("git", ["add", "-A"], { cwd: ordner });

    assert.equal(lauf().status, 0);
    const fund = lauf("--tag", "v1.9.0");
    assert.equal(fund.status, 1);
    assert.match(fund.stdout, /Soll: v1\.10\.0.*Ist: v1\.9\.0/);
    assert.equal(lauf("--tag").status, 2);
    for (const pfad of [readme.MANIFEST, readme.MARKTPLATZ]) {
      const gut = pfad === readme.MANIFEST ? { version: s.version } : s.marktplatz;
      schreibe(pfad, "{ kaputt");
      const r = lauf();
      assert.equal(r.status, 2, pfad);
      assert.ok(r.stderr.includes(pfad));
      schreibe(pfad, JSON.stringify(gut));
    }
    schreibe(readme.MANIFEST, "{}");
    assert.equal(lauf().status, 2, "Manifest ohne Version");
    rmSync(join(ordner, readme.MANIFEST));
    assert.equal(lauf().status, 2, "Manifest fehlt");
  } finally {
    rmSync(ordner, { recursive: true, force: true });
  }
});

const HIER = dirname(fileURLToPath(import.meta.url));
const LISTE = JSON.parse(readFileSync(join(HIER, "werkzeugnamen.json"), "utf8"));

test("Werkzeugnamen: Tippfehler und erfundene Namen schlagen an, Bekanntes, Links und Kennungen schweigen", () => {
  const liste = namen.leseListe(LISTE);
  const faelle = [
    ["mit `pruefe_beleg` prüfen", ["pruefe_beleg"]],
    ["zeige_vorgang, dann zeige_vorgang", ["zeige_vorgang"]],
    ["Pruefe_belege und größe_x", ["Pruefe_belege", "größe_x"]],
    ["search_speeches(date_from='2025-01-01'), belegte_antwort, nicht_pruefbar", []],
    ["https://beispiel.org/a_b?c_d=1 und [x](https://beispiel.org/e_f) dann erfunden_g", ["erfunden_g"]],
    ["[x](pfad/a_b.md)", ["a_b"]],
    ["P9_TA(2024)0318, COM_2022_0677, ____", []],
    ["`search`, `fetch(id)` und search im Satz", []],
  ];
  for (const [text, erwartet] of faelle) {
    assert.deepEqual([...new Set(namen.pruefeInhalt(text, liste).map((f) => f.name))], erwartet, text);
  }
  assert.deepEqual(namen.pruefeInhalt("https://beispiel.org/a_b\n\nzeige_a, zeige_a\nzeige_a", liste),
    [{ name: "zeige_a", zeile: 3 }, { name: "zeige_a", zeile: 4 }]);
});

test("Werkzeugnamen: search und fetch zählen als Code und nur, solange der Server sie führt", () => {
  const ohne = namen.leseListe({ ...LISTE, werkzeuge: LISTE.werkzeuge.filter((w) => w !== "fetch") });
  assert.deepEqual(namen.pruefeInhalt("`search`, `fetch(id)`, `fetch-x` und fetch im Satz", ohne), [{ name: "fetch", zeile: 1 }]);
});

test("Werkzeugnamen: unvollständige oder zu kleine Liste ist nicht prüfbar", () => {
  assert.throws(() => namen.leseListe({}), /werkzeuge/);
  assert.throws(() => namen.leseListe({ ...LISTE, werkzeuge: LISTE.werkzeuge.slice(0, 10) }), /werkzeuge: 10/);
  assert.throws(() => namen.leseListe({ ...LISTE, felder: [] }), /felder: 0/);
  assert.throws(() => namen.leseListe({ ...LISTE, prompts: "belegte_antwort" }), /prompts/);
  assert.throws(() => namen.leseListe({ ...LISTE, feste_woerter: [null] }), /feste_woerter/);
});

test("Werkzeugnamen: Liste enthält kein Sperrwort", () => {
  assert.deepEqual(spuren.pruefeInhalt(JSON.stringify(LISTE), spuren.ladeSperrliste()), []);
});

test("Werkzeugnamen: echter Stand sauber (0), Tippfehler je Datei (1), Liste fehlt oder Text leer (2)", () => {
  const wurzel = join(HIER, "..", "..");
  const kopie = mkdtempSync(join(tmpdir(), "werkzeug namen-"));
  try {
    for (const p of ["README.md", "CHANGELOG.md", "plugins", "scripts"]) cpSync(join(wurzel, p), join(kopie, p), { recursive: true });
    execFileSync("git", ["init", "-q"], { cwd: kopie });
    execFileSync("git", ["add", "-A"], { cwd: kopie });
    const lauf = () => {
      // Absoluter Pfad mit Leerzeichen, unter macOS zudem über einen Symlink: main() muss trotzdem anlaufen.
      const r = spawnSync(process.execPath, [join(kopie, "scripts/waechter/werkzeugnamen.mjs")], { cwd: kopie, encoding: "utf8" });
      return { code: r.status, text: r.stdout + r.stderr };
    };
    const sauber = lauf();
    assert.equal(sauber.code, 0, sauber.text);
    assert.match(sauber.text, /sauber/);

    const dateien = execFileSync("git", ["ls-files", "README.md", "plugins/*.md"], { cwd: kopie, encoding: "utf8" }).trim().split("\n");
    assert.ok(dateien.length >= 5, dateien.join(", "));
    for (const datei of dateien) {
      const pfad = join(kopie, datei);
      const alt = readFileSync(pfad, "utf8");
      writeFileSync(pfad, alt.replace("pruefe_belege", "pruefe_belegex"));
      const r = lauf();
      assert.equal(r.code, 1, `${datei}: ${r.text}`);
      assert.match(r.text, new RegExp(`FUND ${datei}:\\d+  .*pruefe_belegex`));
      writeFileSync(pfad, alt);
    }

    const skill = join(kopie, "plugins/parliamentos/skills/belegen/SKILL.md");
    const alt = readFileSync(skill, "utf8");
    writeFileSync(skill, "leer");
    assert.equal(lauf().code, 2);
    writeFileSync(skill, alt);

    writeFileSync(join(kopie, "scripts/waechter/werkzeugnamen.json"), "{");
    assert.equal(lauf().code, 2);
    rmSync(join(kopie, "scripts/waechter/werkzeugnamen.json"));
    assert.equal(lauf().code, 2);
  } finally {
    rmSync(kopie, { recursive: true, force: true });
  }
});

test("Links: ohne Antwort bis zu drei Versuche, jede Antwort zählt sofort", async () => {
  const weg = () => { throw new TypeError("fetch failed", { cause: { code: "UND_ERR_CONNECT_TIMEOUT" } }); };
  const lauf = async (...folge) => {
    const pausen = [];
    let n = 0;
    const hole = async () => folge[n++]();
    const ergebnis = await holen("https://beispiel.org", { hole, warte: async (ms) => pausen.push(ms) }).catch((e) => e.message);
    return { ergebnis, n, pausen };
  };
  const antwort = (status) => () => ({ status, text: async () => "x" });
  assert.deepEqual(await lauf(weg, weg, antwort(200)), { ergebnis: { status: 200, text: "x" }, n: 3, pausen: [3000, 6000] });
  assert.deepEqual(await lauf(antwort(404)), { ergebnis: { status: 404, text: "x" }, n: 1, pausen: [] });
  assert.deepEqual(await lauf(antwort(500)), { ergebnis: { status: 500, text: "x" }, n: 1, pausen: [] });
  assert.deepEqual(await lauf(weg, weg, weg),
    { ergebnis: "keine Antwort nach 3 Versuchen (UND_ERR_CONNECT_TIMEOUT)", n: 3, pausen: [3000, 6000] });
});

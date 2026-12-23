// Tests der Wächter: Jeder muss anschlagen, wenn er soll, und schweigen, wenn alles sauber ist.
// Testwerte werden zur Laufzeit zusammengesetzt, damit kein Scanner sie als echte Schlüssel liest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as geheim from "./geheimnisse.mjs";
import * as spuren from "./spuren.mjs";
import { adressen, art } from "./links.mjs";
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

# Mitmachen

Danke für jede Rückmeldung. So ist das Repo aufgebaut:

| Bereich | Quelle | Wie ändern |
|---|---|---|
| `plugins/parliamentos/` (Skill, Manifeste, Connector), `.claude-plugin/marketplace.json`, `LICENSE` | Spiegel aus dem Hauptrepo von ConsiliumOS | Issue öffnen; wir übernehmen die Änderung dort und spiegeln sie hierher |
| `scripts/waechter/werkzeugnamen.json` (Namensliste des MCP-Servers) | Spiegel, beim Spiegeln erzeugt | Issue öffnen |
| `README.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `.github/`, übrige Dateien in `scripts/waechter/` | dieses Repo | Pull Request |

Ein Pull Request auf gespiegelte Dateien wird beim nächsten Spiegeln überschrieben. Darum führt der Weg dort über
ein Issue.

## Issues

- **Fehler im Plugin oder Skill:** Vorlage „Fehler“.
- **Eine amtliche Zeile weicht vom Original ab:** Vorlage „Datenbefund“. Kennung und Link zum Original genügen.
- **Frage zur Nutzung:** Vorlage „Frage“.
- **Sicherheitslücke:** bitte vertraulich, siehe SECURITY.md.

Bitte fügt keine vollständigen Antworten mit personenbezogenen Daten ein. Kennungen wie `[[beleg:ds:279704]]` und
Prüfschein-Links reichen uns zum Nachstellen.

## Pull Requests

- Die Wächter (Plugin und Marktplatz, Geheimnisse, Spuren, Werkzeugnamen, Links, README) laufen bei jedem Pull Request und müssen grün sein.
- Lokal vorab: `node --test scripts/waechter/waechter.test.mjs && node scripts/waechter/geheimnisse.mjs && node scripts/waechter/spuren.mjs && node scripts/waechter/werkzeugnamen.mjs && node scripts/waechter/links.mjs && node scripts/waechter/readme.mjs`
- Sprache: Deutsch oder Englisch. Texte beschreiben, was das Plugin tut.

## Versionen und Tags

Ab 1.11.2 bekommt jede Version einen annotierten Tag `vX.Y.Z` auf dem Merge-Commit von `main`. Vorher prüft
`node scripts/waechter/readme.mjs --tag vX.Y.Z`, ob der Tag zur Version des Plugins passt. Der Abschnitt
„[Unveröffentlicht]“ im CHANGELOG ist dann leer; seine Einträge stehen unter der neuen Version. Tags setzt das Team von
ConsiliumOS.

## Verhalten

Wir antworten sachlich und erwarten das auch. Beiträge, die Personen herabsetzen, schließen wir.

---

**English:** Plugin files are mirrored from ConsiliumOS' main repository: please open an issue for changes there.
Pull requests are welcome for README, documentation and the guard scripts. All checks must pass. Citation IDs and
certificate links are all we need; please leave out full answers containing personal data.

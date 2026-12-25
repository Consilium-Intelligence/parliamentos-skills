# ParliamentOS für Claude

**Belegte Antworten zu Bundestag, Landtagen, Nationalrat und EU-Parlament: jede Aussage mit Kennung, amtlicher Zeile
und Original, die fertige Antwort mit signiertem Prüfschein.**

[![Wächter](https://github.com/Consilium-Intelligence/parliamentos-skills/actions/workflows/waechter.yml/badge.svg)](https://github.com/Consilium-Intelligence/parliamentos-skills/actions/workflows/waechter.yml)
[![mcptry: Status und Punkte](https://mcptry.com/badge/io.consiliumos/parliamentos)](https://mcptry.com/servers/io.consiliumos/parliamentos)
![Plugin-Version](https://img.shields.io/badge/plugin-1.13.0-1f6f5c)
![Lizenz](https://img.shields.io/badge/Lizenz-MIT-1f6f5c)

[English below](#english)

## In einer Minute startklar (Claude Code)

```
/plugin marketplace add Consilium-Intelligence/parliamentos-skills
/plugin install parliamentos@parliamentos-skills
/mcp
```

Mit `/mcp` meldest du dich bei ParliamentOS an. Das kostenlose Konto legst du dort in zwei Minuten an: 100 Aufrufe
und 20 Prüfscheine im Monat, mit zehn Werkzeugen:

| Aufgabe | Werkzeuge |
|---|---|
| Suchen und öffnen | `search`, `fetch`, `get_beleg` |
| Prüfen | `verify_belege` |
| Reden, Drucksachen, namentliche Abstimmungen | `search_speeches`, `search_drucksachen`, `search_bundestag_abstimmungen` |
| Abgeordnete und Wahlkreise | `get_mdb_profile`, `get_mdb_vote`, `find_wahlkreis` |

Dazu kommt `report_befund` für Abweichungen und Lücken; Meldungen zählen nicht im Monatskontingent.

**Andere Clients** (claude.ai, ChatGPT, weitere MCP-Clients): Connector mit der Adresse
`https://slbysjtdcfwilupwqerr.supabase.co/functions/v1/parliamentos-mcp` hinzufügen. Dieselben Regeln wie im Skill
kommen dort als Prompt `belegte_antwort` mit.

## So sieht eine belegte Antwort aus

Frage: *Wer hat die Verlängerung der Mietpreisbremse eingebracht, und was ist daraus geworden?*

> CDU/CSU und SPD legten den Gesetzentwurf zur Verlängerung der Mietpreisbremse als Drucksache 21/322 am 03.06.2025
> vor [[beleg:ds:279704]]. Der Bundestag nahm ihn am 26.06.2025 in Ausschussfassung an [[beleg:bt-vorgang:322261]].
>
> Bundesjustizministerin Hubig brachte den Entwurf in erster Lesung ein: „Ich möchte mich ganz herzlich bei den
> Regierungsfraktionen bedanken, dass das so schnell gegangen ist“ (Hubig, 05.06.2025)
> [[beleg:bt-rede:dip_bt_21_10_ID211000200]]
>
> Belege:
> [[beleg:ds:279704]] Beleg: https://consiliumos.io/beleg/ds/279704, Original: https://dserver.bundestag.de/btd/21/003/2100322.pdf
> [[beleg:bt-vorgang:322261]] Beleg: https://consiliumos.io/beleg/bt-vorgang/322261, Original: https://dip.bundestag.de/vorgang/-/322261
> [[beleg:bt-rede:dip_bt_21_10_ID211000200]] Beleg: https://consiliumos.io/beleg/bt-rede/dip_bt_21_10_ID211000200, Original: https://dserver.bundestag.de/btp/21/21010.pdf
>
> 6 Belegstellen zu 3 Kennungen aus ParliamentOS, jede Belegstelle maschinell gegen amtliche Zeilen geprüft,
> deterministisch, ohne Sprachmodell im Prüfpfad. Prüfschein: https://consiliumos.io/pruefschein/f3a8112c-8498-4075-a64a-8f613298bd7b

Der Prüfschein zu genau dieser Antwort, öffentlich lesbar und ohne Konto:

[![Prüfschein: Freigegeben, 6 von 6 Belegstellen verifiziert](docs/pruefschein-beispiel.png)](https://consiliumos.io/pruefschein/f3a8112c-8498-4075-a64a-8f613298bd7b)

Selbst nachrechnen, ohne Konto: `npx parliamentos-pruefen https://consiliumos.io/pruefschein/f3a8112c-8498-4075-a64a-8f613298bd7b`

## Was der Prüfschein abdeckt

- **Abgedeckt:** jede Belegstelle. Der Zitat-Validator löst jede Kennung zu genau einer amtlichen Zeile auf und
  vergleicht Wortlaut, Datum, Person, Partei, Votum, Stimmenzahlen und Beträge mit dieser Zeile.
- **Echtheit:** Der Schein ist mit Ed25519 signiert und in einer Hash-Kette verankert; die öffentlichen Schlüssel
  stehen unter https://consiliumos.io/.well-known/normos-keys.json.
- **Beim Leser:** ob die Antwort vollständig ist und wie sie eine Rede oder einen Beschluss bewertet. Aussagen ohne
  Kennung gelten als ungeprüft.

Was eine Kennung ist und welche Belegarten geprüft werden: https://consiliumos.io/beleg-vertrag

## Was im Plugin steckt

| Datei | Inhalt |
|---|---|
| `plugins/parliamentos/skills/belegen/SKILL.md` | Die Regeln: erst suchen, dann schreiben, Zitierformat, Prüfschritt |
| `plugins/parliamentos/skills/rede-belegen/SKILL.md` | Reden, Bilanzen und Dossiers mit Belegen, zugeschnitten auf das gemessene Sprechtempo |
| `plugins/parliamentos/skills/eu-verfahren-belegen/SKILL.md` | Lebenslauf eines EU-Gesetzgebungsverfahrens, Station für Station |
| `plugins/parliamentos/.mcp.json` | Connector zu ParliamentOS, Anmeldung per OAuth |
| `plugins/parliamentos/.claude-plugin/plugin.json` | Manifest für Claude Code |

Bestand und Zeiträume je Parlament: https://consiliumos.io/quellen

## Sicherheit

Mit diesem Plugin liest Claude fremde Texte aus einem entfernten Dienst und schickt eigene Texte dorthin. Lies diese
fünf Punkte, bevor du es mit vertraulichen Unterlagen oder in einer Sitzung mit weiteren Werkzeugen nutzt.

- **Die Quellen sind Worte Dritter.** Reden, Drucksachen, Registereinträge und je nach Tarif Pressemeldungen kommen im
  Wortlaut oder in Auszügen zu Claude. Der Server prüft sie nicht auf versteckte Anweisungen. Steht in einem solchen
  Text eine Anweisung, könnte Claude ihr folgen und zum Beispiel ein anderes Werkzeug deiner Sitzung aufrufen
  (Prompt Injection). Lass die Einzelfreigaben für Werkzeuge an, besonders wenn Claude auf Dateien, Shell oder Mail
  zugreifen kann, und lies jeden Aufruf, bevor du ihn erlaubst.
- **`verify_belege` schickt den ganzen Antworttext an unseren Server.** Das sind bis zu 100.000 Zeichen, samt allem, was
  Claude aus deinen Unterlagen übernommen hat. Gespeichert werden Hash, Kennungen und Urteile, bei einer Abweichung
  auch der abweichende Wert aus deinem Text (bis 80 Zeichen, Zitate ausgenommen). Diese Angaben stehen im Prüfschein:
  Wer den Link hat, kann ihn ohne Konto lesen, und der Schein bleibt bestehen. Nimm Vertrauliches vor der Prüfung aus
  dem Text und gib den Link nur weiter, wenn andere das Ergebnis sehen dürfen.
- **Einige Werkzeuge schreiben.** `verify_belege` legt bei jeder Prüfung einen Schein an. `report_befund` schickt uns
  Abweichungen und Lücken, in festen Feldern und mit höchstens zwei Werten zu je 120 Zeichen. Der Skill weist Claude an,
  solche Befunde von sich aus zu melden und deine Frage dabei wegzulassen; ob Claude sich daran hält, siehst du nur im
  Aufruf. `create_alert` gibt es nur mit API-Schlüssel: Es speichert eine Mailadresse, verschickt Mails und ruft auf
  Wunsch eine Webhook-Adresse auf. Willst du jede Meldung selbst entscheiden, erlaube `report_befund` nur einzeln oder
  sperre es in deinem Client.
- **Die Anmeldung öffnet dein Konto für diesen Client.** Er erhält deine Nutzerkennung und deine Mailadresse, ruft
  Werkzeuge in deinem Namen auf und verbraucht dein Kontingent. Melde dich nur in Clients an, denen du vertraust, und
  trenne die Verbindung dort, wenn du sie nicht mehr brauchst (in Claude Code über `/mcp`). Ein API-Schlüssel gehört in
  den Header `Authorization`, nie in die Adresse: Adressen landen leicht in Protokollen und Verläufen.
- **Der Dienst ändert sich unabhängig vom Plugin.** Werkzeuge, ihre Beschreibungen und Antworten kommen vom Server und
  können sich ändern, auch wenn deine Plugin-Version gleich bleibt. Lokal enthält das Plugin nur Text und die
  Verbindungsadresse, keine Hooks und keine Skripte. `rede-belegen` lässt Claude Wörter zählen, etwa mit `wc -w`; dafür
  kann Claude nach der Shell fragen. Lies neue oder geänderte Werkzeuge, bevor du sie dauerhaft erlaubst.

Was ein Prüfschein bestätigt und was beim Leser bleibt, steht unter
[Was der Prüfschein abdeckt](#was-der-prüfschein-abdeckt). Eine Schwachstelle gefunden? Bitte vertraulich melden:
[SECURITY.md](SECURITY.md).

## Datenschutz

- Die drei Skills sind Text und verarbeiten selbst keine Daten.
- ParliamentOS protokolliert jeden ausgeführten Werkzeugaufruf mit deinem Konto und seinen Parametern, also auch
  Suchbegriffe. Leere Treffer, gesperrte Prüfscheine und abgelehnte Aufrufe halten wir zusätzlich fest, dort ohne
  Suchbegriffe. Der Skill `belegen` hält Suchbegriffe darum knapp.
- Zur Prüfung geht der Antworttext an unseren Server. Gespeichert werden sein Hash, die Kennungen und die Urteile, bei
  Abweichungen auch der abweichende Wert (bis 80 Zeichen, Zitate ausgenommen). Für das Kontingent vermerken wir das
  Konto; auf dem Schein steht es nie.
- Konten, Protokoll und Prüfscheine liegen in der Datenbank in Frankfurt am Main (Supabase, eu-central-1). Verarbeitet
  wird ein Aufruf im Rechenzentrum von Supabase, das ihm am nächsten liegt. Kommt er über Server eines KI-Anbieters in
  den USA, wird er dort verarbeitet.
- Einzelne Werkzeuge geben Angaben weiter:

| Empfänger | Was | Wann |
|---|---|---|
| Scaleway, Paris | Suchtext | Suche nach Bedeutung, etwa in Reden |
| EU-Kommission | Suchbegriff | `search_eu_konsultationen` |
| Anthropic | Angaben aus dem Aufruf, etwa Thema oder Institution | nur `generate_at_anfrage` und `generate_at_stellungnahme` (ab Tarif Professional) |
| Mailversand | Mailadresse und Thema des Alerts | nur `create_alert` (API-Schlüssel) |
| Webhook-Adresse, die du angibst | Daten des Alerts | nur `create_alert`, auf Wunsch |

Dein KI-Anbieter verarbeitet Fragen und Werkzeugantworten nach seinen eigenen Bedingungen. Speicherfristen und deine
Rechte: Datenschutzerklärung, Abschnitt 5b, https://consiliumos.io/privacy.

## Mitmachen und Sicherheit

- Fehler, Fragen und Datenbefunde: Issues mit Vorlage, siehe [CONTRIBUTING.md](CONTRIBUTING.md).
- Sicherheitslücken vertraulich: [SECURITY.md](SECURITY.md).
- Änderungen: [CHANGELOG.md](CHANGELOG.md). Lizenz: [MIT](LICENSE).

Ein Produkt von ConsiliumOS · https://consiliumos.io · Rückmeldungen an albrecht@consiliumos.io

---

<a id="english"></a>

## English

**Cited answers about the German Bundestag, German state parliaments, the Austrian Nationalrat and the European
Parliament: every statement carries a citation ID, the official record and the original document; the finished
answer gets a signed verification certificate.**

### Get started (Claude Code)

```
/plugin marketplace add Consilium-Intelligence/parliamentos-skills
/plugin install parliamentos@parliamentos-skills
/mcp
```

`/mcp` signs you in to ParliamentOS. The free account takes two minutes: 100 calls and 20 certificates per month,
with ten tools: `search`, `fetch`, `get_beleg`, `verify_belege`, `search_speeches`, `search_drucksachen`,
`search_bundestag_abstimmungen`, `get_mdb_profile`, `get_mdb_vote` and `find_wahlkreis`. The tool `report_befund`
reports data errors and gaps; reports do not count towards the monthly quota. Other MCP clients (claude.ai, ChatGPT and more)
connect to `https://slbysjtdcfwilupwqerr.supabase.co/functions/v1/parliamentos-mcp`; the same rules ship as the
prompt `belegte_antwort`.

### What you get

The skill `belegen` ("to cite") teaches the model to search first, write second, attach the citation ID of the
matching official record to each statement, and submit the finished answer to `verify_belege`. The certificate
above was issued for exactly the example answer shown in the German section. Two more skills build on it:
`rede-belegen` for speeches, records and dossiers, and `eu-verfahren-belegen` for the life cycle of an EU procedure.

### What the certificate covers

- **Covered:** every citation. The validator resolves each ID to exactly one official record and compares quotes,
  dates, speakers, parties, votes, vote counts and amounts with that record.
- **Authenticity:** Ed25519 signature, anchored in a hash chain; public keys at
  https://consiliumos.io/.well-known/normos-keys.json. Verify yourself: `npx parliamentos-pruefen <certificate link>`.
- **Left to the reader:** completeness of the answer and its assessment of a speech or decision. Statements
  without a citation ID count as unverified.

### Security

With this plugin, Claude reads third-party text from a remote service and sends your text to it. Read these five
points before you use it with confidential material or in a session with other tools.

- **The sources are written by third parties.** Speeches, printed papers, register entries and, depending on the plan,
  press releases reach Claude verbatim or as excerpts. The server does not check them for hidden instructions. If such
  a text contains an instruction, Claude might follow it and, for example, call another tool in your session (prompt
  injection). Keep per-call approval on, especially when Claude can access files, a shell or mail, and read each call
  before you allow it.
- **`verify_belege` sends the full answer text to our server.** That is up to 100,000 characters, including anything
  Claude took from your documents. We store the hash, the citation IDs and the verdicts and, where a value deviates,
  that value from your text (up to 80 characters, quotes excluded). These details appear on the certificate: anyone
  with the link can read it without an account, and it remains available. Remove confidential content before
  verification, and share the link only if others may see the result.
- **Some tools write.** `verify_belege` creates a certificate on every run. `report_befund` sends us deviations and
  gaps, in fixed fields and with at most two values of 120 characters each. The skill tells Claude to report such
  findings on its own and to leave your question out; only the call itself shows whether Claude complied.
  `create_alert` requires an API key: it stores an email address, sends mail and, if you ask for it, calls a webhook
  address. To decide on every report yourself, allow `report_befund` one call at a time or block it in your client.
- **Signing in opens your account to that client.** It receives your user ID and email address, calls tools in your
  name and uses up your quota. Sign in only with clients you trust, and disconnect there when you no longer need the
  connection (in Claude Code via `/mcp`). An API key belongs in the `Authorization` header, never in the URL: URLs
  easily end up in logs and histories.
- **The service changes independently of the plugin.** Tools, their descriptions and their answers come from the server
  and can change while your plugin version stays the same. Locally, the plugin contains only text and the connection
  address, with no hooks and no scripts. `rede-belegen` has Claude count words, for example with `wc -w`, so Claude may
  ask to use the shell. Read new or changed tools before you allow them permanently.

### Privacy

The three skills are text and process no data themselves. ParliamentOS logs every executed tool call with your account
and its parameters, including search terms. We also record empty results, rejected certificates and declined calls,
there without search terms.

For verification, the answer text goes to our server. We store its hash, the citation IDs and the verdicts and, for
deviations, the deviating value (up to 80 characters, quotes excluded). We note the account for the quota; it never
appears on the certificate.

Accounts, logs and certificates are stored in Frankfurt am Main, Germany (Supabase, eu-central-1). A call is processed
in the Supabase data centre closest to it. If it comes through an AI provider's servers in the US, it is processed there.

Some tools pass data on: Scaleway in Paris receives the search text for searches by meaning; the European Commission
receives the search term from `search_eu_konsultationen`; Anthropic receives details of the call, such as topic or
institution, only from `generate_at_anfrage` and `generate_at_stellungnahme` (Professional plan and above); our mail delivery
receives the address and topic from `create_alert` (API key); a webhook address you specify there receives the alert data.

Your AI provider processes questions and tool answers under its own terms. Retention periods and your rights: privacy
policy, section 5b, https://consiliumos.io/privacy.

### Contributing and security

Issues and pull requests: see [CONTRIBUTING.md](CONTRIBUTING.md). Vulnerabilities: please report privately, see
[SECURITY.md](SECURITY.md). License: MIT.

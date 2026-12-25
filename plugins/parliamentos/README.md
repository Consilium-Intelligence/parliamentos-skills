# ParliamentOS

Belegte Antworten zu Bundestag, Landtagen, Nationalrat und EU-Parlament. Das Plugin verbindet Claude mit
ParliamentOS und bringt den Skill **belegen** mit: Jede Aussage über eine Rede, eine Abstimmung, eine Drucksache
oder einen Lobbykontakt trägt eine Beleg-Kennung, einen Link zur Beleg-Seite und einen zum Originaldokument.
Die fertige Antwort prüft das Werkzeug `verify_belege` gegen die amtlichen Zeilen und stellt einen signierten,
öffentlich lesbaren Prüfschein aus. Der Skill **rede-belegen** baut darauf auf: Er fragt für Reden, Bilanzen und
Dossiers alle Belegarten ab und schneidet eine Rede am gemessenen Sprechtempo des Redners zu. Der Skill
**eu-verfahren-belegen** führt durch ein EU-Gesetzgebungsverfahren und gibt jeder Station ihre Kennung, vom
Kommissionsdokument bis zur Zuleitung an den Bundestag.

Installieren (in Claude Code):

```
/plugin marketplace add Consilium-Intelligence/parliamentos-skills
/plugin install parliamentos@parliamentos-skills
```

Einrichten: Nach der Installation mit `/mcp` bei ParliamentOS anmelden. Ein kostenloses Konto mit 100 Aufrufen und 20 Prüfscheinen im Monat
gibt es unter https://consiliumos.io/mcp.

Die Skills arbeiten mit den Werkzeugen, die das Konto enthält. Punkte, deren Werkzeug fehlt, kennzeichnen sie als „in
diesem Zugang nicht verfügbar“; „kein Bestand in ParliamentOS“ steht nur nach einer Suche ohne Treffer.

## Beispielfragen

- **belegen**: „Wer hat die Verlängerung der Mietpreisbremse eingebracht, und was ist daraus geworden?“
- **rede-belegen**: „Zieh Bilanz, was Bundesjustizministerin Hubig zur Mietpreisbremse gesagt und vorgelegt hat.“
- **eu-verfahren-belegen**: „Erstelle ein Dossier zum Verfahren 2022/0396(COD).“

## Hilfe bei Problemen

- **Anmeldung abgelaufen oder keine Werkzeuge sichtbar:** in Claude Code `/mcp` öffnen, ParliamentOS wählen und neu
  anmelden.
- **Kontingent aufgebraucht:** Es beginnt am Monatsanfang neu. Größere Kontingente: https://consiliumos.io/mcp.
- **Werkzeug fehlt:** Der Umfang hängt vom Tarif ab, Übersicht unter https://consiliumos.io/mcp.
- **Fehler, Frage oder falsche Angabe:** https://github.com/Consilium-Intelligence/parliamentos-skills/issues. Sicherheitslücken bitte
  vertraulich, siehe https://github.com/Consilium-Intelligence/parliamentos-skills/blob/main/SECURITY.md.

## Sicherheit und Daten

- **Fremde Texte:** Reden, Drucksachen und andere Quellen sind Worte Dritter. Der Server prüft sie nicht auf versteckte
  Anweisungen; Claude könnte einer solchen Anweisung folgen. Lass Einzelfreigaben an, besonders in Sitzungen mit
  Datei-, Shell- oder Mailzugriff.
- **Prüfung:** Der ganze Antworttext geht bei `verify_belege` an unseren Server (bis 100.000 Zeichen). Gespeichert
  werden Hash, Kennungen und Urteile, bei Abweichungen auch der abweichende Wert (bis 80 Zeichen, Zitate ausgenommen).
  Den Prüfschein kann jeder mit dem Link lesen, und er bleibt bestehen. Nimm Vertrauliches vorher heraus.
- **Schreibende Werkzeuge:** `verify_belege` legt einen Schein an. `report_befund` meldet uns Datenfehler und Lücken
  in festen Feldern; der Skill weist Claude an, das von sich aus zu tun und deine Frage wegzulassen. `create_alert`
  gibt es nur mit API-Schlüssel, es speichert eine Mailadresse und verschickt Mails.
- **Protokoll:** Jeder ausgeführte Werkzeugaufruf wird mit Konto und Parametern gespeichert, also auch mit
  Suchbegriffen. Leere Treffer, gesperrte Scheine und abgelehnte Aufrufe halten wir zusätzlich fest, dort ohne Suchbegriffe.
- **Ort:** Gespeichert wird bei Supabase in Frankfurt am Main. Kommt ein Aufruf über Server eines KI-Anbieters in den
  USA, wird er dort verarbeitet.
- **Weitergabe:** Suchtext an Scaleway in Paris (Suche nach Bedeutung), Suchbegriff an die EU-Kommission
  (`search_eu_konsultationen`), Angaben aus dem Aufruf an Anthropic (nur `generate_at_anfrage` und
  `generate_at_stellungnahme`), Mailadresse und Thema an den Mailversand (nur `create_alert`), auf Wunsch auch
  Alert-Daten an eine von dir angegebene Webhook-Adresse.
- **Zugang:** Anmeldung per OAuth; der Client erhält Nutzerkennung und Mailadresse. Zum Beenden die Verbindung im
  Client trennen. Einen API-Schlüssel nur im Header senden, nie in der Adresse.
- **Lokal:** Das Plugin enthält Text und die Verbindungsadresse, keine Hooks und keine Skripte. `rede-belegen` lässt
  Claude Wörter zählen, etwa mit `wc -w`. Der Server kann sich unabhängig von der Plugin-Version ändern.

Datenschutzerklärung mit Fristen und Rechten: https://consiliumos.io/privacy

## English

**Purpose.** Cited answers about the German Bundestag, German state parliaments, the Austrian Nationalrat and the
European Parliament. The skills `belegen` (citations), `rede-belegen` (speeches, records, dossiers) and
`eu-verfahren-belegen` (EU procedures) attach a citation ID and source links to each statement. The tool
`verify_belege` checks the finished answer against the official records and issues a signed certificate.

**Setup.** In Claude Code, run `/plugin marketplace add Consilium-Intelligence/parliamentos-skills`, then
`/plugin install parliamentos@parliamentos-skills`, and sign in with `/mcp`. The free account includes 100 calls and
20 certificates per month.

**Data flows and security.**

- Sources are written by third parties and are not checked for hidden instructions. Keep per-call approval on.
- The full answer text goes to our server when `verify_belege` runs (up to 100,000 characters). We store the hash,
  citation IDs and verdicts and, for deviations, the deviating value (up to 80 characters, quotes excluded). Anyone with
  the link can read the certificate, and it remains available. Remove confidential content first.
- `report_befund` reports data errors and gaps to us in fixed fields; the skill tells Claude to do this on its own and
  to leave your question out. `create_alert` (API key only) stores an email address and sends mail.
- Every executed call is logged with account and parameters, including search terms. Empty results, rejected
  certificates and declined calls are also recorded, there without search terms.
- Data is stored with Supabase in Frankfurt, Germany. Calls that arrive through an AI provider's servers in the USA are
  processed there.
- Passed on: search text to Scaleway in Paris (search by meaning), search term to the European Commission
  (`search_eu_konsultationen`), call details to Anthropic (only `generate_at_anfrage` and
  `generate_at_stellungnahme`), address and topic to our mail delivery (only `create_alert`), and on request
  alert data to a webhook address you specify.
- Sign-in uses OAuth; the client receives your user ID and email address. Disconnect in your client to end access. Send
  an API key only in the header, never in the URL.
- Locally, the plugin contains text and the connection address, with no hooks and no scripts. `rede-belegen` has
  Claude count words, for example with `wc -w`. The server can change independently of the plugin version.

Privacy policy: https://consiliumos.io/privacy. Help: https://github.com/Consilium-Intelligence/parliamentos-skills/issues.

Version 1.13.0 · Lizenz MIT · Datenschutz: https://consiliumos.io/privacy

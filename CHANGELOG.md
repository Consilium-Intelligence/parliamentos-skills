# Änderungen

Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionen nach [SemVer](https://semver.org/lang/de/).
Die Version des Plugins folgt der Version des Skills `belegen`.

## [1.14.0] – 2026-12-28

### Geändert
- Skill `belegen` 1.14.0: Beleg-Vertrag v34 mit fünfunddreißig Belegarten. Neu ist `bt-schritt` für jeden Schritt eines
  Vorgangs in Bundestag und Bundesrat; geprüft werden Datum, Drucksachennummern und das Ergebnis eines Beschlusses im
  Bundestag.
- Der Wächter kennt die neuen Werkzeugnamen des Servers, darunter die Werkzeuge für Österreich.

## [1.13.0] – 2026-12-25

### Geändert
- Zwei Werkzeuge heißen neu: `verify_belege` (bisher `pruefe_belege`) und `report_befund` (bisher `melde_befund`). Der
  Server nimmt die bisherigen Namen weiter an.
- Skills `belegen` 1.13.0, `rede-belegen` 1.2.3 und `eu-verfahren-belegen` 1.4.3 sowie beide README nennen die neuen
  Namen. Ein Satz je Skill deckt Verbindungen ab, die noch die bisherigen Namen führen.

## [1.12.0] – 2026-12-24

### Geändert
- Skill `belegen` 1.12.0: Beleg-Vertrag v31 mit vierunddreißig Belegarten. Neu ist `bt-direkt` für direkt gewählte
  Bundestagsabgeordnete der Wahl 2025 nach dem amtlichen Endergebnis der Bundeswahlleiterin. Die Kennung belegt das
  Wahlergebnis am Wahltag; heutiges Amt und heutige Fraktion stehen im Personenprofil.

## [1.11.3] – 2026-12-23

### Hinzugefügt
- Wächter für Werkzeugnamen: Jeder Name in den Skills und in beiden README muss in der Liste des MCP-Servers stehen
  (`scripts/waechter/werkzeugnamen.json`). Tippfehler und umbenannte Werkzeuge fallen vor dem Merge auf.

### Geändert
- Skill `eu-verfahren-belegen` 1.4.2: Das Beispiel für „kein Bestand“ besteht jetzt den eigenen Prüfer.
- Skill `rede-belegen` 1.2.2: setzt sein eigenes Etikett am Prüfschein.
- Skill `belegen` 1.11.3: nur die Versionsnummer, damit das Plugin eine neue Version trägt.

## [1.11.2] – 2026-12-23

### Hinzugefügt
- README: Abschnitt „Sicherheit“ (deutsch und englisch) zu fremden Texten, zum Prüfweg, zu schreibenden Werkzeugen,
  zum Zugang und zum entfernten Dienst, je mit Risiko und Verhaltensregel.
- Plugin-README: Beispielfrage je Skill, Hilfe bei Problemen, „Sicherheit und Daten“ und ein englischer Teil.
- Fünfter Wächter `scripts/waechter/readme.mjs`: gleicht Versionsangaben, Dateitabelle, Skillnamen und
  Sicherheitszusagen mit dem Plugin ab, mit `--tag` auch den Git-Tag.
- CONTRIBUTING: Regel für Versionen und Tags.

### Geändert
- Skill `belegen` 1.11.1 → 1.11.2: Regel 6 nennt für Reden aus Hamburg die Quelle, die Parlamentsdatenbank der
  Bürgerschaft. Der Abschnitt zum Prüfschein sagt jetzt, dass der ganze Antworttext zur Prüfung an den Server geht und was
  davon gespeichert wird.

### Berichtigt
- Das README sagte: „Der Antworttext bleibt beim Nutzer.“ Das war falsch. `pruefe_belege` schickt den ganzen Text zur
  Prüfung an unseren Server. Gespeichert werden Hash, Kennungen und Urteile, bei Abweichungen auch der abweichende Wert
  (bis 80 Zeichen, Zitate ausgenommen).
- Der Datenschutzabschnitt nennt jetzt auch den Ort der Verarbeitung und die Empfänger einzelner Angaben.
- SECURITY: Der Geltungsbereich nennt alle drei Skills.

## [1.11.1] – 2026-12-23

### Geändert
- Alle drei Skills beschreiben in ihrer Kopfzeile genauer, wann Claude sie von selbst lädt: Fragen auf Deutsch und
  Englisch zu Reden, namentlichen Abstimmungen, Drucksachen, Landtagen, Nationalrat, EU, Lobby und Wahlkreisen, mit
  Beispielfragen. Die Regeln bleiben gleich. `belegen` 1.11.1, `eu-verfahren-belegen` 1.4.1, `rede-belegen` 1.2.1.

## [1.11.0] – 2026-12-23

### Geändert
- Skill `belegen` 1.10.0 → 1.11.0: Beleg-Vertrag v30 mit dreiunddreißig Belegarten. Neu ist `eu-foerder` für
  EU-Förderfälle (Titel, Beschreibung, Laufzeit, förderfähige Gesamtkosten und EU-Anteil laut Quelle). Prozentwerte prüft
  `pruefe_belege` jetzt im Text der Kennung, die im selben Satz folgt. In gegliederten Antworten steht der Zustand als
  letzte Zeile des Abschnitts.
- Skill `eu-verfahren-belegen` 1.3.0 → 1.4.0: Die erste Überschrift nennt den amtlichen Titel mit Kennung, der Zustand
  steht je Abschnitt in einer eigenen Zeile, und jede Person bekommt für ihr Votum einen eigenen Satzteil mit eigener
  Kennung. Konsultationen tragen den Vermerk „belegt (ohne Kennung, ungeprüft)“. Die Linkliste folgt nach dem Prüflauf.
- README nennt alle zehn Werkzeuge des kostenlosen Kontos und alle drei Skills.

## [1.10.0] – 2026-12-18

### Geändert
- Alle Skills unterscheiden jetzt zwei Fälle: ParliamentOS hat zu einem Punkt keinen Bestand, oder das Werkzeug ist im
  eigenen Tarif nicht enthalten. Beides steht getrennt in der Antwort.
- Skill `eu-verfahren-belegen` 1.1.0 → 1.3.0: Ersatzwege für Tarife mit wenigen Werkzeugen. Mit `get_eu_vorgang` und
  `lebenslauf: true` kommen die 17 Pflichtpunkte als fertige, prüfbare Sätze mit Kennung und Linkliste; offene Punkte
  nennen den Suchaufruf. Neu geregelt: Überblick am Anfang, Kennzeichnung sinngemäßer Angaben, abschnittsweise Prüfung.
- Skill `rede-belegen` auf 1.2.0, Skill `belegen` 1.9.3 → 1.10.0.

## [1.9.3] – 2026-12-18

### Geändert
- Skill `belegen` 1.9.2 → 1.9.3: Beleg-Vertrag v28. Trägt ein Vorgang des Bundestags mehrere Beschlüsse, nennt der Satzteil
  den Gegenstand (Gesetz oder Vorlage, Entschließung, Änderungsantrag mit Drucksache) und den Tag; `pruefe_belege`
  vergleicht das Ergebnis mit genau diesem Beschluss.

## [1.9.2] – 2026-12-18

### Geändert
- Skill `eu-verfahren-belegen` 1.0.0 → 1.1.0: Checkliste mit 17 Pflichtpunkten für Dossiers, von der Konsultation über
  Ausschuss, Abstimmung, Trilog und Geltungsbeginn bis zur deutschen Umsetzung. Je Punkt nennt sie Aufruf und verlangten
  Inhalt; leere Punkte tragen den Suchweg. Dazu feste Auswahlregeln für Treffen, Reden und Änderungsanträge sowie eine
  Schlusskontrolle vor `pruefe_belege`.
- Skill `belegen` 1.9.1 → 1.9.2: Beleg-Vertrag v27 mit zweiunddreißig Belegarten, neu `ep-am` (Änderungsanträge in den
  Ausschüssen des Europäischen Parlaments) und `eu-komit` (Komitologie-Register); Reden aus zwölf deutschen Landtagen
  laufend aus den amtlichen Protokollen.
- Manifest nennt Dokumentation und Support-Adresse.

## [1.9.1] – 2026-12-07

### Geändert
- Skill `belegen` 1.9.0 → 1.9.1: Regel 6 nennt die Bestandsgrenze je Land. Reden der deutschen Landtage reichen je nach
  Land bis 2022 oder 2023, Reden der sechs österreichischen Landtage (Salzburg, Wien, Burgenland, Niederösterreich,
  Oberösterreich, Steiermark) bis 2026. Beleg-Vertrag v24: Wird eine Sitzung des Nationalrats neu eingelesen, löst die
  alte Kennung einer Rede über eine Alias-Tabelle weiter auf.

## [1.9.0] – 2026-11-23

### Geändert
- Skill `belegen` 1.8.1 → 1.9.0: Regel 4 erklärt die Salzburger Landtagsanfragen. `sbg-anf` belegt eine Anfrage
  (Titel, Wortlaut, Datum, Einbringer, Klub; Fundstelle einer Einzelfrage als `@von-bis`), `sbg-bea` je Abschnitt
  ihrer Beantwortung (Originaltext, Tag der Beantwortung, beantwortende Person ohne Amt und Grad). Protokollauszüge
  dringlicher Anfragen stehen je Redebeitrag (`…/r1`, `…/r2`) mit Sprecher und Sitzungstag. Beleg-Vertrag bleibt v23.

## [1.8.1] – 2026-11-23

### Hinzugefügt
- Skill `eu-verfahren-belegen` 1.0.0: führt durch ein EU-Gesetzgebungsverfahren und gibt jeder Station ihre Kennung,
  vom Kommissionsdokument bis zur Zuleitung an den Bundestag und zum Bundesrat.

### Geändert
- Skill `belegen` 1.6.6 → 1.8.1: Beleg-Vertrag v23 mit dreißig Belegarten. Neu seit v10: Fraktionsvoten aus
  namentlichen Abstimmungen (`bt-abst`) und Ergebnisse in Verbform (v11), Stationen von EU-Verfahren (`eu-verfahren`),
  Ressort und PDF-Prüfsumme an Drucksachen (v13), IFG-Dokumente des Landes Salzburg (`sbg-ifg`, v14), Landesbudget
  Salzburg mit Rundungsregel (`sbg-budget`, `sbg-budget-summe`, v15, v18, v19), Vorgänge im Landtag Brandenburg mit
  Partei je Person und Ort (`bb-vorgang`, v16, v20) samt Zählung je Typ (`kennzahl`, v21), eigene Dokumente einer
  Organisation (`org-dok`, v17, nicht amtlich), Abschnitte der Beantwortungen Salzburger Landtagsanfragen (`sbg-bea`,
  v22) und deren Redebeiträge je Sprecher und Sitzungstag (v23). Beispiel Landesbudget Salzburg.
- Plugin-Icon: Signet in Navy, wie überall bei ConsiliumOS.

## [1.6.6] – 2026-11-15

### Geändert
- Skill `belegen` 1.6.5 → 1.6.6: Beleg-Vertrag v10. Inhaltsdatum-Regel: Ein Termin im Fließtext („auf den
  1. Oktober 2027“), der wörtlich in der belegten Zeile steht, gilt als Inhalt der Quelle und wird nicht mit dem Datum
  der Rede oder Drucksache verglichen. Hinter „am“ und „vom“, an harten Angaben und in Tabellen wird weiter verglichen.
- Skill `rede-belegen` 1.1.0: Die Rede bekommt einen eigenen Prüfschein. Eine Prüffassung mit Kennung hinter jedem
  Zitat und jeder harten Angabe läuft durch `pruefe_belege`; Aussagen ohne Kennung werden umformuliert oder gestrichen.
  Die Sprechfassung ist die freigegebene Prüffassung ohne Kennungen. Ohne Prüfschein steht die Rede als
  „Entwurf, ungeprüft“ da.

## [1.6.5] – 2026-11-15

### Hinzugefügt
- Skill `rede-belegen`: Reden, Bilanzen und Dossiers mit Belegen. Klärt Redner und Redezeit, fragt alle Belegarten ab
  (Reden, Drucksachen und Vorgänge, namentliche Abstimmungen, Profil, Interessenverbindungen, Meldungen), prüft mit
  `pruefe_belege` und schneidet die Rede am gemessenen Sprechtempo zu.
- Wächter bei jedem Push und Pull Request: Plugin und Marktplatz (`claude plugin validate --strict`), Geheimnisse
  (eigene Muster und gitleaks über die ganze Historie), interne Spuren, Links auf consiliumos.io.
- SECURITY.md, CONTRIBUTING.md, Issue-Vorlagen (Fehler, Frage, Datenbefund), CODEOWNERS.
- README mit geprüftem Beispiel und Prüfschein, Abschnitt zu Datenschutz, englische Fassung.

### Geändert
- Skill `belegen` 1.6.0 → 1.6.5: Beleg-Vertrag v9 mit dreiundzwanzig Belegarten, darunter Latenz Brüssel–Berlin
  (`eu-kom`, `bt-vpos`, `kennzahl`) und EU-Rechtsakte (`eu-rechtsakt`); neue Regel 8 „Befund melden“ mit `melde_befund`.

### Behoben
- Datenschutz-Link im Plugin zeigt auf https://consiliumos.io/privacy.
- Installationsbefehl in der Plugin-README: `/plugin marketplace add …`, dann `/plugin install parliamentos@parliamentos-skills`.
- Kontingent des kostenlosen Kontos vollständig genannt: 100 Aufrufe und 20 Prüfscheine im Monat.

## [1.6.0] – 2026-11-11

### Hinzugefügt
- Erste Fassung: Plugin `parliamentos` mit Skill `belegen` (Beleg-Vertrag v4) und Connector zu ParliamentOS.

---
name: eu-verfahren-belegen
version: 1.4.3
description: Belegt den Lebenslauf eines EU-Gesetzgebungsverfahrens mit amtlichen Zeilen aus ParliamentOS, Station für Station vom Kommissionsdokument über EWSA und AdR, Ausschuss, Abstimmung und angenommenen Text bis zur Zuleitung an den Bundestag, und prüft die fertige Antwort mit verify_belege. Use when a user asks, in German or English, how an EU regulation or directive came about, where an EU procedure stands, who voted how on it in the European Parliament, whom the rapporteur met, when the Bundestag received an EU proposal, or wants a verifiable timeline or dossier of an EU procedure. Typical questions are „Wie ist die Verordnung … entstanden?“, „Wo steht die Richtlinie …?“, „Wer hat Einfluss auf das EU-Gesetz … genommen?“, „Erstelle ein Dossier zum Verfahren 2022/0396(COD)“.
---

# EU-Verfahren belegen mit ParliamentOS

Dieser Skill führt durch ein EU-Verfahren und gibt jeder Station ihre Beleg-Kennung. Er baut auf dem Skill `belegen`
auf: Dessen Regeln zu Format, Links und Prüfschein gelten hier unverändert.

Für Dokumente, die den Zitat-Validator durchlaufen, gilt:
jede Belegstelle maschinell gegen amtliche Zeilen geprüft, deterministisch, ohne Sprachmodell im Prüfpfad.
Der Prüfschein deckt die Belegstellen ab (Kennung und amtliche Zeile). Vollständigkeit und Wertung der Antwort
liegen bei der Autorin oder dem Autor.

## Ablauf

1. **Werkzeuge feststellen.** Die Werkzeugliste der Verbindung durchgehen, auch Werkzeuge, die erst nachgeladen werden.
   Fehlt ein Werkzeug der Checkliste, gilt für seine Punkte der Abschnitt „Fehlende Werkzeuge“; alle anderen Punkte
   laufen wie beschrieben.

2. **Verfahren klären.** `get_eu_vorgang` mit dem Aktenzeichen aufrufen (`reference: "2022/0396(COD)"`), ohne
   Aktenzeichen mit `topic`. Liefert die Suche mehrere Verfahren, nennt die Antwort die Treffer und fragt, welches
   gemeint ist. Der Einzeltreffer trägt den Block „Stationen mit Beleg“.

3. **Stationen übernehmen.** Je Station mit Bestand ein Satz. Kennungen stehen unverändert am Ende der Aussage, die sie
   stützen:

   | Station | Kennung | Was die Zeile trägt |
   |---|---|---|
   | Kommissionsdokument | `eu-kom` | Datum der Annahme durch die Kommission |
   | EWSA und AdR | `eu-stn` | Datum, Berichterstatter, Wortlaut der Stellungnahme |
   | Ablauf im Parlament | `eu-verfahren` | Tage der Ereignisse, Verfahrensnummer |
   | Angenommene Texte | `eu-ta` | Datum, TA-Nummer, Wortlaut |
   | Hauptabstimmungen | `ep-abst` | Datum, Stimmenzahlen, Ergebnis |
   | Votum einzelner Abgeordneter | `ep-stimme` | Datum, Name, Fraktion, Votum |
   | Zuleitung an den Bundestag | `bt-vpos` | Datum der Zuleitung |
   | Erste Unterrichtung des Bundesrats | `bt-vpos` | Datum der Unterrichtung |
   | Weitere Schritte von Bundestag und Bundesrat | ohne Kennung | Datum und Art laut DIP, in der Antwort als ungeprüft kennzeichnen |
   | Treffen mit Interessenvertretern | `ep-treffen` | Datum, Abgeordnete, Organisationen |
   | Rechtsakt | `eu-rechtsakt` | Datum, CELEX, Rechtsaktnummer, Wortlaut |

4. **Vertiefen, wo die Frage es verlangt.**
   - Wortlaut einer Stellungnahme: `search_eu_ausschuss_stellungnahmen`
   - Wortlaut eines angenommenen Textes: `search_eu_angenommene_texte`
   - Positionen der Fraktionen: `get_eu_positionsmatrix`
   - Votum einzelner Abgeordneter: `get_mep_vote`
   - Treffen der Berichterstatter: `get_legislative_footprint`
   - Abstand zwischen Kommission und Bundestag: `get_bruessel_berlin_latenz`
   - Rechtsakt, Änderungen und Berichtigungen: `get_richtlinien_historie` mit CELEX oder Titel
   - Wortlaut für ein Zitat: `get_beleg` mit der Kennung

5. **Pflichtkern holen, dann die Checkliste abarbeiten.** Für ein Dossier oder die Frage nach der Entstehung gilt der
   Abschnitt „Pflichtkern und Vertiefung“ und danach jeder Punkt der „Checkliste für Dossiers“. Eine Einzelfrage („Wann
   wurde abgestimmt?“) braucht nur ihre Station.

6. **Lücken benennen.** Eine Station, die gesucht und leer geblieben ist, heißt in der Antwort „kein Bestand in
   ParliamentOS“ mit dem Suchweg (Werkzeug und Suchwort). Eine Station, deren Werkzeug fehlt, heißt „in diesem Zugang
   nicht verfügbar“. In beiden Fällen entfällt die Aussage zu dieser Station. Die Grenzen des Bestands gehören in die Antwort, wenn
   sie das Verfahren berühren: Abstimmungen des Parlaments liegen ab 07/2019 vor, Reden ab 09/2021. Beratungen und
   Voten im Rat der EU haben keinen Bestand in ParliamentOS. Fehlt der Rechtsakt in den Stationen, führt
   `get_richtlinien_historie` über CELEX oder Titel zu ihm.

7. **Schlusskontrolle, dann prüfen.** Zuerst die Schlusskontrolle unten. Danach die fertige Antwort mit `verify_belege`
   prüfen, bei „gesperrt“ die genannten Stellen korrigieren und einmal erneut prüfen. Die Fußzeile des Prüfscheins
   steht unverändert als letzte Zeile unter dem Text. Geprüft wird der Text bis einschließlich „Lücken“. Die Linkliste gehört
   nicht in den Prüflauf; sie kommt danach zwischen Text und Fußzeile.
   Passt der Text nicht in einen Aufruf, wird er an den Überschriften in Abschnitte geteilt. Jeder Abschnitt zählt für
   sich: ein Prüflauf, nach „gesperrt“ ein zweiter nur für diesen Abschnitt. Jeder Abschnitt schließt mit der
   unveränderten Fußzeile seines eigenen freigegebenen Prüfscheins; eine zusammengerechnete Fußzeile gibt es nicht. Als Zahl der
   Prüfläufe gilt die Zahl aller Aufrufe von `verify_belege`.

## Pflichtkern und Vertiefung

**Pflichtkern.** `get_eu_vorgang` mit `reference` und `lebenslauf: true` aufrufen. Die Antwort trägt zu den 17 Punkten der
Checkliste fertige Sätze, je Punkt einen Zustand und die Auswahlregeln. So wird sie verwendet:

1. Jeden Satz mit seiner Kennung wörtlich und vollzählig übernehmen, unter der Nummer und in der Reihenfolge der Antwort.
   Kein Satz entfällt, keine Kennung wird gegen eine andere Belegart getauscht.
2. Ergänzungen stehen als eigene Sätze dahinter, jede mit der Kennung ihrer Zeile. Zwingend sind die mit „selbst ergänzen“
   gekennzeichneten Punkte und jeder Hinweis, der einen Aufruf nennt: Konsultation, Kernforderungen des Bundesrats,
   Kernaussagen der Stellungnahmen und Reden, Verbleib der Anträge, Tag der Trilog-Einigung, Inhaltsvergleich, Daten der
   Berichtigungen, Entwürfe im Komitologie-Register. Hinweise selbst sind Arbeitsanweisungen und gehören nicht ins Dossier.
3. Zustände auflösen: „nicht gefunden, bitte suchen“ sagt nur, dass der feste Weg des Lebenslaufs nichts fand, und steht nie
   im Dossier. Den Suchaufruf aus dem Hinweis ausführen, bei leerem Ergebnis einen zweiten Suchweg mit deutschem Stichwort.
   Mit Treffer ist der Punkt „belegt“, nach zwei leeren Suchen „leer“ mit beiden Suchwegen. Kandidaten aus Punkt 3 und ihre
   Reden in Punkt 17 stehen ohne Klammern; vor der Aufnahme mit `get_beleg` auf ihren Bezug prüfen, dann in Klammern zitieren. „Noch nicht erreicht“ heißt „entfällt (laufend)“. Bei „Abruf
   fehlgeschlagen“ den Aufruf wiederholen; bleibt der Zustand, den Punkt nach der Tabelle unten selbst abfragen.
4. Zählungen aus den Hinweisen (Anträge, Treffen, Berichtigungen) als Zählung des Bestands ohne Kennung kennzeichnen.

**Freie Vertiefung.** Was darüber hinausgeht (Lobbyregister, weitere Anträge, Stimmen oder Reden, Nebenabstimmungen),
steht gesammelt in einem Abschnitt „Vertiefung“ nach Punkt 17. So bleibt der Pflichtkern in jedem Lauf gleich.

**Erste Überschrift.** Die erste Überschrift nennt den amtlichen Titel des Rechtsakts aus eu-rechtsakt bis zum ersten Komma nach dem Gegenstand, ohne „zur Änderung …“ und „zur Aufhebung …“, z. B. „Verordnung (EU) 2025/40 über Verpackungen und Verpackungsabfälle“; bei einem laufenden Verfahren den Titel des Kommissionsvorschlags aus eu-kom. Hinter dem Titel steht die Kennung der Zeile, die ihn trägt. Überschriften wie „Dossier mit …“ oder „Dossier: Die EU-…verordnung“ entfallen.

**Überblick.** Vor Punkt 1 darf ein Überblick von höchstens fünf Sätzen stehen. Er fasst nur zusammen, was in den 17 Punkten
steht, und jede Sachaussage trägt dort dieselbe Kennung wie unten. Neue Tatsachen und neue Kennungen gehören in die Punkte.

**Ohne Lebenslauf.** Fehlt `get_eu_vorgang`, kennt es den Parameter nicht oder trägt die Antwort keinen Lebenslauf, entsteht
derselbe Pflichtkern von Hand, soweit die Werkzeuge reichen („Fehlende Werkzeuge“): Tabelle und feste Auswahlregeln
unten, je Station mit der dort genannten Belegart.

## Checkliste für Dossiers

Jeder Punkt endet in genau einem von fünf Zuständen:

- **belegt:** Aussage mit Kennung. Einzige Ausnahme ist Punkt 1: Für Konsultationen gibt es keine Kennung, dort steht „belegt
  (ohne Kennung, ungeprüft)“.
- **leer:** „kein Bestand in ParliamentOS“ mit Suchweg, etwa „(search_eu_ausschuss_stellungnahmen mit Verfahrensnummer
  und Stichwort)“. Das Wort „Verfahrensnummer“ genügt: Die Nummer selbst ist eine harte Angabe und sperrt in einem Absatz
  ohne Kennung.
  Nur nach einer Suche mit dem Werkzeug des Punktes, die ohne Treffer endete.
- **nicht verfügbar:** „in diesem Zugang nicht verfügbar“ mit dem Namen des fehlenden Werkzeugs. Es wurde nicht gesucht;
  ob ParliamentOS dazu Bestand führt, bleibt offen.
- **fehlgeschlagen:** „Abruf fehlgeschlagen“ mit Werkzeug und Grund (Zeitlimit, Serverfehler, Kontingent aufgebraucht).
- **entfällt:** mit einem Wort Begründung, etwa „laufend“ (noch kein Rechtsakt), „Verordnung“ (keine Umsetzung nötig) oder
  „zurückgezogen“.

Ist nur ein Teil des Punktes gedeckt, gilt er als belegt, und der fehlende Teil steht mit seinem Zustand unter „Lücken“.
Der Zustand steht als letzte Zeile des Abschnitts in der Form „Zustand: …“, als eigener Absatz aus genau diesem einen Satz.

| Nr. | Pflichtpunkt | Aufruf | Im Dossier steht |
|---|---|---|---|
| 1 | Konsultation | `search_eu_konsultationen` mit deutschem Titel, danach mit englischem Stichwort, `status: "ALL"`, `include_feedback: true` | Zeitraum, Zahl der Beiträge; ohne Kennung. Zustand mit Treffer: „belegt (ohne Kennung, ungeprüft)“, nach zwei leeren Suchen „leer“ |
| 2 | Vorschlag der Kommission | `get_eu_vorgang` mit `reference` | Datum der Annahme (`eu-kom`) |
| 3 | Bundestag zum Vorschlag | `get_eu_vorgang`; `search_drucksachen` mit `"JJJJ/NNNN" OR "KOM(JJJJ) NNN"` und dem Stichwort | Zuleitung (`bt-vpos`), Überweisungsdrucksache mit Ausschüssen (`ds`), je Antrag die Drucksache (`ds`) und das Ergebnis (`bt-vorgang`) |
| 4 | Bundesrat zum Vorschlag | `search_drucksachen` mit deutschem Titel: Vorlage N/JJ, Empfehlungen N/1/JJ, Beschluss N/JJ(B) | Zuleitung (`bt-vpos`), je Drucksache Nummer und Datum, Kernforderung des Beschlusses (`ds`) |
| 5 | EWSA und AdR | `search_eu_ausschuss_stellungnahmen` mit `procedure` | je Gremium Datum und Kernaussage (`eu-stn`) |
| 6 | Ausschüsse des Parlaments | `get_eu_vorgang` | federführender Ausschuss, Berichterstattung, Schattenberichterstattung, mitberatende Ausschüsse, Tag der Ausschussabstimmung (`eu-verfahren`) |
| 7 | Änderungsanträge im Ausschuss | `get_eu_vorgang` mit `amendments: true`, `amendment_query` je Kernregelung | Zahl der Anträge und je Artikel der Auswahlregel zwei Anträge verschiedener Einreicher (`ep-am`; die Zeile nennt Namen, keine Fraktion). Verbleib: ob der angenommene Text (`eu-ta`) den Inhalt enthält; das Ergebnis des einzelnen Antrags hat keinen Bestand |
| 8 | Abstimmungen im Plenum | `get_eu_vorgang`, `get_beleg` für `ep-abst`, `get_mep_vote` | je Hauptabstimmung Datum, Ja : Nein : Enthaltung (`ep-abst`), angenommener Text (`eu-ta`), Einzelstimmen nach der Regel unten (`ep-stimme`) |
| 9 | Trilog-Einigung | `get_beleg` für `eu-verfahren`; Ersatzweg `search_drucksachen` nach der Regel unten | Tag der Billigung im Ausschuss, und getrennt davon der Tag der Einigung, sofern eine Drucksache ihn nennt (`ds`) |
| 10 | Beschluss des Rates | `get_beleg` für `eu-rechtsakt`: Fußnote zum Standpunkt des Parlaments, meist direkt nach den Unterschriften | Datum des Ratsbeschlusses (`eu-rechtsakt`); Voten der Staaten: kein Bestand |
| 11 | Unterzeichnung und Amtsblatt | `get_beleg` für `eu-verfahren` | beide Daten |
| 12 | Inkrafttreten und Geltung | Schlussartikel des Rechtsakts mit `get_beleg` und `ab_zeichen`, gemessen bei 82 bis 96 % der Textlänge | taggenau Inkrafttreten, Geltungsbeginn, jeder abweichende Termin des Schlussartikels; bei Richtlinien die Umsetzungsfrist |
| 13 | Inhaltsvergleich | `get_beleg` mit `ab_zeichen` je Fassung. Vorschlag: Bundesratsdrucksache aus Nr. 4 oder Entwurfsspalte der Anträge aus Nr. 7; Parlament: `eu-ta`; Endfassung: `eu-rechtsakt` | Tabelle Kommission, Parlament, Endfassung für die Kernregelungen, jede Zelle mit Kennung |
| 14 | Berichtigungen und Folgerecht | `get_richtlinien_historie` mit `celex`, `limit: 40`; `search_eu_komitologie` mit `celex` | Zahl der Berichtigungen mit erstem und letztem Datum, Änderungen, Folgerechtsakte (`eu-rechtsakt`), Entwürfe im Ausschuss (`eu-komit`) |
| 15 | Deutsche Umsetzung oder Anpassung | `search_drucksachen` mit deutschem Stichwort und `datum_von` ab Rechtsakt, danach `get_beleg` für `bt-vorgang` | jede Stufe mit Nummer und Datum: Entwurf, erster Durchgang im Bundesrat, Beschlussempfehlung, Beschluss des Bundestags, zweiter Durchgang, Verkündung (`ds`, `bt-vorgang`) |
| 16 | Treffen mit Interessenvertretern | `get_eu_vorgang` für die Gesamtzahl; `get_legislative_footprint` mit `procedure`, `capacity`, `date_to`, `limit` | Gesamtzahl, Auswahl nach der Regel unten, Auswahlregel im Text (`ep-treffen`) |
| 17 | Reden | `search_eu_speeches` und `search_speeches` mit Stichwort und dem Tag der Debatte als `date_from` und `date_to` | je Fraktion eine Rede in Parlament und Bundestag (`eu-rede`, `bt-rede`); Fraktionen ohne Treffer namentlich nennen |

**Feste Auswahlregeln,** damit zwei Läufe dieselben Zeilen wählen. Der Lebenslauf wendet sie bereits an; von Hand gelten
sie genauso, für alle Fraktionen gleich:

- **Änderungsanträge:** nur der federführende Ausschuss. Die vier Artikel mit den meisten Anträgen, ohne den Artikel
  „Begriffsbestimmungen“; je Artikel die Stelle mit den meisten Anträgen; dort zwei Anträge verschiedener erster
  Einreicher. Es gewinnt die bisher am seltensten vertretene Fraktion, danach die niedrigste Antragsnummer.
- **Kernregelungen für den Inhaltsvergleich:** die in der Frage genannten; sonst dieselben vier Artikel. Artikelnummern
  verschieben sich zwischen den Fassungen; deshalb nach dem Gegenstand zuordnen. Ohne Anträge im Bestand: die ersten vier
  Artikel der Endfassung mit einer Zahlenvorgabe, einem Verbot, einer Pflicht oder einer Ausnahme, die sich gegenüber dem
  Vorschlag geändert hat.
- **Einzelstimmen:** Berichterstattung und jede Schattenberichterstattung in der letzten Hauptabstimmung; gibt es an diesem
  Tag mehrere, zählt die mit den meisten Ja-Stimmen.
- **Trilog-Einigung:** Nennt der Ablauf den Tag der Verhandlung, gilt er. Sonst `search_drucksachen` mit deutschem
  Stichwort und „Trilog“, `datum_von` ist der Tag der ersten Plenarabstimmung, `datum_bis` liegt zwölf Monate später. Es zählt
  die früheste Drucksache, die den Tag taggenau nennt (`ds`), im Zitat. Nennt keine den Tag: „kein Bestand in ParliamentOS“.
- **Treffen:** `capacity: "rapporteur"`, die fünf letzten bis zur Annahme im Ausschuss und die fünf letzten danach bis zur
  ersten Plenarabstimmung, beide nur von der federführenden Berichterstattung aus Nr. 6 (die Rolle enthält auch die
  Berichterstattung mitberatender Ausschüsse); dazu je Schattenberichterstattung und je Berichterstattung eines
  mitberatenden Ausschusses das letzte bis zur ersten Plenarabstimmung, ohne Treffen der Satz „kein Treffen im Bestand“. Die Trefferzahl im Kopf von
  `get_legislative_footprint` zählt nur die gezeigten Treffen.
- **Reden im Parlament:** die Debatte mit den meisten Beiträgen; dort je Fraktion zuerst die Berichterstattung oder
  Schattenberichterstattung, sonst die erste Rede. Dazu die erste Rede der Berichterstattung im ganzen Verfahren und je
  Person eine Rede in amtlicher Funktion (Stellungnahmen, Kommission, Rat). Der Filter
  `fraktion` lässt Reden aus; deshalb die Debatte ohne ihn abrufen.
- **Reden im Bundestag:** jede Beratung eines Antrags aus Nr. 3 und des Gesetzes aus Nr. 15, je Beratung und Fraktion die
  erste Rede.

**Ergebnisse aus der Vorgangszeile lesen.** Für „angenommen“, „abgelehnt“, „in Ausschussfassung“, „Entschließung“ oder
„erledigt“ immer `get_beleg` mit der Kennung `bt-vorgang` aufrufen und den Wortlaut des Beratungsschritts übernehmen. Die
Kennung steht in der Zeile „Vorgang“ jeder Drucksache. Die Ergebniszeile einer Drucksache kann nur einen von mehreren
Beschlüssen desselben Tages nennen, etwa die Entschließung neben dem Gesetz.

## Fehlende Werkzeuge

Ein Werkzeug fehlt, wenn es nicht in der Werkzeugliste steht oder sein Aufruf meldet, dass es nicht zum Konto gehört oder
einen höheren Tarif verlangt. Den Ersatz liefern ausschließlich Werkzeuge von ParliamentOS; Websuche und eigenes Wissen
füllen keinen Punkt.

Ohne `get_eu_vorgang` öffnet `get_beleg` einzelne Stationen direkt. Die Kennung entsteht aus der amtlichen Nummer, sobald
diese in der Frage oder in einer abgerufenen Zeile steht:

| Amtliche Nummer | Kennung für `get_beleg` | Deckt |
|---|---|---|
| Verfahren 2022/0396(COD) | `eu-verfahren:2022-0396` | Nr. 6, 8, 9 und 11: die Tage der Ereignisse |
| KOM(2022) 677, etwa aus dem Titel der Drucksache | `eu-kom:COM_2022_0677` | Nr. 2 |
| P9_TA(2024)0318 | `eu-ta:TA-9-2024-0318` | Nr. 8 und 13: Datum und Wortlaut |
| Verordnung (EU) 2025/40, Richtlinie mit L | `eu-rechtsakt:32025R0040` | Nr. 10, 12 und 13 |

- Ohne `search_eu_speeches` liefert `search` Reden des EU-Parlaments (Nr. 17). Es zeigt nur wenige Treffer: Eine Fraktion
  ohne Treffer heißt dann „nicht verfügbar“. Die Eröffnung der Debatte nennt oft Ausschuss und Berichterstattung (Nr. 6).
- Stimmenzahlen im Plenum (Nr. 8) und die Punkte 1, 5, 7, 14 und 16 haben keinen Ersatzweg: Fehlt ihr Werkzeug, sind sie
  „nicht verfügbar“. Das gilt auch nach einem Versuch mit `search`, denn `search` durchsucht nur Reden und Drucksachen.
- Nennt eine abgerufene Zeile einen Teil davon, etwa der angenommene Text das Datum der EWSA-Stellungnahme, steht dieser
  Teil mit ihrer Kennung; der Rest bleibt „nicht verfügbar“.
- Findet `get_beleg` eine so gebildete Kennung nicht, ist der Punkt „nicht verfügbar“. Als Suche im Bestand zählt das nicht.

## Schlusskontrolle

Vor `verify_belege` abhaken; was offen ist, wird nachgeholt:

1. Jede Nummer 1 bis 17 trägt genau einen der fünf Zustände, jeder außer „belegt“ mit Suchweg, Werkzeug oder Grund.
2. Jeder Satz des Lebenslaufs steht mit seiner Kennung im Dossier.
3. Jede leere Station wurde mit mindestens zwei Suchwegen abgefragt (Aktenzeichen und deutsches Stichwort). „Kein Bestand“
   steht nirgends, wo das Werkzeug fehlte oder der Abruf scheiterte.
4. Jedes Ergebnis einer Beratung im Bundestag stammt aus der Zeile `bt-vorgang`.
5. Am Ende des Dossiers steht ein kurzer Abschnitt „Lücken“ mit allen Punkten, die leer, nicht verfügbar oder
   fehlgeschlagen sind oder entfallen. Sind Punkte nicht verfügbar, schließt er mit einem sachlichen Satz: „Wegen des Zugangs
   offen: Punkte …; dazu wurde nicht gesucht.“ Hinweise auf Tarife, Preise oder Käufe gehören nicht ins Dossier.

## Schreibregeln für die Stationen

- **Ein Datum vor seine Kennung.** Der Prüfer vergleicht ein Datum mit der Zeile der ersten Kennung, die danach steht.
  Nennt ein Satz zwei Stationen, steht jede Kennung direkt hinter ihrem Teil.
- **`eu-verfahren` trägt nur Ereignistage.** Jedes Datum vor dieser Kennung muss ein Ereignistag des Verfahrens sein;
  ein Tag aus einer anderen Quelle gehört hinter die Kennung dieser Quelle. Geprüft wird der Tag: Welches Ereignis an
  diesem Tag lag, übernimmt die Antwort wörtlich aus der Zeile von `get_eu_vorgang`.
- **Die Verfahrensnummer** (`2022/0396(COD)`) ist eine harte Angabe. Sie braucht im selben Absatz eine Kennung
  `eu-verfahren`, `ep-abst` oder `ep-stimme`, deren Zeile sie trägt.
- **Stimmenzahlen** stehen vor `ep-abst`, das Votum einer Person vor `ep-stimme`. Je Person ein eigener Satzteil mit eigener
  Kennung: „A stimmte am … mit Ja [[…]], B stimmte am … mit Ja [[…]]“. Mehrere Namen vor einem gemeinsamen „stimmten mit
  Ja“ sperrt der Prüfer (`votum_nicht_lesbar`).
- **Links.** Der Aufruf mit `lebenslauf: true` endet mit einer Linkliste zu seinen Kennungen; sie kommt unverändert in die
  Belegliste. Der Block „Stationen mit Beleg“ nennt die Kennungen. Den Original-Link jeder Kennung liefert `get_beleg`;
  die Belegliste am Ende übernimmt ihn von dort, und eine Kennung ohne abgerufenen Link trägt nur die Beleg-Seite.
- **Inhaltsangaben ohne Zitat.** Bei einer Zusammenfassung in eigenen Worten bestätigt der Prüfer die Kennung und, wo genannt,
  Datum, Person und Zahlen; ob die Zusammenfassung den Inhalt trifft, prüft er nicht. Tragende Inhalte stehen deshalb als
  kurzes wörtliches Zitat vor der Kennung. Wo zusammengefasst wird, beginnt der Satz mit „Sinngemäß:“, und der Abschnitt
  „Lücken“ schließt mit dem Satz: „Mit ‚Sinngemäß‘ eingeleitete Sätze sind Zusammenfassungen; geprüft ist dort die Kennung,
  der Inhalt steht in der verlinkten Zeile.“
- **Treffen auf Mitarbeiterebene.** Führt die Zeile das Treffen als Mitarbeiterebene, nennt der Satz das Büro: „Das Büro von …
  (Mitarbeiterebene) traf am …“. Auch der Überblick spricht dann vom Büro.
- **Fassungen im Inhaltsvergleich.** Ein angenommener Text ohne Artikel ist ein Beschlusstext und keine Spalte der Tabelle.
- **Wertungen** („früh“, „umstritten“, „knapp“) tragen keine Kennung und bleiben als Einordnung der Antwort erkennbar.

## Beispiel (Verpackungsverordnung, gemessen 17.11.2026)

> Die Kommission nahm den Vorschlag am 30.11.2022 an [[beleg:eu-kom:COM_2022_0677]]. Das Parlament überwies ihn am
> 13.03.2023 an den Ausschuss [[beleg:eu-verfahren:2022-0396]], der Ausschuss nahm seinen Bericht am 24.10.2023 an
> [[beleg:eu-verfahren:2022-0396]]. Das Verfahren 2022/0396(COD) wurde am 22.01.2025 im Amtsblatt veröffentlicht
> [[beleg:eu-verfahren:2022-0396]].
>
> Stellungnahme des AdR: kein Bestand in ParliamentOS (search_eu_ausschuss_stellungnahmen mit
> Verfahrensnummer und Stichwort Verpackungen).
>
> Belege:
> [[beleg:eu-kom:COM_2022_0677]] Beleg: https://consiliumos.io/beleg/eu-kom/COM_2022_0677, Original: Link aus get_beleg
> [[beleg:eu-verfahren:2022-0396]] Beleg: https://consiliumos.io/beleg/eu-verfahren/2022-0396, Original: Link aus get_beleg

Beim Aufruf von verify_belege das Feld regeln auf skill-eu-verfahren-belegen@1.4.3 setzen; der Wert aus dem Skill `belegen` entfällt dann. Führt die Verbindung noch die früheren Namen pruefe_belege und melde_befund, sind dieselben Werkzeuge gemeint.

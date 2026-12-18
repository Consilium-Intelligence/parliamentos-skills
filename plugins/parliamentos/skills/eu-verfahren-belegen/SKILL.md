---
name: eu-verfahren-belegen
version: 1.1.0
description: Belegt den Lebenslauf eines EU-Gesetzgebungsverfahrens mit amtlichen Zeilen aus ParliamentOS, Station für Station vom Kommissionsdokument über EWSA und AdR, Ausschuss, Abstimmung und angenommenen Text bis zur Zuleitung an den Bundestag, und prüft die fertige Antwort mit pruefe_belege. Use when a user asks how an EU regulation or directive came about, where an EU procedure stands, who voted how in the European Parliament, when the Bundestag received an EU proposal, or wants a verifiable timeline or dossier of an EU procedure.
---

# EU-Verfahren belegen mit ParliamentOS

Dieser Skill führt durch ein EU-Verfahren und gibt jeder Station ihre Beleg-Kennung. Er baut auf dem Skill `belegen`
auf: Dessen Regeln zu Format, Links und Prüfschein gelten hier unverändert.

Für Dokumente, die den Zitat-Validator durchlaufen, gilt:
jede Belegstelle maschinell gegen amtliche Zeilen geprüft, deterministisch, ohne Sprachmodell im Prüfpfad.
Der Prüfschein deckt die Belegstellen ab (Kennung und amtliche Zeile). Vollständigkeit und Wertung der Antwort
liegen bei der Autorin oder dem Autor.

## Ablauf

1. **Verfahren klären.** `get_eu_vorgang` mit dem Aktenzeichen aufrufen (`reference: "2022/0396(COD)"`), ohne
   Aktenzeichen mit `topic`. Liefert die Suche mehrere Verfahren, nennt die Antwort die Treffer und fragt, welches
   gemeint ist. Der Einzeltreffer trägt den Block „Stationen mit Beleg“.

2. **Stationen übernehmen.** Je Station mit Bestand ein Satz. Kennungen stehen unverändert am Ende der Aussage, die sie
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

3. **Vertiefen, wo die Frage es verlangt.**
   - Wortlaut einer Stellungnahme: `search_eu_ausschuss_stellungnahmen`
   - Wortlaut eines angenommenen Textes: `search_eu_angenommene_texte`
   - Positionen der Fraktionen: `get_eu_positionsmatrix`
   - Votum einzelner Abgeordneter: `get_mep_vote`
   - Treffen der Berichterstatter: `get_legislative_footprint`
   - Abstand zwischen Kommission und Bundestag: `get_bruessel_berlin_latenz`
   - Rechtsakt, Änderungen und Berichtigungen: `get_richtlinien_historie` mit CELEX oder Titel
   - Wortlaut für ein Zitat: `get_beleg` mit der Kennung

4. **Checkliste abarbeiten.** Für ein Dossier oder die Frage nach der Entstehung gilt jeder Pflichtpunkt im Abschnitt
   „Checkliste für Dossiers“. Eine Einzelfrage („Wann wurde abgestimmt?“) braucht nur ihre Station.

5. **Lücken benennen.** Eine Station ohne Zeile heißt in der Antwort „kein Bestand in ParliamentOS“ mit dem Suchweg
   (Werkzeug und Suchwort); die Aussage zu dieser Station entfällt. Die Grenzen des Bestands gehören in die Antwort, wenn
   sie das Verfahren berühren: Abstimmungen des Parlaments liegen ab 07/2019 vor, Reden ab 09/2021. Beratungen und
   Voten im Rat der EU haben keinen Bestand in ParliamentOS. Fehlt der Rechtsakt in den Stationen, führt
   `get_richtlinien_historie` über CELEX oder Titel zu ihm.

6. **Schlusskontrolle, dann prüfen.** Zuerst die Schlusskontrolle unten. Danach die fertige Antwort mit `pruefe_belege`
   prüfen, bei „gesperrt“ die genannten Stellen korrigieren und einmal erneut prüfen. Die Fußzeile des Prüfscheins
   steht unverändert als letzte Zeile unter dem Text.

## Checkliste für Dossiers

Jeder Punkt endet in genau einem von drei Zuständen:

- **belegt:** Aussage mit Kennung.
- **leer:** „kein Bestand in ParliamentOS“ mit Suchweg, etwa „(search_eu_ausschuss_stellungnahmen, 2025/0363(COD))“.
- **entfällt:** mit einem Wort Begründung, etwa „laufend“ (noch kein Rechtsakt), „Verordnung“ (keine Umsetzung nötig) oder
  „zurückgezogen“.

| Nr. | Pflichtpunkt | Aufruf | Im Dossier steht |
|---|---|---|---|
| 1 | Konsultation | `search_eu_konsultationen` mit deutschem Titel, danach mit englischem Stichwort, `status: "ALL"`, `include_feedback: true` | Zeitraum, Zahl der Beiträge; ohne Kennung, daher als ungeprüft kennzeichnen |
| 2 | Vorschlag der Kommission | `get_eu_vorgang` mit `reference` | Datum der Annahme (`eu-kom`) |
| 3 | Bundestag zum Vorschlag | `get_eu_vorgang`; `search_drucksachen` mit `"JJJJ/NNNN" OR "KOM(JJJJ) NNN"` und dem Stichwort | Zuleitung oder Überweisung (`bt-vpos`), Ausschüsse laut Drucksache, Anträge mit Ergebnis (`bt-vorgang`) |
| 4 | Bundesrat zum Vorschlag | `search_drucksachen` mit deutschem Titel: Vorlage N/JJ, Empfehlungen N/1/JJ, Beschluss N/JJ(B) | Datum und Kernforderung des Beschlusses (`ds`) |
| 5 | EWSA und AdR | `search_eu_ausschuss_stellungnahmen` mit `procedure` | je Gremium Datum und Kernaussage (`eu-stn`) |
| 6 | Ausschüsse des Parlaments | `get_eu_vorgang` | federführender Ausschuss, Berichterstattung, mitberatende Ausschüsse, Tag der Ausschussabstimmung (`eu-verfahren`) |
| 7 | Änderungsanträge im Ausschuss | `get_eu_vorgang` mit `amendments: true`, `amendment_query` je Kernregelung | Zahl der Anträge und je Kernregelung zwei Anträge verschiedener Einreicher (`ep-am`; die Zeile nennt Namen, keine Fraktion). Verbleib: ob der angenommene Text (`eu-ta`) den Inhalt enthält; das Ergebnis des einzelnen Antrags hat keinen Bestand |
| 8 | Abstimmungen im Plenum | `get_eu_vorgang`, `get_beleg` für `ep-abst` | je Lesung Datum, Ja : Nein : Enthaltung (`ep-abst`), angenommener Text (`eu-ta`) |
| 9 | Trilog-Einigung | `get_beleg` für `eu-verfahren`; `search_drucksachen` mit Stichwort und „Trilog“, `datum_von` ab dem Parlamentsstandpunkt; Antworten der Bundesregierung nennen ihn teils | Tag der Billigung im Ausschuss, und getrennt davon der Tag der Einigung, sofern eine Drucksache ihn nennt (`ds`) |
| 10 | Beschluss des Rates | `get_beleg` für `eu-rechtsakt`: Fußnote zum Standpunkt des Parlaments, meist direkt nach den Unterschriften | Datum des Ratsbeschlusses (`eu-rechtsakt`); Voten der Staaten: kein Bestand |
| 11 | Unterzeichnung und Amtsblatt | `get_beleg` für `eu-verfahren` | beide Daten |
| 12 | Inkrafttreten und Geltung | Schlussartikel des Rechtsakts mit `get_beleg` und `ab_zeichen`, gemessen bei 82 bis 96 % der Textlänge | taggenau Inkrafttreten, Geltungsbeginn, jeder abweichende Termin des Schlussartikels; bei Richtlinien die Umsetzungsfrist |
| 13 | Inhaltsvergleich | `get_beleg` mit `ab_zeichen` je Fassung. Vorschlag: Bundesratsdrucksache aus Nr. 4 oder Entwurfsspalte der Anträge aus Nr. 7; Parlament: `eu-ta`; Endfassung: `eu-rechtsakt` | Tabelle Kommission, Parlament, Endfassung für die Kernregelungen, jede Zelle mit Kennung |
| 14 | Berichtigungen und Folgerecht | `get_richtlinien_historie` mit `celex`, `limit: 40`; `search_eu_komitologie` mit `celex` | Zahl der Berichtigungen mit erstem und letztem Datum, Änderungen, Folgerechtsakte (`eu-rechtsakt`), Entwürfe im Ausschuss (`eu-komit`) |
| 15 | Deutsche Umsetzung oder Anpassung | `search_drucksachen` mit deutschem Stichwort und `datum_von` ab Rechtsakt, danach `get_beleg` für `bt-vorgang` | jede Stufe mit Nummer und Datum: Entwurf, erster Durchgang im Bundesrat, Beschlussempfehlung, Beschluss des Bundestags, zweiter Durchgang, Verkündung (`ds`, `bt-vorgang`) |
| 16 | Treffen mit Interessenvertretern | `get_eu_vorgang` für die Gesamtzahl; `get_legislative_footprint` mit `procedure`, `capacity`, `date_to`, `limit` | Gesamtzahl, Auswahl nach der Regel unten, Auswahlregel im Text (`ep-treffen`) |
| 17 | Reden | `search_eu_speeches` und `search_speeches` mit Stichwort und dem Tag der Debatte als `date_from` und `date_to` | je Fraktion eine Rede in Parlament und Bundestag (`eu-rede`, `bt-rede`); Fraktionen ohne Treffer namentlich nennen |

**Feste Auswahlregeln,** damit zwei Läufe dieselben Zeilen wählen:

- **Kernregelungen:** die in der Frage genannten; sonst vier, jeweils die erste nach Artikelnummer der Endfassung, die sich
  gegenüber dem Vorschlag geändert hat: eine Zahlenvorgabe (Quote, Grenzwert oder Betrag), ein Verbot, eine Pflicht, eine
  Ausnahme. Artikelnummern verschieben sich zwischen den Fassungen; deshalb nach dem Gegenstand zuordnen.
- **Treffen:** `capacity: "rapporteur"`, die fünf letzten vor der Ausschussabstimmung und die fünf letzten vor der ersten
  Plenarabstimmung, beide nur von der federführenden Berichterstattung aus Nr. 6 (die Rolle enthält auch die
  Berichterstattung mitberatender Ausschüsse); dazu je Schattenberichterstattung das letzte vor der ersten
  Plenarabstimmung, ohne Treffen der Satz „kein Treffen im Bestand“. Fachfremde Betreffe
  überspringen. Die Trefferzahl im Kopf von `get_legislative_footprint` zählt nur die gezeigten Treffen.
- **Reden:** je Fraktion zuerst die Berichterstattung oder Schattenberichterstattung, sonst die erste Rede der Debatte zum
  Thema. Der Filter `fraktion` lässt Reden aus; deshalb die Debatte ohne ihn abrufen.
- **Änderungsanträge:** je Kernregelung der erste Treffer und der erste Treffer eines anderen Einreichers.

**Ergebnisse aus der Vorgangszeile lesen.** Für „angenommen“, „abgelehnt“, „in Ausschussfassung“, „Entschließung“ oder
„erledigt“ immer `get_beleg` mit der Kennung `bt-vorgang` aufrufen und den Wortlaut des Beratungsschritts übernehmen. Die
Kennung steht in der Zeile „Vorgang“ jeder Drucksache. Die Ergebniszeile einer Drucksache kann nur einen von mehreren
Beschlüssen desselben Tages nennen, etwa die Entschließung neben dem Gesetz.

## Schlusskontrolle

Vor `pruefe_belege` abhaken; was offen ist, wird nachgeholt:

1. Jede Nummer 1 bis 17 ist belegt, leer mit Suchweg oder entfällt mit Grund.
2. Jede leere Station wurde mit mindestens zwei Suchwegen abgefragt (Aktenzeichen und deutsches Stichwort).
3. Jedes Ergebnis einer Beratung im Bundestag stammt aus der Zeile `bt-vorgang`.
4. Am Ende des Dossiers steht ein kurzer Abschnitt „Lücken“ mit allen Punkten, die leer sind oder entfallen.

## Schreibregeln für die Stationen

- **Ein Datum vor seine Kennung.** Der Prüfer vergleicht ein Datum mit der Zeile der ersten Kennung, die danach steht.
  Nennt ein Satz zwei Stationen, steht jede Kennung direkt hinter ihrem Teil.
- **`eu-verfahren` trägt nur Ereignistage.** Jedes Datum vor dieser Kennung muss ein Ereignistag des Verfahrens sein;
  ein Tag aus einer anderen Quelle gehört hinter die Kennung dieser Quelle. Geprüft wird der Tag: Welches Ereignis an
  diesem Tag lag, übernimmt die Antwort wörtlich aus der Zeile von `get_eu_vorgang`.
- **Die Verfahrensnummer** (`2022/0396(COD)`) ist eine harte Angabe. Sie braucht im selben Absatz eine Kennung
  `eu-verfahren`, `ep-abst` oder `ep-stimme`, deren Zeile sie trägt.
- **Stimmenzahlen** stehen vor `ep-abst`, das Votum einer Person vor `ep-stimme`.
- **Links.** Der Block „Stationen mit Beleg“ nennt die Kennungen. Den Original-Link jeder Kennung liefert `get_beleg`;
  die Belegliste am Ende übernimmt ihn von dort, und eine Kennung ohne abgerufenen Link trägt nur die Beleg-Seite.
- **Wertungen** („früh“, „umstritten“, „knapp“) tragen keine Kennung und bleiben als Einordnung der Antwort erkennbar.

## Beispiel (Verpackungsverordnung, gemessen 17.11.2026)

> Die Kommission nahm den Vorschlag am 30.11.2022 an [[beleg:eu-kom:COM_2022_0677]]. Das Parlament überwies ihn am
> 13.03.2023 an den Ausschuss [[beleg:eu-verfahren:2022-0396]], der Ausschuss nahm seinen Bericht am 24.10.2023 an
> [[beleg:eu-verfahren:2022-0396]]. Das Verfahren 2022/0396(COD) wurde am 22.01.2025 im Amtsblatt veröffentlicht
> [[beleg:eu-verfahren:2022-0396]].
>
> Stellungnahme des AdR: kein Bestand in ParliamentOS (search_eu_ausschuss_stellungnahmen, 2022/0396(COD)).
>
> Belege:
> [[beleg:eu-kom:COM_2022_0677]] Beleg: https://consiliumos.io/beleg/eu-kom/COM_2022_0677, Original: Link aus get_beleg
> [[beleg:eu-verfahren:2022-0396]] Beleg: https://consiliumos.io/beleg/eu-verfahren/2022-0396, Original: Link aus get_beleg

Beim Aufruf von pruefe_belege das Feld regeln auf skill-eu-verfahren-belegen@1.1.0 setzen; der Wert aus dem Skill `belegen` entfällt dann.

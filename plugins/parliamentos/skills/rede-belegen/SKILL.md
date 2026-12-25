---
name: rede-belegen
version: 1.2.3
description: Schreibt Reden, Bilanzen und Dossiers zu Abgeordneten, Ministerinnen und Ministern mit Belegen aus ParliamentOS. Fragt alle Belegarten ab, schneidet die Rede am gemessenen Sprechtempo zu und prüft Belegliste und Rede mit verify_belege. Use when a user wants, in German or English, a speech, a record, a dossier or a compilation of what a German, Austrian or EU politician said, voted or tabled on a topic. Typical requests are „Schreib eine Rede für … zu …“, „Zieh Bilanz, was Ministerin … zu … getan hat“, „Stell ein Dossier über … zusammen“, „Write a five-minute speech on …“.
---

# Rede mit Belegen

Sechs Schritte, in dieser Reihenfolge. Format und Prüfregeln für jede Kennung stehen im Skill `belegen`.

## 1. Auftrag klären, vor der ersten Suche

Offene Punkte als Auswahl zum Anklicken fragen, mit Empfehlung an erster Stelle:

- **Redner:** Wer hält die Rede? Davon hängen Tempo und Länge ab.
- **Redezeit:** Wie viele Minuten?
- **Quellenrahmen:** Standard ist ausschließlich ParliamentOS. Weitere Quellen nur nach ausdrücklicher Freigabe, dann
  getrennt gekennzeichnet.
- **Maßstab:** Woran wird gemessen, etwa ein Gesetz, eine Vorlage oder ein Versprechen?

## 2. Alle Belegarten abfragen

Vor der ersten Abfrage die Werkzeugliste der Verbindung durchgehen. Jede Zeile bekommt genau ein Ergebnis: Treffer mit
Kennung; „kein Bestand in ParliamentOS“, wenn das Werkzeug lief und nichts fand; „in diesem Zugang nicht verfügbar“, wenn
das Werkzeug fehlt (dann wurde nicht gesucht); „Abruf fehlgeschlagen“ mit Grund.

| Belegart | Werkzeug | Worauf achten |
|---|---|---|
| Reden der Zielperson | `search_speeches` mit `speaker` und je Aufruf einem Suchwort, danach `get_beleg` für den Volltext | Mehrere Wörter in einem Aufruf müssen alle vorkommen; Oberbegriff und Fachbegriffe einzeln suchen |
| Drucksachen und Vorgänge | `search_drucksachen`, danach `get_beleg` für `ds` und `bt-vorgang` | Gesetzentwurf, Beschlussempfehlung, Änderungen im Ausschuss, abgelehnte Anträge |
| Debatte | `search_speeches` mit `query` und `wahlperiode` | Kritik und Gegenrede aus der Schlussberatung |
| Namentliche Abstimmungen | `search_bundestag_abstimmungen` mit `thema`, `get_mdb_vote` mit `topic` | Ohne namentliche Abstimmung ist das persönliche Votum nicht belegbar; das so sagen |
| Profil | `get_mdb_profile` für Zielperson und Redner | Sprechtempo und Redelänge-Kalibrierung des Redners |
| Interessenverbindungen | `get_lobby_network` mit `mdb_name` | Leer heißt: keine veröffentlichungspflichtige Angabe erfasst. Fehlt das Werkzeug, bleibt die Frage nach Verbindungen offen |
| Meldungen | `get_news` mit `topic` und `days` | Termine, Kurzmeldungen, Drucksacheneingänge |
| EU-Bezug | `search_eu_speeches`, `get_mep_vote`, `get_eu_vorgang` | Wenn das Thema EU-Recht berührt. Ohne diese Werkzeuge findet `search` einzelne Reden des EU-Parlaments |

Fairness gehört zur Belegpflicht: Die Begründung der Zielperson aus demselben Volltext mitnehmen. Aussagen anderer
Redner tragen deren Namen.

## 3. Belege prüfen

Die Belegliste nach Skill `belegen` schreiben und mit `verify_belege` prüfen. Stichtage aus dem Inhalt einer Drucksache
mit Monat und Jahr nennen, wenn im selben Absatz die Kennung `ds` steht: Der Prüfer vergleicht jedes Tagesdatum im
Absatz mit dem Vorlagedatum.

## 4. Rede schreiben und zuschneiden

- Zielwortzahl = Sprechtempo des Redners × Minuten × 0,95. Der Rest ist Puffer für Beifall und Zwischenrufe.
- Ohne Profil des Redners: ein Tempo als Annahme wählen und in der Antwort nennen.
- Wörter zählen lassen, etwa mit `wc -w`, an der Sprechfassung aus Schritt 5. Die Antwort nennt Wortzahl, Dauer und
  den Abstand zur Zielwortzahl, nachgerechnet.
- Vorwürfe genau fassen: Belege zeigen Haltung, Verschiebung oder Unterlassung. Einen Rechtsverstoß belegt nur eine
  Entscheidung eines Gerichts oder einer Behörde.

## 5. Rede prüfen

Die Rede ist der Text, den Menschen hören und weitergeben; sie bekommt einen eigenen Prüfschein.

1. **Prüffassung schreiben:** die Rede mit einer Kennung direkt hinter jedem wörtlichen Zitat und jeder harten Angabe
   (Datum, Drucksachennummer, Betrag, Stimmenzahl, Attribution). Zitate in der Rede wörtlich aus dem Volltext
   übernehmen, ohne Groß- oder Kleinschreibung am Satzanfang anzupassen; ein Teilsatz beginnt mit „[…]“.
2. **Aussagen ohne Kennung klären:** Eine Sachaussage, die keine Zeile trägt (etwa ein Fall, der nur in fremden Reden
   vorkommt, oder „es gibt keinen Entwurf“), wird umformuliert, bis eine Kennung sie trägt (zum Beispiel als Aussage
   der Rednerin mit deren `bt-rede`), oder gestrichen. Wertungen und Forderungen der Rede brauchen keine Kennung.
3. **Prüfen:** Die Prüffassung mit `verify_belege` prüfen. Bei gesperrt korrigieren und erneut prüfen, bis freigegeben.
4. **Sprechfassung ableiten:** die freigegebene Prüffassung ohne Kennungen, sonst Wort für Wort gleich. Jede weitere
   Änderung am Text verlangt einen neuen Prüflauf.

## 6. Ausgabe

1. Belegliste mit der Fußzeile ihres Prüfscheins
2. Links je Kennung: Beleg-Seite und Original
3. Grenzen: abgefragte Belegarten ohne Treffer, getrennt davon Belegarten, die in diesem Zugang nicht verfügbar sind,
   Annahmen, gestrichene Aussagen
4. Rede als Sprechfassung mit Wortzahl und Dauer, darunter die Fußzeile des Prüfscheins der Rede
5. Prüffassung der Rede mit Kennungen, aufklappbar oder als Anhang

Das Wort „geprüft“ steht nur an Texten mit freigegebenem Prüfschein. Fehlt der Prüfschein der Rede, steht die Rede
unter der Überschrift „Entwurf, ungeprüft“.

Beim Aufruf von verify_belege das Feld regeln auf skill-rede-belegen@1.2.3 setzen; der Wert aus dem Skill `belegen` entfällt dann. Führt die Verbindung noch die früheren Namen pruefe_belege und melde_befund, sind dieselben Werkzeuge gemeint.

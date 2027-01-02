# dsh-ar-collection

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Rein lokales Debitoren-Mahnwesen-Plugin für DeepSeek Harness: verwandelt Debitoren-CSVs in priorisierte 7/15/30-Tage-Mahnpläne, lokale chinesische Mahnschreiben-Entwürfe (`.txt`) und Mahnlisten-CSVs — strikt offline ohne automatischen Versand.**

![dsh-ar-collection Tool-Ergebniskarte in der DeepSeek Harness Web UI](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Keine Laufzeitabhängigkeiten

## Überblick

`dsh-ar-collection` liest eine lokale Debitoren-CSV (≤ 20 MB) und wendet eine konfigurierbare 3-stufige Mahnstufenleiter (Standard `7 / 15 / 30` Tage) an, um Kunden-Prioritätslisten, nächste Aktionstermine, lokale chinesische Mahnschreiben-Entwürfe (`.txt`) und SHA-256-geprüfte Mahnlisten-CSVs zu erstellen. Alles läuft lokal ohne Netzwerkzugriff, Modellaufrufe oder externen Versand.

> **Statushinweis**: Derzeit `alpha` und ausschließlich mit öffentlichen synthetischen Testdaten geprüft; enthält keine Kundendaten und erhebt keinen Anspruch auf Produktionsreife, Rechtsberatung oder Prüfungsurteile.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. Registrierung prüfen und das Referenzbeispiel ausführen:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. Den Agenten mit Ihrer Debitoren-CSV anweisen:

```text
Erstelle einen 7/15/30-Tage-Mahnplan zum Stichtag 2026-06-30, entwerfe lokale chinesische Mahnschreiben und exportiere die Mahnlisten-CSV.
```

![dsh-ar-collection Schnellstart-Ausgabe](docs/assets/quickstart.png)

Zum Deinstallieren `dsh plugin --profile <profile> remove dsh-ar-collection` ausführen.

## Kernfunktionen

- **Dreistufige Mahnleiter & Priorisierung**: Ordnet offene überfällige Rechnungen in Erinnerung, Mahnung und Eskalation ein und sortiert Kunden nach Stufenschwere, eintreibbarem Betrag, maximalen Verzugstagen und Kundenname.
- **Lokale chinesische Mahnschreiben-Entwürfe**: `collection_letters` schreibt `.txt`-Entwürfe mit Kopfzeile, Altersübersicht, Rechnungstabelle, Zahlungsfrist und Kontakt-Platzhaltern unter `letters/` ohne Versand.
- **Strukturierte Mahnlisten-CSV**: `collection_export` erstellt eine CSV mit festen Spalten (`客户,票号,到期日,金额,阶梯,动作日期`), `sha256`-Prüfsumme und optionalen ausgeglichenen Zeilen.
- **Kunden-Schwellenwert & CSV-Kompatibilität**: Unterstützt `min_amount_cents` pro Kundensumme, RFC-4180-Anführungszeichen und chinesische Spaltenaliase.

## Funktionsweise

![dsh-ar-collection Ablaufdiagramm](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` liest die schreibgeschützte CSV zusammen mit den Regelparametern (`as_of`, `days`, `min_amount_cents`, `include_settled`) und erstellt Stufenzusammenfassungen sowie die priorisierte Kundenliste. `collection_letters` schreibt `.txt`-Entwürfe in `$DSH_HOME/dsh-ar-collection/letters/` und `collection_export` schreibt die CSV in `$DSH_HOME/dsh-ar-collection/exports/`.

## Befehle, Tools & UI

| Tool | Risiko | Zweck |
|---|---|---|
| `collection_plan` | R0 schreibgeschützt | Erstellt Kunden-Mahnstufen, nächste Aktionstermine und Prioritätsliste |
| `collection_letters` | R1 lokaler Schreibzugriff | Schreibt lokale chinesische Mahnschreiben-`.txt`-Entwürfe unter `letters/` (kein Versand) |
| `collection_export` | R1 lokaler Schreibzugriff | Exportiert die Mahnlisten-CSV unter `exports/` inklusive Pfad und `sha256` |

## Konfiguration

Es sind keine Cordis-Konfigurationsschlüssel erforderlich; alle Regeloptionen werden über Tool-Argumente übergeben. Die vollständige Parametertabelle, Stufenregeln, Zahlungsfristen und `DSH_AR_COLLECTION_HOME` finden Sie in [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Kein externer Versand**: Keine E-Mail-, SMS-, IM- oder HTTP-Anbindung; Platzhalter in Entwürfen (Ansprechpartner, Telefon, fehlende E-Mail) müssen vor dem Versand manuell ergänzt und geprüft werden.
- **Eingegrenzte lokale I/O**: Liest nur die angegebene CSV (≤ 20 MB) und schreibt ausschließlich in `$DSH_HOME/dsh-ar-collection/letters/` und `exports/`. Quell-CSVs bleiben unverändert.
- **Funktionsgrenzen**: Keine Mehrwährungsumrechnung, Verzugszinsen/Mahngebühren, Wertberichtigungen, Rechtsberatung oder direkte PDF-/Excel-Verarbeitung.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (keine Laufzeitabhängigkeiten)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Erweiterungen & fortgeschrittene Nutzung

Übergeben Sie beliebige 3 streng monoton steigende positive Ganzzahlen an `days` (z. B. `[3,5,10]` oder `[10,20,45]`), überschreiben Sie das Schreibverzeichnis in Tests mit `DSH_AR_COLLECTION_HOME` und prüfen Sie den 8-zeiligen Referenzdatensatz über `pnpm run quickstart`.

## FAQ

- **Werden Mahnschreiben automatisch per E-Mail versendet?**
  Nein. `collection_letters` erzeugt nur lokale `.txt`-Entwürfe mit Platzhaltern zur manuellen Prüfung; das Plugin verfügt über keinerlei Netzwerkfunktionen.
- **Filtert `min_amount_cents` einzelne Rechnungen oder Kundensummen?**
  Es filtert nach dem gesamten eintreibbaren Betrag pro Kunde; Kunden unterhalb der Schwelle werden übersprungen, und wenn kein Kunde übrig bleibt, wird `E_COLLECTION_EMPTY` ausgelöst.
- **Werden beglichene Rechnungen in Mahnplänen oder Schreiben berücksichtigt?**
  Standardmäßig ausgeschlossen (`include_settled=false`). Bei `true` erscheinen beglichene Konten im Plan und im CSV-Export unter dem Status ausgeglichen, während Mahnschreiben weiterhin auf eintreibbare Konten beschränkt bleiben.

## Ökosystem & Interoperabilität

Passt zu `dsh-ar-aging`, `dsh-ap-three-way` und `dsh-bankrec` in der lokalen PerryLink-Finanz-Toolchain. Den Gesamtkatalog finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

- Lokale Prüfung: `pnpm run check` (führt `lint`, `typecheck`, `test`, `check:readmes` und `gate` aus)
- Lizenz: Apache-2.0 (siehe [LICENSE](LICENSE))

© PerryLink · Apache-2.0

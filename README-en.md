# dsh-ar-collection

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local-only accounts receivable collection plugin for DeepSeek Harness: turns AR CSV ledgers into prioritized 7/15/30-day dunning plans, local Chinese collection-letter `.txt` drafts, and collection-list CSVs — strictly offline with zero automatic sending.**

![dsh-ar-collection tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **3,017** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-ar-collection); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-ar-collection` reads a local receivables CSV ledger (≤ 20 MB) and applies a configurable 3-tier dunning ladder (default `7 / 15 / 30` days) to compute per-customer priority queues, next action dates, local Chinese collection-letter `.txt` drafts, and SHA-256 verified collection-list CSVs. Everything runs locally with zero network access, model calls, or outbound delivery.

> **Status notice**: Currently `alpha` and verified on public synthetic fixtures only; contains no customer data and makes no production, legal, or audit-opinion claims.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. Verify registration and run the golden quickstart fixture:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. Prompt the agent with your ledger:

```text
Generate a 7/15/30-day AR collection plan as of 2026-06-30, draft local Chinese collection letters, and export the collection-list CSV.
```

![dsh-ar-collection quickstart output](docs/assets/quickstart.png)

To uninstall, run `dsh plugin --profile <profile> remove dsh-ar-collection`.

## Core Capabilities

- **Three-tier dunning ladder & prioritization**: Classifies open overdue invoices into reminder, notice, and escalation tiers, ranking customers by tier severity, collectible amount, maximum days past due, and customer name.
- **Local Chinese letter drafts**: `collection_letters` writes `.txt` drafts with header, aging summary, invoice table, payment deadline, and contact placeholders under `letters/` without sending.
- **Structured collection-list CSV**: `collection_export` writes a fixed-column CSV (`客户,票号,到期日,金额,阶梯,动作日期`) with `sha256` verification and optional settled-invoice rows.
- **Customer threshold filtering & CSV compatibility**: Supports `min_amount_cents` per customer total, RFC 4180 quoting, and Chinese header aliases.

## How It Works

![dsh-ar-collection workflow diagram](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` ingests the read-only CSV and policy parameters (`as_of`, `days`, `min_amount_cents`, `include_settled`) to produce tier summaries and prioritized customer queues. `collection_letters` writes `.txt` drafts to `$DSH_HOME/dsh-ar-collection/letters/`, and `collection_export` writes the CSV list to `$DSH_HOME/dsh-ar-collection/exports/`.

## Commands, Tools & UI

| Tool | Risk | Purpose |
|---|---|---|
| `collection_plan` | R0 read-only | Builds per-customer dunning tiers, next action dates, and priority queue |
| `collection_letters` | R1 local write | Writes local Chinese collection-letter `.txt` drafts under `letters/` (never sends) |
| `collection_export` | R1 local write | Exports collection-list CSV under `exports/` with path and `sha256` |

## Configuration

No Cordis config keys are required; all policy options are passed via tool arguments. See [docs/configuration.md](docs/configuration.md) for the full parameter table, ladder rules, payment deadlines, and `DSH_AR_COLLECTION_HOME`.

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## Security Boundaries, Permissions & Known Limitations

- **Never sends outbound messages**: No email, SMS, IM, or HTTP integrations; letter placeholders (contact name, phone, missing email) require manual completion and review before sending.
- **Scoped local I/O**: Reads only the user-specified CSV (≤ 20 MB) and writes only under `$DSH_HOME/dsh-ar-collection/letters/` and `exports/`. Source CSVs are untouched.
- **Scope limits**: No multi-currency FX conversion, interest/penalty calculation, bad-debt provisioning, legal advice, or direct PDF/Excel parsing.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (zero runtime dependencies)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensions & Advanced Usage

Pass any 3 strictly increasing positive integers to `days` (for example `[3,5,10]` or `[10,20,45]`), override the write directory in tests with `DSH_AR_COLLECTION_HOME`, and run `pnpm run quickstart` to verify against the bundled 8-row golden fixture.

## FAQ

- **Will collection letters be emailed automatically?**
  No. `collection_letters` only writes local `.txt` drafts with placeholders for manual review; the plugin has zero network capabilities.
- **Does `min_amount_cents` filter individual invoices or customer totals?**
  It filters by each customer's total collectible amount; customers below the threshold are skipped, and if none remain, `E_COLLECTION_EMPTY` is raised.
- **Are settled invoices included in collection plans or letters?**
  Excluded by default (`include_settled=false`). When set to `true`, settled accounts appear in the plan and CSV export under the settled stage, while letters remain restricted to collectible accounts.

## Ecosystem & Interoperability

Pairs with `dsh-ar-aging`, `dsh-ap-three-way`, and `dsh-bankrec` in the PerryLink local finance toolchain. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

- Local verification: `pnpm run check` (runs `lint`, `typecheck`, `test`, and `gate`)
- License: Apache-2.0 (see [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ar-collection)
<!-- /automd:footer -->

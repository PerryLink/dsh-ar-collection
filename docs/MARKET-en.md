# dsh-ar-collection Marketplace Overview

Local-only accounts receivable collection plugin for DeepSeek Harness. It reads a local receivables CSV ledger (≤ 20 MB), applies a configurable 3-tier dunning ladder (default `7 / 15 / 30` days), and produces prioritized customer collection queues, local Chinese collection-letter `.txt` drafts, and SHA-256 verified collection-list CSVs — strictly offline with zero automatic sending.

## Highlights

- **Three-tier dunning ladder & priority queue**: Classifies overdue invoices into reminder, notice, and escalation tiers, ordering customers by tier severity, collectible amount, maximum days past due, and name.
- **Local Chinese letter drafts**: `collection_letters` writes `.txt` drafts with header, aging summary, invoice table, payment deadline, and contact placeholders under `$DSH_HOME/dsh-ar-collection/letters/` for manual review.
- **Fixed-column collection-list CSV**: `collection_export` writes a structured CSV (`客户,票号,到期日,金额,阶梯,动作日期`) with a `sha256` digest and optional settled rows.
- **Threshold filtering & zero outbound network**: Supports per-customer `min_amount_cents` filtering, RFC 4180 CSV quoting, and Chinese header aliases with zero network capabilities.

## Tools

| Tool | Risk | Purpose |
|---|---|---|
| `collection_plan` | R0 read-only | Builds per-customer dunning tiers, next action dates, and priority queue |
| `collection_letters` | R1 local write | Writes local Chinese collection-letter `.txt` drafts under `letters/` (never sends) |
| `collection_export` | R1 local write | Exports collection-list CSV under `exports/` with path and `sha256` |

## Quick Start

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

Sample prompt (using `samples/quickstart/input/ar-collection.csv`):

> Generate a 7/15/30-day AR collection plan as of 2026-06-30, draft local Chinese collection letters, and export the collection-list CSV.

## Security & Scope

- Never sends emails, SMS, IMs, or HTTP requests; placeholders in letter drafts must be reviewed and completed manually before any external delivery.
- Reads only the user-specified CSV (≤ 20 MB) and writes only under `$DSH_HOME/dsh-ar-collection/letters/` and `exports/` (overrideable via `DSH_AR_COLLECTION_HOME`).
- Excludes FX conversion, interest/penalty calculation, bad-debt provisioning, legal advice, and direct PDF/Excel parsing; currently `alpha` and verified on public synthetic fixtures only.

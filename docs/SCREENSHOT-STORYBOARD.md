# dsh-ar-collection Screenshot Storyboard

- **Target surface**: DeepSeek Harness Web UI (`1440x900`, light theme, sanitized synthetic data from `samples/quickstart/input/ar-collection.csv`).
- **Existing assets**:
  - `docs/assets/dsh-ar-collection-tool-card-2026-12-13.png` — real tool result card in DSH Web UI.
  - `docs/assets/quickstart.png` — quickstart collection output preview.
  - `docs/assets/dsh-ar-collection-flow-v5-light.svg` — three-tool offline collection workflow diagram.
  - `docs/social-preview.png` — repository social preview card.

## Shot List

1. **Shot 1 — Dunning Priority Queue**: Run the quickstart prompt (`as_of=2026-06-30`, `days=[7,15,30]`) on `samples/quickstart/input/ar-collection.csv`, capturing the `collection_plan` tier summary and prioritized customer queue.
2. **Shot 2 — Local Chinese Letter Drafts**: Show the `collection_letters` output card listing generated `.txt` draft paths under `$DSH_HOME/dsh-ar-collection/letters/` with explicit offline / never-sent status.
3. **Shot 3 — SHA-256 Collection-List CSV Export**: Highlight the `collection_export` result card confirming fixed-column CSV creation under `$DSH_HOME/dsh-ar-collection/exports/` with `sha256` verification.

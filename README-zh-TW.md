# dsh-ar-collection

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的純本地應收帳款催收外掛：將應收明細 CSV 轉換為按優先順序排列的 7/15/30 天催收計畫、本地中文催收函 `.txt` 草稿與催收清單 CSV——嚴格離線、絕不自動發送。**

![dsh-ar-collection 在 DeepSeek Harness Web UI 中的工具結果卡片](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零執行期相依套件

## 簡介

`dsh-ar-collection` 讀取本地應收明細 CSV 檔案（≤ 20 MB），依可配置的三檔催收階梯（預設 `7 / 15 / 30` 天）計算每位客戶的優先佇列、下次動作日期、本地中文催收函 `.txt` 草稿與附帶 SHA-256 校驗值的催收清單 CSV。全程本地執行，不聯網、不呼叫模型，亦不執行任何對外發送。

> **狀態說明**：目前為 `alpha` 版本，僅在公開合成樣例上驗證；不含真實客戶資料，亦不構成生產環境、法律意見或審計意見承諾。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. 確認外掛已註冊並執行黃金快速開始樣例：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. 使用你的應收明細對代理下達提示詞：

```text
我有這份 8 列應收明細，用 7/15/30 天階梯按 2026-06-30 生成催收計畫、中文催收函草稿，再匯出催收清單 CSV。
```

![dsh-ar-collection 快速開始輸出](docs/assets/quickstart.png)

如需解除安裝，請執行 `dsh plugin --profile <profile> remove dsh-ar-collection`。

## 核心能力

- **三檔催收階梯與優先順序排序**：將未結逾期發票劃分為提醒、催告與升級三檔，依階梯嚴重度、可催收金額、最大逾期天數與客戶名稱排序。
- **本地中文催收函草稿**：`collection_letters` 在 `letters/` 目錄下產出含抬頭、帳齡彙總、發票明細表、付款期限與聯絡人佔位符的 `.txt` 草稿，絕不自動發送。
- **結構化催收清單 CSV**：`collection_export` 輸出固定欄位 CSV（`客户,票号,到期日,金额,阶梯,动作日期`）並回傳 `sha256` 校驗值，可選包含已結清發票列。
- **客戶門檻過濾與 CSV 相容**：支援依客戶可催收總額設定 `min_amount_cents`，支援 RFC 4180 引號與中文表頭別名。

## 運作原理

![dsh-ar-collection 工作流程圖](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` 讀取唯讀 CSV 與策略參數（`as_of`、`days`、`min_amount_cents`、`include_settled`），產出階梯彙總與優先客戶佇列。`collection_letters` 將 `.txt` 草稿寫入 `$DSH_HOME/dsh-ar-collection/letters/`，`collection_export` 將催收清單 CSV 寫入 `$DSH_HOME/dsh-ar-collection/exports/`。

## 指令、工具與介面

| 工具 | 風險等級 | 用途 |
|---|---|---|
| `collection_plan` | R0 唯讀 | 產出各客戶催收階梯、下次動作日期與優先佇列 |
| `collection_letters` | R1 本地寫入 | 於 `letters/` 下產出本地中文催收函 `.txt` 草稿（永不發送） |
| `collection_export` | R1 本地寫入 | 於 `exports/` 下匯出催收清單 CSV 並回傳路徑與 `sha256` |

## 配置

無須額外 Cordis 配置鍵，所有策略選項均透過工具參數傳入。完整參數表、階梯規則、付款期限與 `DSH_AR_COLLECTION_HOME` 請見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## 安全邊界、權限與已知限制

- **永不對外發送訊息**：不整合電子郵件、簡訊、即時通訊或 HTTP；草稿中的聯絡人姓名、電話與缺省信箱佔位符均須人工補全並審核後再行發送。
- **受限本地讀寫**：僅讀取使用者指定 CSV（≤ 20 MB），僅寫入 `$DSH_HOME/dsh-ar-collection/letters/` 與 `exports/`；來源 CSV 不會被修改。
- **功能邊界**：不提供多幣別匯率換算、罰息計算、壞帳準備、法律意見，亦不直接解析 PDF/Excel。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`（零執行期相依套件）
- **Peer Dependencies**：`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`

## 擴充與進階用法

可向 `days` 傳入任意 3 個嚴格遞增的正整數（例如 `[3,5,10]` 或 `[10,20,45]`），測試時可透過 `DSH_AR_COLLECTION_HOME` 覆寫寫入目錄，並執行 `pnpm run quickstart` 驗證內建 8 列黃金樣例。

## FAQ

- **催收函會自動寄出電子郵件嗎？**
  不會。`collection_letters` 僅在本地產生含佔位符的 `.txt` 草稿供人工審核，本外掛完全不具備網路能力。
- **`min_amount_cents` 是過濾單張發票還是客戶總額？**
  按每位客戶的可催收總額過濾；低於門檻的客戶將被略過，若全部客戶均低於門檻則回報 `E_COLLECTION_EMPTY`。
- **已結清發票會出現在催收計畫或催收函中嗎？**
  預設排除（`include_settled=false`）。設為 `true` 時，已結清帳戶會以已結清階段出現在計畫與 CSV 匯出中，但催收函仍僅針對可催收帳戶產生。

## 生態與互通

可與 PerryLink 本地財務工具鏈中的 `dsh-ar-aging`、`dsh-ap-three-way` 與 `dsh-bankrec` 搭配使用。完整外掛目錄請見 [docs/family.md](docs/family.md)。

## 開發與授權條款

- 本地驗證：`pnpm run check`（執行 `lint`、`typecheck`、`test`、`check:readmes` 與 `gate`）
- 授權條款：Apache-2.0（詳見 [LICENSE](LICENSE)）

© PerryLink · Apache-2.0

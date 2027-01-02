# dsh-ar-collection

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けの完全ローカル売掛金回収プラグイン：AR CSV 台帳から優先順位付き 7/15/30 日督促プラン、ローカル中国語督促状 `.txt` 下書き、回収リスト CSV を生成します（完全オフライン・自動送信なし）。**

![DeepSeek Harness Web UI での dsh-ar-collection ツール結果カード](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ランタイム依存関係ゼロ

## 概要

`dsh-ar-collection` は、ローカルの売掛金 CSV 台帳（20 MB 以下）を読み込み、設定可能な3段階督促ラダー（既定 `7 / 15 / 30` 日）を適用して、顧客別優先キュー、次回アクション日、ローカル中国語督促状 `.txt` 下書き、SHA-256 検証済み回収リスト CSV を生成します。すべてローカルで完結し、ネットワーク通信・モデル呼び出し・外部送信は一切行いません。

> **ステータス注記**：現在は `alpha` 版であり、公開合成フィクスチャのみで検証されています。実顧客データは含まず、本番保証・法的助言・監査意見の表明は行いません。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. 登録確認とゴールデンフィクスチャ検証を実行します：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. 台帳を指定してエージェントにプロンプトを実行します：

```text
2026-06-30 基準で 7/15/30 日ラダーの売掛金回収プラン、ローカル中国語督促状下書きを作成し、回収リスト CSV をエクスポートしてください。
```

![dsh-ar-collection クイックスタート出力](docs/assets/quickstart.png)

アンインストールは `dsh plugin --profile <profile> remove dsh-ar-collection` を実行してください。

## 主な機能

- **3段階督促ラダーと優先順位付け**：未回収延滞請求書をリマインド・督促通知・エスカレーションに分類し、重要度・回収対象額・最大延滞日数・顧客名で並べ替えます。
- **ローカル中国語督促状下書き**：`collection_letters` が宛先・エイジング要約・請求書一覧・支払期限・連絡先プレースホルダーを含む `.txt` 下書きを `letters/` 配下に保存します（送信はしません）。
- **構造化回収リスト CSV**：`collection_export` が固定列 CSV（`客户,票号,到期日,金额,阶梯,动作日期`）を `sha256` 検証付きで書き出します（決済済み行の含有も選択可能）。
- **顧客しきい値フィルタ＆CSV 互換**：顧客合計ベースの `min_amount_cents`、RFC 4180 引用形式、中国語ヘッダー別名に対応します。

## 仕組み

![dsh-ar-collection ワークフロー図](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` が読み取り専用 CSV とポリシー引数（`as_of`、`days`、`min_amount_cents`、`include_settled`）から段階別サマリーと優先顧客キューを生成します。`collection_letters` は `.txt` 下書きを `$DSH_HOME/dsh-ar-collection/letters/` に、`collection_export` は CSV を `$DSH_HOME/dsh-ar-collection/exports/` に書き出します。

## コマンド・ツール・UI

| ツール | リスク | 用途 |
|---|---|---|
| `collection_plan` | R0 読み取り専用 | 顧客別督促段階、次回アクション日、優先キューを作成 |
| `collection_letters` | R1 ローカル書き込み | `letters/` 配下にローカル中国語督促状 `.txt` 下書きを生成（送信なし） |
| `collection_export` | R1 ローカル書き込み | `exports/` 配下に回収リスト CSV を出力し、パスと `sha256` を返す |

## 設定

Cordis の設定キーは不要です。すべてのポリシーオプションはツール引数で指定します。パラメータ一覧、ラダー規則、支払期限、`DSH_AR_COLLECTION_HOME` の詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## セキュリティ境界・権限・既知の制限

- **外部送信を一切行わない**：メール・SMS・IM・HTTP 連携はなく、下書きの連絡先プレースホルダーは人間が確認・補完した上で別途送信する必要があります。
- **限定されたローカル I/O**：ユーザー指定 CSV（20 MB 以下）のみを読み取り、`$DSH_HOME/dsh-ar-collection/letters/` と `exports/` にのみ書き込みます。元 CSV は変更しません。
- **対象範囲の制限**：多通貨為替換算、遅延損害金計算、貸倒引当金、法的助言、PDF/Excel の直接解析は対象外です。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`（ランタイム依存関係ゼロ）
- **Peer Dependencies**：`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`

## 拡張と高度な使い方

`days` には任意の狭義単調増加する正の整数3つ（例：`[3,5,10]`、`[10,20,45]`）を指定でき、テスト時は `DSH_AR_COLLECTION_HOME` で出力先を変更できます。`pnpm run quickstart` で同梱の8行ゴールデンフィクスチャと照合可能です。

## FAQ

- **督促状は自動でメール送信されますか？**
  いいえ。`collection_letters` は確認用プレースホルダー付きのローカル `.txt` 下書きのみを作成し、本プラグインにはネットワーク機能が一切ありません。
- **`min_amount_cents` は請求書単位ですか、顧客合計単位ですか？**
  各顧客の回収対象合計額でフィルタします。しきい値未満の顧客は除外され、対象が0件になると `E_COLLECTION_EMPTY` が返されます。
- **決済済み請求書は回収プランや督促状に含まれますか？**
  既定では除外されます（`include_settled=false`）。`true` にすると決済済みアカウントがプランと CSV 出力に含まれますが、督促状は引き続き回収対象アカウントのみに生成されます。

## エコシステムと相互運用

PerryLink ローカル財務ツール群の `dsh-ar-aging`、`dsh-ap-three-way`、`dsh-bankrec` と連携できます。全カタログは [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

- ローカル検証：`pnpm run check`（`lint`、`typecheck`、`test`、`check:readmes`、`gate` を実行）
- ライセンス：Apache-2.0（詳細は [LICENSE](LICENSE)）

© PerryLink · Apache-2.0

# dsh-ar-collection 配置、工具参数与催收阶梯规则参考

本文档汇总 `dsh-ar-collection` 的 Cordis 挂载、三个工具的参数、CSV 输入规范、7/15/30 天催收阶梯规则与本地落盘路径。

## 1. Cordis 挂载配置

`dsh-ar-collection` 无需 Config 键，`cordis.patch.yml` 仅挂载插件本体：

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## 2. 工具参数一览

| 参数 | 适用工具 | 默认值 | 说明 |
|---|---|---|---|
| `path` | 全部三个工具 | 必填 | 应收明细 CSV 本地路径（只读，≤ 20 MB） |
| `as_of` | 全部三个工具 | 必填 | 基准日期（`YYYY-MM-DD`），显式传入以保证复现 |
| `days` | 全部三个工具 | `[7,15,30]` | 三档阶梯起始天数，须为 3 个严格递增的正整数 |
| `min_amount_cents` | 全部三个工具 | `0` | 按**客户应催总额**过滤的最低金额（整数分）；全部被过滤时报 `E_COLLECTION_EMPTY` |
| `include_settled` | `collection_plan` / `collection_export` | `false` | `true` 时已结清客户以 `已结清` 阶段列入计划与导出；函件仍只给应催客户 |
| `filename_prefix` | `collection_letters` | `letter` | 催收函 `.txt` 文件名前缀 |
| `filename` | `collection_export` | 按 `as_of` 生成 | 导出清单 CSV 文件名，仅允许 `[A-Za-z0-9._-]` |

## 3. CSV 输入与阶梯规则

- **表头**：`customer,invoice_no,due_date,amount_cents,paid_cents,contact_email`（支持中文别名：`客户 / 发票号 / 到期日 / 金额分 / 已收金额分 / 联系人邮箱`；多余列自动忽略）。
- **约束**：UTF-8 CSV（RFC 4180、CRLF、BOM）；`due_date` 为 `YYYY-MM-DD`；金额为整数分（`amount_cents > 0`，`0 <= paid_cents <= amount_cents`）；`contact_email` 可留空（函件中自动填 `[联系人邮箱待补充]`）；发票号文件内不可重复。
- **三档阶梯**：仅逾期天数（`as_of - due_date`，UTC 日历日）≥ 第一档（默认 7 天）的未收发票进入催收计划。客户阶梯取该客户逾期最久发票所在档：`提醒`（7–14 天）、`催告`（15–29 天）、`升级`（30 天及以上）。
- **下次动作日期与付款期限**：
  - 下次动作日期取客户所有应催发票下一档日期的最早值：`提醒`→`due+15`，`催告`→`due+30`，`升级`→`as_of + 第一档天数`。
  - 函件付款期限：`提醒` `as_of+10` 天，`催告` `as_of+7` 天，`升级` `as_of+3` 天。
- **优先级排序**：阶梯严重度（升级 > 催告 > 提醒）→ 应催金额降序 → 最长逾期天数降序 → 客户名升序。

## 4. 环境变量与本地路径

- **催收函草稿目录**：`$DSH_HOME/dsh-ar-collection/letters/`
- **催收清单导出目录**：`$DSH_HOME/dsh-ar-collection/exports/`
- **测试覆盖变量**：`DSH_AR_COLLECTION_HOME`（覆盖本地写根目录，默认严格等于 `$DSH_HOME/dsh-ar-collection`）

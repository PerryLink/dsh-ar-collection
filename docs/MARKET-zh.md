# dsh-ar-collection 市场详情页

面向 DeepSeek Harness 的纯本地应收账款催收插件：读取单币种应收明细 CSV（≤ 20 MB），按可配置三档催收阶梯（默认 `7 / 15 / 30` 天）生成按优先级排序的客户催收计划、本地中文催收函 `.txt` 草稿与带 SHA-256 校验值的催收清单 CSV——全程本地执行，不联网、不调用外部模型、绝不自动发送。

## 核心亮点

- **三档催收阶梯与优先级排序**：将未结逾期发票划分为提醒、催告与升级三档，按阶梯严重度、可催收金额、最大逾期天数与客户名称排序。
- **本地中文催收函草稿**：`collection_letters` 在 `$DSH_HOME/dsh-ar-collection/letters/` 下生成包含抬头、账龄汇总、明细表、付款期限与联系人占位符的 `.txt` 草稿，仅供人工复核。
- **结构化催收清单 CSV**：`collection_export` 输出固定列顺序（`客户,票号,到期日,金额,阶梯,动作日期`）并附带 `sha256` 摘要，可选包含已结清记录。
- **客户阈值过滤与严格离线**：支持按客户可催收总额设置 `min_amount_cents`，支持 RFC 4180 引号与中文表头别名，零网络权限。

## 工具清单

| 工具 | 风险级别 | 用途 |
|---|---|---|
| `collection_plan` | R0 只读 | 生成客户催收阶梯、下次动作日期与优先级队列 |
| `collection_letters` | R1 本地写入 | 在 `letters/` 下生成本地中文催收函 `.txt` 草稿（永不发送） |
| `collection_export` | R1 本地写入 | 在 `exports/` 下导出催收清单 CSV 并返回路径与 `sha256` |

## 快速体验

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

示例提示词（基于 `samples/quickstart/input/ar-collection.csv`）：

> 我有这份 8 行应收明细，用 7/15/30 天阶梯按 2026-06-30 生成催收计划、中文催收函草稿，再导出催收清单 CSV。

## 安全与边界

- 永不发送邮件、短信或 IM，不发起任何 HTTP 请求；催收函中的联系人、电话与邮箱占位符须人工补全复核后再由外部流程发送。
- 仅读取用户指定 CSV（≤ 20 MB），仅写入 `$DSH_HOME/dsh-ar-collection/letters/` 与 `exports/`（可通过 `DSH_AR_COLLECTION_HOME` 覆盖测试目录），源 CSV 永不改动。
- 不支持多币种折算、罚息计算、坏账计提、法律意见或 PDF/Excel 直读；当前为 `alpha` 版本，仅通过公开合成样例验证。

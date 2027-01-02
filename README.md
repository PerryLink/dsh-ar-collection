# dsh-ar-collection

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的纯本地应收账款催收插件：按 7/15/30 天提醒阶梯生成客户催收优先级计划、本地中文催收函 `.txt` 草稿与催收清单 CSV，全程不联网、不发送。**

![dsh-ar-collection 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,017**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-ar-collection)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 我有这份 8 行应收明细，用 7/15/30 天阶梯按 2026-06-30 生成催收计划、中文催收函草稿，再导出催收清单 CSV。

## 简介

`dsh-ar-collection` 读取用户指定的本地应收明细 CSV（≤ 20 MB），依据可配置的 3 档提醒阶梯（默认 `7 / 15 / 30` 天）为每个客户计算应催票数、应催金额、所属阶梯（提醒 / 催告 / 升级）、下次动作日期与优先级排序，并在本地输出可直接审阅修改的中文催收函草稿及带 SHA-256 校验值的催收清单 CSV。全程不联网、不调用模型、不自动投递任何消息。

> **状态声明**：当前版本处于 `alpha` / 公开合成样本验证阶段，不含真实客户数据，也不作生产可用、法律或审计结论声明。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. 验证挂载并运行自带样例核对金标：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. 在对话中发送样例指令：

```text
我有这份 8 行应收明细，用 7/15/30 天阶梯按 2026-06-30 生成催收计划、中文催收函草稿，再导出催收清单 CSV。
```

![dsh-ar-collection 快速上手输出](docs/assets/quickstart.png)

卸载请执行 `dsh plugin --profile <profile> remove dsh-ar-collection`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **三档催收阶梯与优先级排序**：按逾期天数将应催发票划分为`提醒`、`催告`、`升级`三档，按阶梯严重度 → 应催金额 → 最长逾期天数 → 客户名确定客户催收优先级。
- **本地中文催收函草稿**：`collection_letters` 为每个应催客户生成含抬头、账龄摘要、明细表、付款期限与联系人占位的 `.txt` 草稿，仅写本地不发送。
- **固定列催收清单 CSV**：`collection_export` 输出包含`客户,票号,到期日,金额,阶梯,动作日期`及 `sha256` 校验值的清单 CSV，可选附带已结清发票。
- **按客户门槛过滤与中文表头兼容**：支持按客户应催总额设置 `min_amount_cents`，兼容 RFC 4180 引号转义及中文表头别名。

## 工作原理

![dsh-ar-collection 处理流程图](docs/assets/dsh-ar-collection-flow-v5-light.svg)

只读应收 CSV 与策略参数（`as_of`、`days`、`min_amount_cents`、`include_settled`）进入 `collection_plan` 计算三档汇总与客户队列；随后 `collection_letters` 将中文催收函草稿写入 `$DSH_HOME/dsh-ar-collection/letters/`，`collection_export` 将催收清单写入 `$DSH_HOME/dsh-ar-collection/exports/`。

## 命令、工具与界面

| 工具名 | 风险等级 | 用途 |
|---|---|---|
| `collection_plan` | R0 只读 | 按阶梯生成客户应催票数、金额、阶梯、下次动作日期与优先级 |
| `collection_letters` | R1 本地写 | 为应催客户生成中文催收函 `.txt` 草稿至本地 `letters/`（不发送） |
| `collection_export` | R1 本地写 | 导出催收清单 CSV 至本地 `exports/`，返回路径与 `sha256` |

## 配置

插件无 Cordis Config 键，所有策略参数均在工具调用时传入。完整参数、阶梯规则、付款期限与环境变量 `DSH_AR_COLLECTION_HOME` 见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## 安全边界、权限与已知限制

- **严禁自动发送**：绝不调用邮件、短信、IM 或任何网络接口；催收函中的联系人姓名、电话与缺失邮箱均保留占位符，发送前须人工补全复核。
- **受限本地读写**：只读用户指定的 CSV（≤ 20 MB），仅写入 `$DSH_HOME/dsh-ar-collection/letters/` 与 `exports/`，永不改动原 CSV。
- **业务边界**：不做多币种折算、利息/违约金计算、坏账准备计提或法律意见，也不直接读取 PDF/Excel（请先导出 CSV）。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（零运行时依赖）
- **Peer Dependencies**：`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`

## 扩展与进阶

可通过 `days` 自定义 3 个严格递增的正整数阶梯（如 `[3,5,10]` 或 `[10,20,45]`），通过 `DSH_AR_COLLECTION_HOME` 覆盖测试落盘目录，并执行 `pnpm run quickstart` 复跑内置 8 行样例核对金标。

## FAQ

- **催收函会自动发送给客户吗？**
  不会。`collection_letters` 仅在本地生成 `.txt` 草稿，不联网、不调用外部系统，所有联系人占位符须人工核对补全后再由财务自行发送。
- **最低金额门槛 `min_amount_cents` 按单张发票还是按客户算？**
  按**客户应催总额**计算；低于阈值的客户整户跳过，若全部客户均被过滤则报 `E_COLLECTION_EMPTY`。
- **已结清的发票会进入催收计划或生成函件吗？**
  默认 `include_settled=false` 不进入计划；设为 `true` 时已结清客户会在计划与导出中标为 `已结清`，但仍不会生成催收函。

## 生态与互操作

与 `dsh-ar-aging`（应收账龄分析）、`dsh-ap-three-way`（应付三单匹配）及 `dsh-bankrec` 共同构成 PerryLink 本地财务工具链。完整 99 个插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

- 本地验证：`pnpm run check`（依次执行 `lint`、`typecheck`、`test` 与 `gate`）
- 许可证：Apache-2.0（见 [LICENSE](LICENSE)）

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ar-collection)
<!-- /automd:footer -->

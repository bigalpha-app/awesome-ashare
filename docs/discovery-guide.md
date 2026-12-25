# GitHub 量化开源项目检索与收录优化指南

本文档记录 `awesome-ashare` 在持续发现、筛选与增量收录 GitHub 量化开源项目时的检索策略，总结历史漏检复盘结论，避免后续巡检重复踩坑。

---

## 一、 历史漏检复盘（2026-12-25 案例）

在 2026-12-24 的全量 GitHub 增量检索中，我们对 18 个 2025–2026 年前沿自进化 AI 量化与多智能体交易开源项目（含 `QuantaAlpha`、`AlphaAgent`、`FactorMiner`、`AlphaQCM`、`AlphaMemo`、`QuantHarness`、`Auto-Quant`、`openevolve`、`ShinkaEvolve`、`autoresearch` 等）出现了 **100% 漏检**。逐仓核对 GitHub 元数据后，归结为 5 个叠加盲区：

| 盲区类型 | 此前查询方式 | 漏检机理与实证 |
|---|---|---|
| **1. 过度依赖固定 Topics** | `topic:quantitative-finance` / `backtesting` / `algorithmic-trading` 等 | 学术论文官方仓与极客原型仓普遍不设 Topics（18 个项目中 **14 个 `topics: []`**）；另 3 个打了 `factor-mining`、`self-evolving`、`agentic-ai` 等新词，与传统金融 Topic 词面完全不重合。 |
| **2. 英文通用仓 Star 门槛过高 + Top30 截断** | `stars:>=400~800` 且 `per_page=30` | 顶会论文代码仓与新兴范式移植（如 2026 年 Karpathy `autoresearch` 量化移植潮）早期 Star 普遍在 10–450 之间（18 个中有 12 个 < 400★，连 452★ 的 `AlphaAgent` 和 404★ 的 `Auto-Quant` 均被 `>=500` 挡在门外）。 |
| **3. 英文关键词多词隐式 `AND` 陷阱** | `quant factor alpha backtest python OR rust` | GitHub Search 空格默认逻辑 `AND`，要求同时命中全部 4 个词；即便是 1,740★ 的 `QuantaAlpha`（缺 `backtest`）或 Description 留空的 `Auto-Quant` / `AlphaMemo` 也会全部漏掉。 |
| **4. 低门槛查询全绑定中文词** | `stars:>=30~100` 仅用于 `A股 / 量化 / 通达信 / QMT` 等中文词 | 许多实际以 **沪深 300 / 中证 500 / 中证 1000** 为评测基准、甚至自带 Tushare A 股管线的学术仓（`AlphaAgent`、`QuantaAlpha`、`AlphaQCM`、`AlphaMemo`），其 GitHub Name/Description 均为纯英文或留空。 |
| **5. 跨领域外溢与时间窗边界** | 仅搜量化词 + `pushed:>=2025-06-01` | 上游通用 AI 进化底座（`karpathy/autoresearch`、`openevolve`、`ShinkaEvolve`）元数据不含任何金融词；论文代码仓常在录用发布后趋于稳定，容易被严格 `pushed` 时间窗误切。 |

---

## 二、 后续增量检索优化策略（推荐查询矩阵）

后续定期巡检建议采用 **「四轨道并行检索」**，避免单一维度的系统性盲区：

### 轨道 A：A 股本土实战与基础设施（低 Star 门槛，中文 + 协议/柜台词）
- `A股 量化 OR 因子 OR 选股 pushed:>=YYYY-MM-DD stars:>=30`
- `通达信 OR tdx OR QMT OR miniqmt OR xtquant OR PTrade pushed:>=YYYY-MM-DD stars:>=20`
- `缠论 OR 龙虎榜 OR 涨停 OR 可转债 pushed:>=YYYY-MM-DD stars:>=20`
- `A股 MCP OR Skill OR Agent pushed:>=YYYY-MM-DD stars:>=20`
- `topic:a-share stars:>=20`、`topic:a-shares stars:>=20`、`topic:china-stock-market stars:>=20`（注意：GitHub Search 不支持用 `OR` 拼接多个 `topic:` 限定符，需分条查询）

### 轨道 B：学术前沿与 AI 因子/策略挖掘（拆开短语 `OR`，不强制 Topic，低 Star 门槛）
> 核心原则：**绝不把 4 个以上通用词堆成一条隐式 `AND` 查询**，而是拆成聚焦短语 + 宽松领域词，且将门槛下探至 `stars:>=10` 并适度放宽 `pushed` 时间窗：

- `("factor mining" OR "alpha mining" OR "alpha discovery" OR "formulaic alpha") stars:>=10`
- `("self-evolving" OR "evolutionary") ("alpha" OR "quant" OR "trading strategy") stars:>=10`
- `("autoresearch") ("trading" OR "quant" OR "strategy" OR "alpha") stars:>=5`
- `("multi-agent" OR "agentic") ("quantitative finance" OR "trading" OR "factor research") stars:>=30`
- `(qlib OR "CSI 300" OR "CSI 500" OR "CSI 1000") ("alpha" OR "factor" OR "agent") stars:>=10`
- `("financial" OR "quant" OR "stock") ("MCP" OR "Model Context Protocol") stars:>=20`

### 轨道 C：论文与行业调研反查（解决「零金融词 + 空 Description」盲区）
对于学术界与通用 AI 外溢项目，GitHub 关键词搜索天然存在天花板，必须结合外部文献源反查官方仓库：
1. **顶会与 arXiv 季度巡检**：按季度检索 `arXiv (q-fin.TR / q-fin.PM / q-fin.CP / cs.AI)` 及 NeurIPS / ICML / KDD / ACL / EMNLP 中的量化与自主科研论文，直接从论文首页/摘要提取 GitHub 链接（绕过无 Topics、空 Description 的限制）。
2. **上游范式外溢追踪**：对引爆量化社区移植潮的通用 AI 底座（如 `AlphaEvolve` → `openevolve` → `quantevolve`，`autoresearch` → 各量化移植仓），通过 GitHub Network / Forks 或搜索 `inspired by <upstream>` 顺藤摸瓜。
3. **高价值作者/实验室追踪**：定期回访核心团队（如 Microsoft Qlib/RD-Agent、AI4Finance、TauricResearch、HKUDS、上财/清华/北大/厦大/中大等高频开源课题组）的新仓库。

### 轨道 D：通用量化底座补漏（中 Star 门槛，按语言与细分能力分桶）
- `topic:quantitative-finance stars:>=200`（翻页或按 `updated` 排序，避免永远只看前 30 个老牌仓库）
- `topic:backtesting stars:>=200` / `topic:algorithmic-trading stars:>=200`
- `topic:portfolio-optimization stars:>=200` / `topic:technical-analysis stars:>=200`

---

## 三、 收录与归档标准作业流程（SOP）

1. **去重与纯度过滤**：
   - 先与 `data/projects.json` 和 `data/excluded.json` 交叉去重。
   - 核查 README 与源码质量：剔除无 README 的空壳复现、纯教学 Demo 或与量化完全无关的通用项目（确需排除的透明记录在 `data/excluded.json`）。
2. **分类原则（少增分类、善用标签）**：
   - 优先融入 `data/categories.json` 现有的十大主分类与既有二级分类，避免因短期热点频繁膨胀目录层级。
   - 跨分类的新兴技术主线（如 `自进化`、`MCP`、`Agent Skill`、`多智能体`）优先通过 `tags` 与 `src/lib/data.ts` 中的 `QUICK_TAGS` 提供一键横向筛选。
3. **唯一数据源与个人收件箱（单向流）**：
   - `data/overrides.json` 是本站唯一主数据源；`npm run sync:stars` 默认直接按 `data/overrides.json` 批量拉取健康度与星标，不强绑定任何个人 GitHub Stars List。
   - 如希望把个人 GitHub Stars List 当作随手收藏的「单向收件箱（Inbox）」，只需在仓库 Actions Variables 配置可选的 `INBOX_LIST_ID`；每周 Discovery 会自动将其作为最高优先级 `Track-0:Inbox` 捞入同一个候选 PR，无需反向回写个人 List。
4. **本地编译与验证**：
   ```bash
   npm run sync:stars && npm run gen:readme && npm run typecheck && npm run lint && npm run build
   ```
   确认 `sync:stars` 无遗漏未分类仓库（`uncurated` 为 0）且静态站构建无报错后再提交发布。

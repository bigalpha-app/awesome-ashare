# Awesome A-Share · A股量化开源生态精选

[![Awesome](https://awesome.re/badge.svg)](https://awesome.re) [![Projects](https://img.shields.io/badge/Projects-379-1A4BFF.svg)](https://bigalpha-app.github.io/awesome-ashare/) [![Papers](https://img.shields.io/badge/Papers-22-7C3AED.svg)](https://bigalpha-app.github.io/awesome-ashare/papers/) [![A-Share](https://img.shields.io/badge/A--Share_Direct-228-DC2626.svg)](https://bigalpha-app.github.io/awesome-ashare/?market=ashare_direct) [![Website](https://img.shields.io/badge/Website-Live-059669.svg)](https://bigalpha-app.github.io/awesome-ashare/)

> 面向中国 A 股量化研究与工程落地的开源生态精选目录，当前收录 **379** 个高质量开源项目（其中 **228** 个直连或显式适配 A 股，附 **40** 篇源码级实测工程注解）与 **22** 篇 AI 量化核心前沿论文。
>
> 🌐 **交互式检索网站（支持瞬时搜索、市场分层、标签筛选与 TDX 协议血缘图）**：<https://bigalpha-app.github.io/awesome-ashare/>

---

## 目录

- [行情数据与协议 — Data & Feeds](#行情数据与协议-data-feeds) (48)
- [回测与实盘交易框架 — Backtest & Trading Engines](#回测与实盘交易框架-backtest-trading-engines) (48)
- [AI Agent 与智能投研 — AI Agents & Research](#ai-agent-与智能投研-ai-agents-research) (60)
- [Agent Skills 与金融 MCP — Skills & Financial MCP](#agent-skills-与金融-mcp-skills-financial-mcp) (50)
- [因子工程、ML 与金融大模型 — Factors, ML & Foundation Models](#因子工程ml-与金融大模型-factors-ml-foundation-models) (54)
- [A 股选股、复盘与特色生态 — A-Share Workflows & Alpha](#a-股选股复盘与特色生态-a-share-workflows-alpha) (42)
- [技术指标、组合优化与风控 — Indicators, Portfolio & Risk](#技术指标组合优化与风控-indicators-portfolio-risk) (23)
- [金融终端与可视化 — Terminals & Visualization](#金融终端与可视化-terminals-visualization) (17)
- [舆情监控与资讯雷达 — News, Sentiment & Macro](#舆情监控与资讯雷达-news-sentiment-macro) (8)
- [量化学习、研报复现与导航 — Learning & Awesome Lists](#量化学习研报复现与导航-learning-awesome-lists) (29)
- [前沿论文与核心方法论精选](#前沿论文与核心方法论精选) (22)
- [数据层血缘：通达信（TDX 7709）三大技术路线](#数据层血缘通达信tdx-7709三大技术路线)
- [本地开发与部署](#本地开发与部署)

---

## 数据层血缘：通达信（TDX 7709）三大技术路线

```text
路线一 (pytdx 谱系):    rainx/pytdx [已归档] ──► tdxpy ──► mootdx [2024停更]
                                                  └──────► jiangtaovan/tdxrs (Rust+PyO3)

路线二 (injoyai 谱系):  injoyai/tdx (Go 基石) ──► oficcejo/tdx-api (Docker REST)
                           └─ 启发独立实现 ─────► electkismet/eltdx (Rust+Py+MCP 标杆)

路线三 (独立逆向):      bensema/gotdx (Go, 50+ 命令覆盖王者 + F10)
                        jing2uo/tdx2db (Go, 30s 极速建 DuckDB)
                        yanwei99521/easy-tdx (Py, 行情 + 离线 + MyTT)
                        minionszyw/xmtdx (Py, 零依赖两步握手) / reload_rustdx (Rust 离线)
```

完整交互式血缘图谱与 8 项目协议能力矩阵见网站专题页：[生态图谱与选型指南](https://bigalpha-app.github.io/awesome-ashare/ecosystem/)。

## 行情数据与协议 (Data & Feeds)

> 通达信 7709 协议多语言实现、免费 A 股行情接口 SDK、本地数据湖、Level2 数据与自动化采集管线。

### 通达信（TDX）协议与解析

- ⭐ [**injoyai/tdx**](https://github.com/injoyai/tdx) (876★ · Go) `A股专属` — Go 生态通达信协议解析基石，v1/v2 双线维护，覆盖主行情、扩展市场、集合竞价与财务数据包。 *（实测注：Go 侧 TDX 协议核心参考实现，tdx-api 与 eltdx 均受其架构启发，2026 年持续修正 K 线时间与财务字段细节。）*
- ⭐ [**electkismet/eltdx**](https://github.com/electkismet/eltdx) (873★ · Rust) `A股专属` — Rust + Python 通达信 A 股行情协议库，支持快照、分时、逐笔、K 线、集合竞价与 HTTP/WebSocket/MCP 服务。 *（实测注：代码质量与单元测试覆盖度在 TDX 开源生态中居前，原 Python 实现现已演进为 Rust 内核 + Python 绑定。）*
- ⭐ [**jing2uo/tdx2db**](https://github.com/jing2uo/tdx2db) (485★ · Go) `A股专属` — Go 编写的高速通达信 A 股行情入库工具，30 秒搭建个人本地 DuckDB 日线行情数据库。 *（实测注：数据管道设计简洁高效，专注 .day/日线快速落库；使用历史早期数据时需留意成交量溢出边界版本。）*
- ⭐ [**bensema/gotdx**](https://github.com/bensema/gotdx) (366★ · Go) `A股专属` — Go 语言完全独立逆向的通达信 7709 协议客户端，覆盖 50+ 命令（主行情、扩展市场、MAC、F10、财务、板块）并自带 Web Viewer。 *（实测注：TDX 协议命令覆盖最全的开源参考实现之一（50+ 命令），服务器列表与边界防护维护活跃。）*
- [**jones2000/HQChart**](https://github.com/jones2000/HQChart) (3.4k★ · JavaScript) `多市场含A股` — [待审] HQChart - H5, 微信小程序 沪深/港股/数字货币/期货/美股 K线图(kline),走势图,缩放,拖拽,十字光标,画图工具,截图,筹码图. 分析家语法,通达信语法,(麦语法),第3方数据替换接口
- [**mootdx/mootdx**](https://github.com/mootdx/mootdx) (2.5k★ · Python) `A股专属` — 基于 pytdx/tdxpy 封装的 Python 通达信高层接口库，集成在线行情、离线 .day 读取与财务数据包下载。 *（实测注：经典 Python TDX 封装，但已自 2024-07 起停更；新项目建议优先评估 eltdx 或 xmtdx。）*
- [**rainx/pytdx**](https://github.com/rainx/pytdx) (1.6k★ · Python) `A股专属` `[Archived]` — Python 通达信 7709 协议最早的开源逆向实现之一，是 mootdx 等众多后续项目的协议知识起点。 *（实测注：已于 2020 年正式归档（Archived）且不再维护，仅作协议逆向历史参考。）*
- [**oficcejo/tdx-api**](https://github.com/oficcejo/tdx-api) (1.0k★ · Go) `A股专属` — 基于 injoyai/tdx 封装的 Go 通达信行情 REST API 服务，支持 Docker 一键本地部署与 30+ 实时/K 线接口。 *（实测注：适合跨语言快速通过 HTTP 调用通达信行情；底层协议能力继承自 injoyai/tdx。）*
- [**jiangtaovan/tdxrs**](https://github.com/jiangtaovan/tdxrs) (535★ · Rust) `A股专属` — 使用 Rust + PyO3/maturin 重构的高性能通达信行情解析库，无缝兼容 tdxpy 的 Python API。
- [**North-hub32/confident-ai**](https://github.com/North-hub32/confident-ai) (445★ · Rust) `A股专属` — [待审] Confident AI; machine learning confidence calibration toolkit for Python; prediction scoring, uncertainty estimation and
- [**xbfighting/tdx2db**](https://github.com/xbfighting/tdx2db) (186★ · Python) `A股专属` — Python 实现的通达信 A 股行情快速入库工具，支持日线及多周期分钟线历史数据本地落库。
- [**quant1x/gotdx**](https://github.com/quant1x/gotdx) (87★ · Go) `A股专属` — Go 语言实现的通达信行情协议整合库，面向量化数据采集与本地工具开发。
- [**minionszyw/xmtdx**](https://github.com/minionszyw/xmtdx) (61★ · Python) `A股专属` — 零运行时依赖的 Python 通达信 7709/TCP 协议客户端，支持两步握手、逐笔分页去重、涨跌停与 L1 资金流。 *（实测注：在逐笔分页边界去重、两步握手兼容性与全市场涨跌家数口径上做了细致工程校准。）*
- [**yanwei99521/easy-tdx**](https://github.com/yanwei99521/easy-tdx) (42★ · Python) `A股专属` — 零注册、无需 API Key 的 Python 通达信行情工具包，集在线抓取、离线 .day 读取与 70+ MyTT 指标于一体。 *（实测注：原 handsomejustin/easy_tdx 迁移至现仓库，内置指标注册表与连接熔断机制。）*
- [**bxb1337/reload_rustdx**](https://github.com/bxb1337/reload_rustdx) (1★ · Rust) `A股专属` — Rust 编写的高性能 CLI 工具，用于批量解析与转换通达信本地二进制日线（.day）数据文件。

### A 股综合行情 SDK

- ⭐ [**akfamily/akshare**](https://github.com/akfamily/akshare) (24.0k★ · Python) `多市场含A股` — 最受欢迎的开源 Python 财经数据接口库，覆盖 A 股、期货、基金、债券、宏观与另类数据，生态极其完善。 *（实测注：社区最活跃的免费 Python 财经数据源，多为公开网页/接口聚合，生产级落地建议配合本地落库与限频。）*
- ⭐ [**waditu/tushare**](https://github.com/waditu/tushare) (15.5k★ · Python) `A股专属` — 国内知名度最高的 A 股历史与基本面数据工具包（Tushare Pro 生态），结构化财务与行情接口规整。 *（实测注：开源仓库本身更新较少，核心能力依托 Tushare Pro 积分制云接口；适合作为对照或补充基本面数据源。）*
- ⭐ [**simonlin1212/a-stock-data**](https://github.com/simonlin1212/a-stock-data) (12.8k★ · Python) `A股专属` — 面向 AI Agent 与量化的 A 股全栈数据工具包，整合 37 数据源与 106 端点（含北交所、逐笔、研报、打板、转债与宏观）。
- ⭐ [**1nchaos/adata**](https://github.com/1nchaos/adata) (5.5k★ · Python) `A股专属` — 专注 A 股的免费开源多源聚合数据库接口，自动多源融合与容错，覆盖 K 线、概念板块、资金流与基本面。
- [**shidenggui/easyquotation**](https://github.com/shidenggui/easyquotation) (5.5k★ · Python) `多市场含A股` — 极简 Python 实时行情抓取库，支持新浪、腾讯（含港股）与集思录可转债/分级基金快照。
- [**Micro-sheep/efinance**](https://github.com/Micro-sheep/efinance) (4.2k★ · Python) `多市场含A股` — 轻量易用的 Python 财经数据抓取库，快速获取 A 股、基金、债券与期货实时及历史行情。
- [**mpquant/Ashare**](https://github.com/mpquant/Ashare) (4.0k★ · Python) `A股专属` — 极简单文件 A 股免费行情 API，融合新浪与腾讯双数据源并自动故障切换，直接返回 Pandas DataFrame。
- [**zhangxiangliang/stock-api**](https://github.com/zhangxiangliang/stock-api) (2.1k★ · TypeScript) `多市场含A股` — TypeScript 跨市场行情查询工具，支持 A 股、美股、港股与场内基金，可通过 Node.js、浏览器、CLI 或 MCP 接入。
- [**chengzuopeng/stock-sdk**](https://github.com/chengzuopeng/stock-sdk) (2.1k★ · TypeScript) `多市场含A股` — 面向前端与 Node.js 的零依赖 TypeScript 股票数据 SDK，无需 Python 或后端即可拉取 A 股等行情。
- [**kingschan1204/istock**](https://github.com/kingschan1204/istock) (840★ · Java) `A股专属` — 基于 Spring Boot + Vue 的 Java A 股数据爬虫与历史行情入库管理系统。
- [**tickflow-org/tickflow**](https://github.com/tickflow-org/tickflow) (658★ · Python) `多市场含A股` — 面向 A 股、美股与港股的专业金融数据 Python SDK，提供实时行情、K 线与 ETF 数据接口。
- [**zzquant/zzshare**](https://github.com/zzquant/zzshare) (503★ · Python) `A股专属` — 自在量化开源的免费 A 股量化数据接口库，主打轻量与开箱即用。
- [**felixglow/Stock**](https://github.com/felixglow/Stock) (328★ · Python) `A股专属` — 基于 Python 线程池在终端并发实时拉取与监控 A 股股价的轻量脚本工具。
- [**mouday/stock-open-api**](https://github.com/mouday/stock-open-api) (188★ · Python) `A股专属` — 聚合互联网公开行情接口的轻量 Python 股票数据抓取封装库。
- [**StellarDust-AI/miniqmt-tushare-xtquant-Ashare**](https://github.com/StellarDust-AI/miniqmt-tushare-xtquant-Ashare) (103★ · Python) `A股专属` — 整合 Ashare 免费双源行情、Tushare 结构化数据与 MiniQMT/xtquant 实盘接口的 A 股组合工具包。
- [**ChuYiCui1/AshareHub**](https://github.com/ChuYiCui1/AshareHub) (24★ · Python) `A股专属` — Pythonic 风格的中国市场数据 SDK，统一访问 A 股、ETF、指数、财务、资金流与实时行情。

### 本地数据湖与采集管线

- ⭐ [**hello245m/free-stockdb**](https://github.com/hello245m/free-stockdb) (3.3k★ · HTML) `A股专属` — 面向 A 股日 K、分钟 K 与 ETF 分钟数据的本地量化数据库引擎，集成增量同步、复权、批量查询、指标与轻量回测。
- ⭐ [**man-group/ArcticDB**](https://github.com/man-group/ArcticDB) (3.2k★ · C++) `通用底座` — 全球知名量化对冲基金 Man Group 开源的高性能无服务器 DataFrame 时序数据库，C++ 内核 + Python API。
- ⭐ [**rootSunc/CNEquity**](https://github.com/rootSunc/CNEquity) (1.3k★ · Python) `A股专属` — 开源 A 股本地数据湖（DuckDB/Parquet），内置 86 个日更数据集、复权、历史成分、PIT 溯源与原生 MCP，免注册使用。 *（实测注：离线架构审计显示其数据契约、strict_adj 校验与 PIT 口径定义极为严谨；注意历史回填行属 reconstructed 级别而非实时观测 strict PIT。）*
- ⭐ [**electkismet/AxData**](https://github.com/electkismet/AxData) (396★ · Python) `A股专属` — eltdx 同作者开源的 A 股多源量化数据库框架，统一聚合通达信、巨潮资讯、腾讯、新浪、东方财富、财联社等公开数据源。
- ⭐ [**zer0quant/zer0share**](https://github.com/zer0quant/zer0share) (203★ · Python) `A股专属` — 面向 A 股、期货与期权的本地化现代数据管道：Tushare Pro 拉取 → Parquet 分区存储 → DuckDB 高速查询与增量定时调度。
- ⭐ [**submato/ashare-l2**](https://github.com/submato/ashare-l2) (32★ · Python) `A股专属` — A 股 Level2 高频数据（十档盘口、逐笔委托、逐笔成交 CSV，2017 年至今）免费下载索引与 Python 读取样例。
- [**asxinyu/Stock**](https://github.com/asxinyu/Stock) (437★ · C#) `A股专属` — 中国 A 股 2000–2018 年历史基础信息与日线交易数据归档仓库（C# 工具与静态数据集）。
- [**YangSal/ashares_data_collect**](https://github.com/YangSal/ashares_data_collect) (47★ · Python) `A股专属` — 自动化 A 股金融数据采集平台，支持行情/财务/Tick 的 DAG 编排、定时调度与自动查漏补缺。

### 同花顺 / 雪球 / 全球行情源

- ⭐ [**Hithink-Tech-Org/Financial-API**](https://github.com/Hithink-Tech-Org/Financial-API) (8.2k★ · HTML) `A股专属` — 同花顺官方推出的 A 股金融数据服务，提供实时/历史行情、财报、板块与涨停数据，原生支持 API、MCP、CLI 与 Python。
- [**JerBouma/FinanceDatabase**](https://github.com/JerBouma/FinanceDatabase) (9.8k★ · Python) `外盘参考` — 收录全球 30 万+ 证券标的（股票、ETF、基金、指数、外汇与加密资产）的分类元数据检索库。
- [**decaywood/XueQiuSuperSpider**](https://github.com/decaywood/XueQiuSuperSpider) (2.5k★ · Java) `多市场含A股` — Java 实现的雪球网组合调仓、讨论与行情信息分布式爬虫。
- [**simonlin1212/global-stock-data**](https://github.com/simonlin1212/global-stock-data) (2.1k★ · Python) `外盘参考` — 面向 AI 编程助手的美股与全球市场数据工具包，主打官方源优先、零鉴权与合规级别标注。
- [**uname-yang/pysnowball**](https://github.com/uname-yang/pysnowball) (1.9k★ · Python) `多市场含A股` — 雪球股票数据 Python 接口封装，获取实时行情、资金流、公告、机构评级与财务指标。
- [**zsrl/pywencai**](https://github.com/zsrl/pywencai) (906★ · JavaScript) `A股专属` — 通过 Python 获取同花顺问财自然语言选股与条件筛选结果的效率工具。 *（实测注：因问财上游风控策略调整，当前版本必须手动配置登录 Cookie 方可调用。）*
- [**AllTick-Official/alltick-realtime-forex-crypto-stock-tick-finance-websocket-api**](https://github.com/AllTick-Official/alltick-realtime-forex-crypto-stock-tick-finance-websocket-api) (633★ · Java) `外盘参考` — AllTick 实时行情 REST/WebSocket 接口示例集，覆盖美港股、外汇、大宗商品与加密货币逐笔行情。
- [**panghu11033/thsdk**](https://github.com/panghu11033/thsdk) (420★ · Python) `多市场含A股` — 同花顺协议 Python 同步证券数据 SDK，覆盖股/指/基/债/期权/板块与问财选股及自选管理。 *（实测注：2.0 版本已改为封装闭源 native 动态库（hq.so/dll）；1.x 纯协议参考对理解同花顺竞价异动类型表颇有价值。）*
- [**longbridge/developers**](https://github.com/longbridge/developers) (67★ · TypeScript) `外盘参考` — 长桥证券（Longbridge）OpenAPI 开发者文档与多语言行情/交易接口生态站点。

## 回测与实盘交易框架 (Backtest & Trading Engines)

> 国产与国际开源回测引擎、事件驱动与向量化交易系统，以及 MiniQMT、PTrade、CTP 等实盘柜台接口。

### 国产 / A 股全流程框架

- ⭐ [**vnpy/vnpy**](https://github.com/vnpy/vnpy) (46.9k★ · Python) `多市场含A股` — 国内最具影响力的开源 Python 量化交易平台框架，事件驱动架构，涵盖 CTA、组合策略、期权与多柜台实盘。 *（实测注：国内期货/商品 CTA 实盘最成熟的开源框架，模块生态完备，股票实盘需配对应券商网关。）*
- ⭐ [**ricequant/rqalpha**](https://github.com/ricequant/rqalpha) (7.0k★ · Python) `A股专属` — 米筐科技开源的可扩展 Python 事件驱动量化回测与交易框架，支持 A 股、期货与可转债，通过 Mod 插件机制灵活对接实盘柜台。
- ⭐ [**wondertrader/wondertrader**](https://github.com/wondertrader/wondertrader) (6.5k★ · C++) `多市场含A股` — C++ 核心驱动、Python 策略层的机构级一站式量化研发与低延迟交易框架，覆盖 CTA/HFT/SEL 引擎。
- ⭐ [**fasiondog/hikyuu**](https://github.com/fasiondog/hikyuu) (3.9k★ · C++) `A股专属` — 基于 C++ 内核与 Python 接口的高性能 A 股量化交易与系统化回测框架，组件解耦且执行速度极快。
- ⭐ [**akfamily/akquant**](https://github.com/akfamily/akquant) (2.8k★ · Python) `多市场含A股` — AKShare 团队推出的 Rust + Python 高性能开源量化回测与交易框架，原生衔接 AKShare 生态。
- ⭐ [**khscience/OSkhQuant**](https://github.com/khscience/OSkhQuant) (1.8k★ · Python) `A股专属` — 看海量化开源版 A 股桌面回测软件（PyQt5），免开户免 QMT，支持 BaoStock/Tushare/通达信导入本地 DuckDB 一键出报告。 *（实测注：v2.2+ 已弃 CSV/假实盘桩改用本地 DuckDB，补齐涨跌停拒单与分段税费；偏技术指标/缠论择时回测，暂不含动态截面选股。）*
- ⭐ [**kay-ou/SimTradeLab**](https://github.com/kay-ou/SimTradeLab) (358★ · Python) `A股专属` — 受恒生 PTrade 架构启发的本地开源 Python 事件驱动 A 股回测框架，便于 PTrade 实盘策略在本地离线研发与高效验证。
- [**bbfamily/abu**](https://github.com/bbfamily/abu) (19.5k★ · Python) `多市场含A股` — 阿布量化开源 Python 量化交易系统，内置择时、选股、仓位管理与机器学习模块，支持股票/期货/期权。
- [**yutiansut/QUANTAXIS**](https://github.com/yutiansut/QUANTAXIS) (11.5k★ · Python) `多市场含A股` — 老牌国产全栈本地量化解决方案，覆盖股票/期货/期权的数据采集、分布式调度、回测、模拟与多账户可视化。
- [**zvtvz/zvt**](https://github.com/zvtvz/zvt) (4.4k★ · Python) `A股专属` — 经典国产模块化 Python 量化框架，集多源数据录制、统一领域模型、因子计算、策略回测与交互看板于一体。
- [**tkfy920/qstock**](https://github.com/tkfy920/qstock) (2.0k★ · Python) `A股专属` — 面向个人研究者的轻量 A 股量化投研包，集成数据获取、可视化绘图、选股与简易回测模块。
- [**QuantFans/quantdigger**](https://github.com/QuantFans/quantdigger) (1.8k★ · Python) `多市场含A股` — 早期国产 Python 开源量化回测框架，支持股票与期货事件驱动回测及图表展示。
- [**FinHackCN/finhack**](https://github.com/FinHackCN/finhack) (1.3k★ · Python) `A股专属` — 易于扩展的国产全流程量化金融框架，贯通数据采集、因子计算/挖掘、机器学习、策略回测到实盘接入。
- [**xxjwxc/shares**](https://github.com/xxjwxc/shares) (673★ · PLpgSQL) `A股专属` — Go + UniApp 构建的开源 A 股量化选股与交易辅助系统，包含数据库结构与移动端界面。
- [**AlphaPilotHQ/apilot**](https://github.com/AlphaPilotHQ/apilot) (300★ · Python) `多市场含A股` — 自带免费数据源的开源量化交易引擎，覆盖 A 股、美股与加密资产，支持从因子研究到实盘执行。
- [**mvpbaggio/backtest-system**](https://github.com/mvpbaggio/backtest-system) (2★ · Python) `A股专属` — 专注严谨验证的 A 股轻量回测框架，集成 easy-tdx 数据、自研前复权、7 窗样本外 Walk-Forward 与真实交易成本。

### 券商实盘与柜台接口

- ⭐ [**shidenggui/easytrader**](https://github.com/shidenggui/easytrader) (10.3k★ · Python) `A股专属` — A 股个人实盘自动化报单经典工具，支持同花顺客户端、MiniQMT、雪球模拟与跟踪聚宽/米筐组合。
- ⭐ [**shinnytech/tqsdk-python**](https://github.com/shinnytech/tqsdk-python) (5.2k★ · Python) `A股专属` — 天勤量化（TqSdk）官方 Python 开发包，国内商品与股指期货实时行情、历史回测与实盘交易标杆工具。
- ⭐ [**openctp/openctp**](https://github.com/openctp/openctp) (3.0k★ · C++) `A股专属` — 国内全柜台 CTPAPI 兼容中间层，让 CTP 程序无缝对接中泰 XTP、华鑫奇点 TORA、东方 OST、东财 EMT 等证券柜台。
- ⭐ [**litaolemo/xtquant_big_convert**](https://github.com/litaolemo/xtquant_big_convert) (837★ · Python) `A股专属` — 将券商完整版 QMT（大 QMT）接口无缝转接兼容 MiniQMT（xtquant）调用协议的桥接工具，突破部分券商不开通 MiniQMT 的限制。
- ⭐ [**quant-king299/EasyXT**](https://github.com/quant-king299/EasyXT) (764★ · Python) `A股专属` — 面向券商 MiniQMT（xtquant）的二次开发封装库，统一接口、智能参数校验与错误处理，大幅降低实盘接入门槛。
- ⭐ [**liqimore/quant-qmt-proxy**](https://github.com/liqimore/quant-qmt-proxy) (224★ · Python) `A股专属` — 跨平台 QMT/xtquant 量化代理（gRPC / REST / WebSocket），同时兼容 MiniQMT 与完整版大 QMT，让 Linux/macOS 策略端远程查行情与报单。
- [**timercrack/trader**](https://github.com/timercrack/trader) (8.5k★ · C) `A股专属` — 基于原生 CTP 网关（C/C++）与 Django 管理后台构建的期货自动交易与监控系统。
- [**shidenggui/easyquant**](https://github.com/shidenggui/easyquant) (3.7k★ · Python) `A股专属` — 与 easyquotation/easytrader 配套的事件驱动轻量 Python A 股量化行情与交易框架。
- [**sinall/StrategyEase-Python-SDK**](https://github.com/sinall/StrategyEase-Python-SDK) (1.3k★ · Python) `A股专属` — 策略易（StrategyEase）Python SDK，提供 A 股自动化报单与账户监控 HTTP API 接入。
- [**kay-ou/ptradeAPI**](https://github.com/kay-ou/ptradeAPI) (212★ · Python) `A股专属` — 面向恒生 PTrade 量化平台的策略开发、回测与实盘交易 API 文档与示例代码集合。
- [**breakhearts/jq2qmt**](https://github.com/breakhearts/jq2qmt) (181★ · Python) `A股专属` — 将聚宽（JoinQuant）模拟盘调仓信号自动同步至券商 QMT 实盘账户持仓的轻量实盘跟单桥接框架。
- [**atomat/10jqka-API**](https://github.com/atomat/10jqka-API) (98★ · Python) `A股专属` — 同花顺客户端底层交易协议研究实现，支持基础账户查询与可转债打新等实验性接口。
- [**quant-king299/JQ2PTrade**](https://github.com/quant-king299/JQ2PTrade) (58★ · Python) `A股专属` — 将聚宽（JoinQuant）Python 策略代码自动语法转换为恒生 PTrade 兼容格式的实盘迁移工具。

### 国际通用回测与执行引擎

- ⭐ [**nautechsystems/nautilus_trader**](https://github.com/nautechsystems/nautilus_trader) (32.9k★ · Rust) `通用底座` — 生产级 Rust 原生确定性事件驱动量化交易引擎，兼顾纳秒级回测复现与多交易所/多资产低延迟实盘。
- ⭐ [**mementum/backtrader**](https://github.com/mementum/backtrader) (24.0k★ · Python) `通用底座` — Python 最经典的事件驱动回测库，策略 API 直观灵活，内置数十种技术指标与绘图分析器。 *（实测注：生态教程最丰富，但上游自 2024 年后几乎停滞、A 股零原生支持（无涨跌停/T+1/分段费率），实盘集成大多过时。）*
- ⭐ [**QuantConnect/Lean**](https://github.com/QuantConnect/Lean) (23.2k★ · C#) `通用底座` — QuantConnect 开源的工业级算法交易与回测引擎（C#/Python），支持股票、期权、期货与外汇全流程回测与实盘。
- ⭐ [**polakowo/vectorbt**](https://github.com/polakowo/vectorbt) (10.3k★ · Python) `通用底座` — 基于 Numba 与 Pandas 的极速向量化量化研究引擎，可在数秒内完成成千上万组策略参数网格回测。
- ⭐ [**edtechre/pybroker**](https://github.com/edtechre/pybroker) (3.8k★ · Python) `通用底座` — 专为机器学习策略设计的 Python 量化回测框架，原生内置 Walk-Forward 样本外验证与 Bootstrap 显著性检验。
- ⭐ [**pmorissette/bt**](https://github.com/pmorissette/bt) (3.1k★ · Python) `通用底座` — 设计优雅的 Python 树状资产配置与多策略组合回测框架（与 ffn 同作者），特别适合 ETF 轮动、跨资产再平衡与风险平价回测。
- ⭐ [**stefan-jansen/zipline-reloaded**](https://github.com/stefan-jansen/zipline-reloaded) (2.1k★ · Python) `通用底座` — Quantopian Zipline 事件驱动与 Pipeline 因子引擎的现代活跃维护版，全面兼容新版 Python/Pandas，也是 ML4T 教材官方配套引擎。
- [**UFund-Me/Qbot**](https://github.com/UFund-Me/Qbot) (19.0k★ · Jupyter Notebook) `多市场含A股` — 支持本地部署的 AI 自动量化投研与交易机器人平台，整合多框架回测、因子与机器学习策略模板。
- [**questdb/questdb**](https://github.com/questdb/questdb) (17.6k★ · Java) `通用底座` — [待审] QuestDB is a high performance, open-source, time-series database
- [**StockSharp/StockSharp**](https://github.com/StockSharp/StockSharp) (11.3k★ · C#) `通用底座` — 成熟的 C#/.NET 开源算法交易平台，提供可视化策略设计器、历史回测与海量海外券商/交易所连接器。
- [**kernc/backtesting.py**](https://github.com/kernc/backtesting.py) (9.5k★ · Python) `通用底座` — 设计极其简洁优雅的 Python 轻量级策略回测库，交互式 Bokeh 净值与交易点可视化报告开箱即用。
- [**Mathieu2301/TickWire**](https://github.com/Mathieu2301/TickWire) (6.2k★ · TypeScript) `通用底座` — 面向 TypeScript 生态的开源行情数据、本地技术指标与策略回测工具包。
- [**0xemmkty/QuantMuse**](https://github.com/0xemmkty/QuantMuse) (3.1k★ · Python) `通用底座` — 集成 AI 辅助分析、实时行情处理与风险管理模块的综合量化交易系统。
- [**Lumiwealth/lumibot**](https://github.com/Lumiwealth/lumibot) (2.4k★ · Python) `外盘参考` — 面向实盘与 AI Agent 的 Python 交易框架，支持回测、模拟与对接 12+ 海外券商及交易所。
- [**tripolskypetr/backtest-kit**](https://github.com/tripolskypetr/backtest-kit) (83★ · TypeScript) `通用底座` — 结构清晰的 TypeScript 策略回测与实时执行引擎，支持无状态模块化策略编排。

### 跨市场 / 加密引擎参考

- [**Superalgos/Superalgos**](https://github.com/Superalgos/Superalgos) (5.9k★ · JavaScript) `外盘参考` — 全开源可视化加密货币算法交易与数据挖掘平台，具备图形化策略编排与集群回测能力。
- [**51bitquant/howtrader**](https://github.com/51bitquant/howtrader) (978★ · Python) `外盘参考` — 脱胎于 vn.py 架构的加密货币量化交易框架，支持策略研发、回测与主流交易所实盘部署。
- [**squidKid-deluxe/QTradeX-Algo-Trading-SDK**](https://github.com/squidKid-deluxe/QTradeX-Algo-Trading-SDK) (92★ · Python) `外盘参考` — 集成多目标优化引擎与回测模块的 AI 量化交易 SDK，支持对接 100+ 加密与衍生品交易所。
- [**AlephTX/aleph-tx**](https://github.com/AlephTX/aleph-tx) (81★ · Rust) `外盘参考` — Rust + Go 编写的永续合约交易基础设施，具备多交易所订单簿录制、按到达序精准回放与守护执行能力。

## AI Agent 与智能投研 (AI Agents & Research)

> 基于 LLM 与多智能体协同的股票深度投研、辩论决策、盘中盯盘与全自动分析工作台。

### 多智能体投研辩论框架

- ⭐ [**TauricResearch/TradingAgents**](https://github.com/TauricResearch/TradingAgents) (127.6k★ · TypeScript) `通用底座` — 现象级开源多智能体金融投研框架，模拟真实机构团队（基本面/技术面/新闻/情绪分析师 + 多空辩论 + 风控经理）协作决策。
- ⭐ [**virattt/ai-hedge-fund**](https://github.com/virattt/ai-hedge-fund) (65.3k★ · Python) `外盘参考` — 极高人气的开源 AI 对冲基金模拟框架，内置巴菲特、芒格、估值、技术面与风控等多个投资大师 Agent 联合投票。
- ⭐ [**HKUDS/Vibe-Trading**](https://github.com/HKUDS/Vibe-Trading) (44.4k★ · Python) `通用底座` — 港大数据科学实验室出品的个人多智能体交易助手，打通自然语言策略构想、自动回测与量化研究闭环。
- ⭐ [**hsliuping/TradingAgents-CN**](https://github.com/hsliuping/TradingAgents-CN) (33.5k★ · Python) `多市场含A股` — TradingAgents 中文增强版，深度适配国产大模型与 A/港/美股数据源，提供开箱即用的 Web 投研界面。
- ⭐ [**HKUDS/AI-Trader**](https://github.com/HKUDS/AI-Trader) (23.8k★ · Python) `通用底座` — 港大开源的 100% 全自动 Agent 原生交易实验框架，评测与运行大模型在真实市场环境下的自主交易表现。
- ⭐ [**AI4Finance-Foundation/FinGPT**](https://github.com/AI4Finance-Foundation/FinGPT) (21.9k★ · Jupyter Notebook) `通用底座` — 开源金融大语言模型全栈框架，涵盖金融语料管线、LoRA 轻量微调与多任务情绪/研报分析模型。
- ⭐ [**AI4Finance-Foundation/FinRobot**](https://github.com/AI4Finance-Foundation/FinRobot) (8.7k★ · Python) `通用底座` — AI4Finance 开源的企业级金融 AI Agent 平台，内置市场预测、财报深度研报生成与多角色投研工作流。
- ⭐ [**simonlin1212/TradingAgents-astock**](https://github.com/simonlin1212/TradingAgents-astock) (4.3k★ · Python) `A股专属` — 针对大 A 规则深度改造的多 Agent 投研框架，原生接入龙虎榜、游资、解禁等数据，由 7 位分析师按 A 股逻辑辩论决策。
- ⭐ [**Y-Research-SBU/QuantHarness**](https://github.com/Y-Research-SBU/QuantHarness) (2.9k★ · HTML) `通用底座` — QuantAgent（arXiv:2509.09995，石溪/CMU/UBC/耶鲁/复旦）官方仓，面向短周期与高频行情的价格驱动多智能体 LLM 交易框架。 *（实测注：原名 QuantAgent，现升级为 QuantHarness；由指标、形态、趋势与风控四类专业智能体协作分析价格微结构。）*
- [**ValueCell-ai/valuecell**](https://github.com/ValueCell-ai/valuecell) (11.1k★ · Python) `外盘参考` — 社区驱动的开源金融多智能体应用平台，支持模块化组合行情、研报与交易分析 Agent。
- [**HuaYaoAI/FinGenius**](https://github.com/HuaYaoAI/FinGenius) (2.8k★ · Python) `A股专属` — 面向 A 股市场博弈逻辑设计的多智能体投研应用，通过多视角研判与对抗推理生成标的诊断。
- [**oficcejo/aiagents-stock**](https://github.com/oficcejo/aiagents-stock) (2.2k★ · Python) `A股专属` — 复合多 AI 智能体 A 股盯盘与分析系统，集成游资龙虎榜跟踪、板块轮动预警、关键点位监测并预留 MiniQMT 接入。
- [**KylinMountain/TradingAgents-AShare**](https://github.com/KylinMountain/TradingAgents-AShare) (930★ · Python) `A股专属` — 基于 TradingAgents 架构扩展的 15 角色 A 股多智能体投研系统，支持全流程可视化、Claude Code 集成与 Docker 一键部署。
- [**liangdabiao/easy_investment_Agent_crewai**](https://github.com/liangdabiao/easy_investment_Agent_crewai) (680★ · Python) `A股专属` — 基于 AKShare 与 CrewAI 的 A 股 4 角色协同投研平台，自动整合行情、财务、资金流向与市场情绪输出报告。
- [**51bodila/Gemini-TradingAgents**](https://github.com/51bodila/Gemini-TradingAgents) (455★ · Python) `通用底座` — 结合 TradingAgents、Vibe-Trading 与 Google ADK 构建的多 Gemini 模型协同对冲基金投研工作台。
- [**oficcejo/tradingagents-cn-plus**](https://github.com/oficcejo/tradingagents-cn-plus) (193★ · Python) `多市场含A股` — TradingAgents-CN 运营增强版，扩展批量股票并行分析、会员点数计费与多用户部署能力。
- [**imanoop7/Financial-Analysis--Multi-Agent-Open-Source-LLM**](https://github.com/imanoop7/Financial-Analysis--Multi-Agent-Open-Source-LLM) (148★ · Python) `通用底座` — 基于开源本地大模型与多智能体协作的股票综合基本面与技术面分析工具。
- [**khakhasshi/LLM_QUANT_FACTORY**](https://github.com/khakhasshi/LLM_QUANT_FACTORY) (73★ · Python) `A股专属` — 可审计的多智能体 A 股因子研究与纯多头回测工厂，支持研究知识库沉淀、AutoCombine 因子合成与防过拟合记录。
- [**dongxnb/gupiao**](https://github.com/dongxnb/gupiao) (50★ · Python) `A股专属` — 基于多智能体架构的 A 股交易分析助手，分工完成技术面、基本面与风险评估后汇总决策建议。
- [**wangpage/quant-ashare**](https://github.com/wangpage/quant-ashare) (37★ · Python) `A股专属` — 定位机构级实践的 A 股量化实验系统，融合多智能体工作流、Barra 中性化与 Level2 微结构因子实现。
- [**Harvard-AI-and-Robotics-Lab/TradingAgent**](https://github.com/Harvard-AI-and-Robotics-Lab/TradingAgent) (2★ · Python) `通用底座` — 哈佛团队 TrustTrade（arXiv:2603.22567）官方实现，引入类人选择性共识与动态信息源加权以降低 LLM 交易智能体的决策不确定性。

### A 股 AI 盯盘与自动化分析

- ⭐ [**ZhuLinsen/daily_stock_analysis**](https://github.com/ZhuLinsen/daily_stock_analysis) (78.9k★ · Python) `多市场含A股` — 超高人气 LLM 多市场股票每日智能分析系统，聚合多源行情、实时新闻与决策看板，支持 GitHub Actions 零成本定时推送。
- ⭐ [**shy3130/tick-stock-panel**](https://github.com/shy3130/tick-stock-panel) (9.4k★ · Python) `A股专属` — 零运维自托管 A 股插件化量化工作台（DuckDB 底座），融合 LLM 辅助策略定制、个股分析、盘中监控与回测复盘。
- ⭐ [**ArvinLovegood/go-stock**](https://github.com/ArvinLovegood/go-stock) (8.5k★ · Go) `多市场含A股` — Go + Wails 打造的本地桌面 AI 股票分析工作台，支持 A/港/美/ETF K 线、15 路买卖点预警、提示词回测与本地 MCP。
- ⭐ [**simonlin1212/Vibe-Research**](https://github.com/simonlin1212/Vibe-Research) (4.4k★ · TypeScript) `多市场含A股` — 面向 A/港/美股的全功能 AI 投研工作台，整合自选持仓、每日复盘、产业研究、个股深挖、回测与 216 个数据端点，支持 Claude Code/Codex。
- ⭐ [**TNT-Likely/PanWatch**](https://github.com/TNT-Likely/PanWatch) (2.7k★ · Python) `多市场含A股` — 支持自托管与 PWA 的 AI 盯盘监控台，结合 TradingAgents 提供 A/港/美股持仓洞察与盘中异动推送。
- ⭐ [**ZhuLinsen/alphasift**](https://github.com/ZhuLinsen/alphasift) (844★ · Python) `多市场含A股` — 覆盖 A/美/港/日/韩/台/印 7 市场的 AI 量化选股与公开验真引擎，支持 YAML 多因子、公告排雷与 14 工具 MCP。
- [**24mlight/A_Share_investment_Agent**](https://github.com/24mlight/A_Share_investment_Agent) (2.5k★ · Python) `A股专属` — 面向 A 股投资决策辅助的开源 Python AI Agent 系统，提供多维度股票分析与策略研判工作流。
- [**jundizhou/easy-stock**](https://github.com/jundizhou/easy-stock) (2.2k★ · Go) `A股专属` — Go 构建的轻量级 A 股 AI 智能投研桌面工作台，主打本地运行与流畅行情交互。
- [**run-bigpig/jcp**](https://github.com/run-bigpig/jcp) (1.3k★ · Go) `A股专属` `[Archived]` — 韭菜盘（JCP AI），基于 Wails + Go + React 的桌面多 Agent 协作 A 股分析工具。 *（实测注：仓库已于 2026 年归档（Archived），可参考其 Wails + React 桌面端交互架构，不建议新部署依赖。）*
- [**YoungCan-Wang/WyckoffTradingAgent**](https://github.com/YoungCan-Wang/WyckoffTradingAgent) (804★ · Python) `A股专属` — 融合威科夫（Wyckoff）量价分析方法论的开源 AI 选股与交易智能体，提供 A 股扫描与 CLI 工作流。
- [**agentpit-io/hunter-community**](https://github.com/agentpit-io/hunter-community) (607★ · Python) `多市场含A股` — 开源本地化金融 AI Agent 工作台（社区版），支持 Docker Compose 部署与 MCP 工具扩展。
- [**x-pai/AlphaBot**](https://github.com/x-pai/AlphaBot) (412★ · Python) `多市场含A股` — 对话式 AI 智能股票分析助手，支持行情查询、指标解读与趋势辅助研判。
- [**hengruiyun/AI-Stock-Master**](https://github.com/hengruiyun/AI-Stock-Master) (400★ · Python) `多市场含A股` — 覆盖中/港/美三地的 AI 股票趋势分析平台，结合多维数据预分析与大模型解读。
- [**qilihei/StockAgent**](https://github.com/qilihei/StockAgent) (383★ · Python) `A股专属` — AI 驱动的智能量化分析与个股诊断智能体平台。
- [**yuanwang589-dev/deepseek-harness-quant**](https://github.com/yuanwang589-dev/deepseek-harness-quant) (380★ · Python) `A股专属` — 基于 DeepSeek 架构的 A 股低频量化决策系统，融合 Pitch 决策链、因子引擎与五池远期样本外验证机制。
- [**Ogannesson/ashare-llm-analyst**](https://github.com/Ogannesson/ashare-llm-analyst) (349★ · Python) `A股专属` — Python 编写的 A 股大语言模型智能分析工具，结合结构化行情数据生成投资洞察与个股研报。
- [**AnacondaKC/Aniu**](https://github.com/AnacondaKC/Aniu) (194★ · Python) `A股专属` — 结合东方财富妙想与 Agent 工作流的 A 股 AI 模拟炒股实验平台。
- [**SilentFleetKK/ai-market-pulse**](https://github.com/SilentFleetKK/ai-market-pulse) (177★ · Python) `多市场含A股` — 基于 AKShare 与 GitHub Pages 的零代码每日 AI 市场研报工具，一键将自选股清单转为每日复盘简报。
- [**HustWolfzzb/easyQuantify**](https://github.com/HustWolfzzb/easyQuantify) (127★ · Python) `A股专属` — 结合 RAG 知识库深度分析个股，并探索用视觉大模型（VLM）操控 PC 券商客户端实现自动化交易的实验框架。
- [**ZhiweiChen-coder/OpenAshare**](https://github.com/ZhiweiChen-coder/OpenAshare) (80★ · Python) `A股专属` — 新一代 A 股 AI 投研桌面，将个股行情、实时财经新闻与 AI 深度研判整合于单一联动视图。
- [**SnowWarri0r/laicai**](https://github.com/SnowWarri0r/laicai) (75★ · Python) `多市场含A股` — 本地 SQLite 个人跨资产看板与 A 股市场分析工具，集成全市场榜单、板块情绪、复盘归因、市场问答与盯盘 Agent。
- [**wjt0321/china-stock-analyst**](https://github.com/wjt0321/china-stock-analyst) (48★ · Python) `A股专属` — 面向中国 A 股的 AI 股票分析师工具，辅助开展行情梳理与标的基本面解读。

### 全球 AI 投研与自主交易 Agent

- ⭐ [**virattt/dexter**](https://github.com/virattt/dexter) (28.1k★ · TypeScript) `外盘参考` — TypeScript 构建的自主深度金融研究 Agent，能够自动拆解财报问题、多步拉取数据并交叉核验得出结论。
- ⭐ [**OpenByteInc/QuantDinger**](https://github.com/OpenByteInc/QuantDinger) (14.7k★ · Python) `通用底座` — 全栈自托管开源 Agentic 量化操作系统，集成 AI 投研、Python 策略编写、因子发现与回测执行。
- ⭐ [**BruceLanLan/augur**](https://github.com/BruceLanLan/augur) (730★ · Python) `多市场含A股` — 本地优先的投资研究记忆系统，内置 18 位投资大师独立分析与加权共识，带时间语义证据溯源与 MCP 接口。
- ⭐ [**TraderAlice/Auto-Quant**](https://github.com/TraderAlice/Auto-Quant) (405★ · Jupyter Notebook) `外盘参考` — Karpathy autoresearch 范式的代表性量化移植项目，将 LLM 自主修改-回测-棘轮保留闭环接入 FreqTrade 加密多币种策略研究。 *（实测注：明确记录了无约束 Agent 在固定历史回测上剪裁参数的 Oracle-Gaming 过拟合教训，具重要工程警示意义。）*
- [**NoFxAiOS/nofx**](https://github.com/NoFxAiOS/nofx) (13.5k★ · Go) `外盘参考` — Go 编写的跨市场 AI 交易终端助手，支持美股、大宗商品、外汇与加密货币分析与套利辅助。
- [**TraderAlice/OpenAlice**](https://github.com/TraderAlice/OpenAlice) (7.6k★ · TypeScript) `外盘参考` — 定位“一人华尔街”的 TypeScript AI 交易智能体，覆盖股票、加密、商品、外汇与宏观全链条投研。
- [**ginlix-ai/LangAlpha**](https://github.com/ginlix-ai/LangAlpha) (2.5k★ · Python) `通用底座` — 基于 LangGraph 构建的“金融市场版 Claude Code”，面向专业投资者的交互式自主研究 Agent。
- [**virattt/ai-financial-agent**](https://github.com/virattt/ai-financial-agent) (2.0k★ · TypeScript) `外盘参考` — 轻量 TypeScript 金融投研智能体模板，演示工具调用与基本面研判自动化流程。
- [**OnePunchMonk/AgentQuant**](https://github.com/OnePunchMonk/AgentQuant) (245★ · Python) `通用底座` — 面向自主量化研究 Agent 的可复现、失败感知实验框架，让 Agent 提出假设、记录证伪并持续迭代策略。
- [**TradingGoose/TradingGoose-Studio**](https://github.com/TradingGoose/TradingGoose-Studio) (176★ · TypeScript) `通用底座` — 可视化 AI 投资工作流编排平台，支持 PineScript 技术分析与模块化智能体流水线搭建。
- [**tarsyang/quantevolve**](https://github.com/tarsyang/quantevolve) (58★ · Python) `通用底座` — 基于 OpenEvolve（AlphaEvolve 开源复刻）改造的进化式量化交易策略研发系统，结合 LLM 代码变异与进化档案库迭代策略。
- [**mirror29/inalpha**](https://github.com/mirror29/inalpha) (56★ · Python) `通用底座` — 专业向开源量化 Agent 框架，由智能体动态挑选当前有效因子择时，并自动生成完整策略代码进行回测。
- [**dietmarwo/autoresearch-trading**](https://github.com/dietmarwo/autoresearch-trading) (40★ · Python) `通用底座` — 受 Karpathy autoresearch 启发的“分脑架构”自主策略发现框架，将 LLM 离散策略逻辑变异与进化算法连续超参优化彻底解耦。 *（实测注：解决了 LLM 擅长写交易逻辑但不擅长猜连续参数阈值的痛点，避免优质策略因初值不佳被误杀。）*
- [**terence-lim/quant-agents**](https://github.com/terence-lim/quant-agents) (22★ · Python) `通用底座` — QRAFTI（arXiv:2604.18500）官方开源框架，整合面板数据实证研究 Python 工具包、金融 MCP Server 与 Pydantic-AI 因子研究多智能体。 *（实测注：率先将 MCP 协议系统化引入实证因子研究工具链，覆盖数据操作、因子检验与标准化研报生成。）*
- [**yllvar/Quant-Autoresearch**](https://github.com/yllvar/Quant-Autoresearch) (17★ · Python) `通用底座` — 基于 OPENDEV 终端 Agent 的自主量化策略进化框架，引入不可变“宪法约束（Constitution）”与 Walk-Forward / 强制信号滞后校验。 *（实测注：结合 bm25s 论文检索与强制防前视偏差验证环，探索受控自主策略进化。）*
- [**sakchhams/strategy-dev**](https://github.com/sakchhams/strategy-dev) (9★ · Python) `通用底座` — 受 Karpathy autoresearch 启发的极简 LLM 交易策略迭代研发模板，通过 PROGRAM.md 契约与 results.tsv 棘轮日志驱动 Codex/Claude 自动迭代。
- [**VictorFouquet/AutoresearchTrading**](https://github.com/VictorFouquet/AutoresearchTrading) (2★ · Python) `外盘参考` — 从零实现 Karpathy autoresearch 爬山优化环的自主 Claude 交易策略实验仓，以收益回撤比为单一裁判在历史加密数据上迭代。

## Agent Skills 与金融 MCP (Skills & Financial MCP)

> 面向 Claude Code、Codex、Cursor 等 AI 编程助手的标准化金融 MCP Server 与量化投研 Agent Skills。

### 金融数据 MCP Server

- ⭐ [**akfamily/aktools**](https://github.com/akfamily/aktools) (1.6k★ · Python) `多市场含A股` — AKShare 官方推出的 HTTP API 与 MCP Server 封装，让任意编程语言及 Claude/Cursor 助手零代码调用全部 AKShare 接口。
- ⭐ [**guangxiangdebizi/FinanceMCP**](https://github.com/guangxiangdebizi/FinanceMCP) (888★ · TypeScript) `多市场含A股` — 集成 Tushare 与 Binance API 的 TypeScript 金融 MCP Server，为 Claude 等模型提供股票、基金、宏观与加密实时数据。
- ⭐ [**Wind-Alice/AliceMarket**](https://github.com/Wind-Alice/AliceMarket) (283★ · Python) `A股专属` — 万得（Wind）生态面向 AI Agent 开放的金融数据、专业工具与 Skills 接入层，通过 MCP/Skill/API 提供股债基期宏观数据。
- ⭐ [**guangxiangdebizi/QMT-MCP**](https://github.com/guangxiangdebizi/QMT-MCP) (262★ · Python) `A股专属` — 面向迅投 QMT 的模块化 MCP 量化交易助手，通过标准 MCP 协议将行情查询、账户状态与策略能力暴露给 AI 客户端。
- ⭐ [**kevinke1203/a-share-mcp**](https://github.com/kevinke1203/a-share-mcp) (153★ · TypeScript) `多市场含A股` — A 股与美股跨市场盯盘 MCP Server 及 AI Skill，支持连板天梯、游资龙虎榜、板块主力资金、美股产业映射 A 股题材与产业链拆解。
- [**6551Team/opennews-mcp**](https://github.com/6551Team/opennews-mcp) (2.5k★ · Python) `外盘参考` — 集实时财经新闻聚合、AI 情绪评级与交易信号推送于一体的 MCP Server。
- [**Barca0412/Introduction-to-Quantitative-Finance**](https://github.com/Barca0412/Introduction-to-Quantitative-Finance) (1.9k★ · Python) `通用底座` — [待审] AI+金融开放平台：Agent 时代的金融数据基础设施。每天更新全球 AI × 金融论文与要闻，收录研报与复现代码、融资、监管和量化教程，Claude、ChatGPT 可直接查询。The financial data infrastruct
- [**komako-workshop/digital-oracle**](https://github.com/komako-workshop/digital-oracle) (1.1k★ · Python) `通用底座` — “少看新闻，直读价格”——零依赖开源宏观与全球市场真实价格图谱 MCP Server，专为 AI 投研 Agent 设计。
- [**okx/agent-trade-kit**](https://github.com/okx/agent-trade-kit) (548★ · TypeScript) `外盘参考` — OKX 官方交易 MCP Server，支持 AI Agent 通过标准协议连接现货、合约、期权与网格机器人。
- [**FtShare-Lab/FtShare-MCP**](https://github.com/FtShare-Lab/FtShare-MCP) (269★ · Other) `A股专属` — 面向 AI Agent 的标准金融数据 MCP Server，接入基础行情与 FtShare 特色因子，返回结构化可核对结果。
- [**zwldarren/akshare-one-mcp**](https://github.com/zwldarren/akshare-one-mcp) (249★ · Python) `A股专属` — 基于 akshare-one 封装的轻量级中国股市数据 MCP Server，专注为 AI 助手提供规整的 A 股查询工具。
- [**adambbhe/TDX-finance-mcp-plugin-v3**](https://github.com/adambbhe/TDX-finance-mcp-plugin-v3) (54★ · JavaScript) `A股专属` — 基于通达信（TDX）接口实测的 A 股金融数据 MCP 插件，内置 6 大核心行情/F10/选股工具与 45 项投资分析技能。
- [**ashareapi/ashareapi-python**](https://github.com/ashareapi/ashareapi-python) (5★ · Python) `A股专属` — [待审] A股数据 API 官方 Python SDK —— 行情/K线/分时/财务/资金/龙虎榜/板块/因子选股/量化回测（40 端点，免费端点无需注册）｜Official Python SDK for the A-Share Data API —

### A 股量化与复盘 Skills

- ⭐ [**wbh604/UZI-Skill**](https://github.com/wbh604/UZI-Skill) (7.9k★ · Python) `多市场含A股` — 游资（UZI）投研 Skills 集合，整合 66 位投资名家视角、22 维数据与 180 条量化规则，覆盖 A/港/美股。
- ⭐ [**quantskills/quantskills**](https://github.com/quantskills/quantskills) (3.1k★ · JavaScript) `A股专属` — QuantSkills（PandaAI）开源量化 Agent Skill 全景导航，覆盖从数据、因子研究、回测验证到风险监控的契约化技能目录。 *（实测注：200+ 契约化量化技能目录，适合作为 AI Agent 工作流设计参考；具体策略与回测仍需搭配专业数据/引擎落地。）*
- ⭐ [**jwangkun/claude-for-financial-services-cn**](https://github.com/jwangkun/claude-for-financial-services-cn) (953★ · Python) `A股专属` — 基于 Anthropic 官方金融技能库深度本土化的 63 个 Claude Skills，全面适配中国 A 股财报准则与国内投研流程。
- ⭐ [**terancejiang/financial-report-minesweeper**](https://github.com/terancejiang/financial-report-minesweeper) (461★ · Python) `A股专属` — 基于唐朝《手把手教你读财报》方法论打造的 A 股财报排雷 Claude Code Skill，内置 28 条财务造假与风险检测规则。
- ⭐ [**quantskills/skill-b7-lhb-monitor**](https://github.com/quantskills/skill-b7-lhb-monitor) (13★ · HTML) `A股专属` — A 股龙虎榜监控与营业部席位标签匹配（北向/机构/游资/量化）Skill，自动生成次日关注清单与交互式 HTML 看板。
- ⭐ [**zhangpelf/ashare-factor-agent-workflow**](https://github.com/zhangpelf/ashare-factor-agent-workflow) (6★ · Python) `A股专属` — A 股因子挖掘与 Agent 工作流引擎，支持 IC/IR、分组回测、Fama-MacBeth 回归、24 张出版级图表与对抗式评审。
- [**lululu811/zettaranc-skill**](https://github.com/lululu811/zettaranc-skill) (559★ · Python) `A股专属` — [待审] 利润是市场给的，都是概率的事儿，谁也别吹牛逼
- [**lzwme/finance-quant-skills**](https://github.com/lzwme/finance-quant-skills) (545★ · Python) `A股专属` — 持续维护的金融量化交易 Agent Skills 技能仓，重点聚焦 A 股行情分析与策略辅助。
- [**fqgate/FQGate-agent**](https://github.com/fqgate/FQGate-agent) (296★ · TypeScript) `A股专属` — 面向 Claude Code、Codex 与 DeepSeek 等 AI 工具的免费开源本机 A 股插件（原 tonghuasun-agent），直供实时行情与 K 线数据。
- [**shouldnotappearcalm/a-share-skill**](https://github.com/shouldnotappearcalm/a-share-skill) (270★ · Python) `A股专属` — 基于 AKShare 的 A 股数据分析、量化选股与本地模拟买卖账户 Claude Code Skill 集合。
- [**pseudo-longinus/quant-buddy-skills**](https://github.com/pseudo-longinus/quant-buddy-skills) (212★ · Python) `多市场含A股` — 宽宝 QuantBuddy 投资研究 Agent Skills 基础设施，覆盖 A/港/美股、期货、宏观与 ETF 的行情、估值与财务量化计算。
- [**clawyi-com/china-market-data**](https://github.com/clawyi-com/china-market-data) (179★ · Python) `A股专属` — 面向 Claude Code 与 AI Agent 的中国股票市场数据 Python CLI & Skill，覆盖 A 股行情、逐笔、研报、资金流、公告、ETF 与宏观。
- [**dfkai/xtquantai**](https://github.com/dfkai/xtquantai) (176★ · Python) `A股专属` — 专为迅投 QMT/xtquant 打造的量化 AI Agent Skills 集合，辅助将研报逻辑转为可执行因子回测与 QMT 实盘脚本。
- [**quantskills/QuantStudio**](https://github.com/quantskills/QuantStudio) (150★ · JavaScript) `A股专属` — QuantSkills 配套的本地 AI 研究与办公工作台，用于编排量化技能、专家角色、本地数据与报告产出。
- [**VernonOY/alpha-skills**](https://github.com/VernonOY/alpha-skills) (135★ · Other) `A股专属` — 面向 AI 编程助手的中国 A 股量化因子挖掘与回测验证专用 Skills 集合。
- [**Xiaoyuan-Liu/national-team-position**](https://github.com/Xiaoyuan-Liu/national-team-position) (82★ · Python) `A股专属` — 独具 A 股特色的 Claude Code Skill，基于公开成交与份额数据定量估算「国家队」（中央汇金）宽基 ETF 持仓变动趋势。
- [**simonlin1212/Vibe-Quant**](https://github.com/simonlin1212/Vibe-Quant) (76★ · Python) `A股专属` — 面向 AI Agent 本机执行的 A 股与 ETF 回测技能仓库，内置 42 条公开策略与 66 个因子，涵盖数据清洗、多因子选股与交易复盘。
- [**quantskills/skill-quant-factor-skill-factory**](https://github.com/quantskills/skill-quant-factor-skill-factory) (72★ · Python) `A股专属` — QuantSkills 因子研究专用 Skill 工厂仓库，封装标准化因子构建与检验工作流。
- [**quantskills/skill-market-daily-review**](https://github.com/quantskills/skill-market-daily-review) (53★ · Python) `A股专属` — 面向 Claude/Codex/Cursor 的 A 股盘后每日市场复盘报告生成 Agent Skill。

### 机构方法论与产业链投研 Skills

- ⭐ [**xbtlin/ai-berkshire**](https://github.com/xbtlin/ai-berkshire) (17.6k★ · HTML) `多市场含A股` — 支持 Claude Code/Codex 的价值投资多 Agent 并行研究框架，融合巴菲特、芒格、段永平、李录四位大师方法论。
- ⭐ [**Allencake/mit-trader-skill**](https://github.com/Allencake/mit-trader-skill) (160★ · Python) `通用底座` — 将 MIT 18.S096 量化公开课核心方法封装为 Claude Skill，含回测三关校验、GARCH 止损、Kelly 仓位、VaR 与模拟账本。
- [**muxuuu/serenity-skill**](https://github.com/muxuuu/serenity-skill) (4.2k★ · Python) `多市场含A股` — 基于知名产业链分析师 Serenity 方法论提炼的供应链瓶颈（卡脖子）股票研究 Agent Skill。
- [**lyra81604/zhengxi-views**](https://github.com/lyra81604/zhengxi-views) (1.8k★ · Python) `A股专属` — 可溯源原文的易方达郑希投研方法论 Agent Skill，结合全市场公募基金真实数据实现零杜撰问答与基金打分。
- [**agi-now/buffett-skills**](https://github.com/agi-now/buffett-skills) (928★ · Other) `通用底座` — 基于巴菲特护城河与长期复利投资哲学构建的 AI 分析 Skills 集合。
- [**haskaomni/serenity-skill**](https://github.com/haskaomni/serenity-skill) (631★ · Other) `通用底座` — 面向 Codex 的 Serenity 投研技能包，将市场动态转化为可验证的产业链投资假设框架。
- [**fadewalk/serenity-stock-choke**](https://github.com/fadewalk/serenity-stock-choke) (541★ · Python) `多市场含A股` — 零依赖 A/港/美股“卡脖子”产业链瓶颈选股 Skill，适用于 Claude Code 与 Codex。
- [**rollingSirius/equity-research-skill**](https://github.com/rollingSirius/equity-research-skill) (507★ · Python) `通用底座` — 深度个股与财报研究 AI Skill，按九章节机构研报范式输出单股深度剖析与 DCF 估值。
- [**yijiashu/serenity-skill**](https://github.com/yijiashu/serenity-skill) (195★ · Python) `多市场含A股` — 蒸馏 5000+ 条 Serenity 公开推文逻辑沉淀而成的产业链研究 Agent Skill。
- [**leslieyeo/serenity-reply**](https://github.com/leslieyeo/serenity-reply) (132★ · Other) `通用底座` — 聚焦 AI 与半导体供应链分析的 Serenity 思维框架蒸馏提示词与技能库。
- [**CheshireMew/Price-action-analysis**](https://github.com/CheshireMew/Price-action-analysis) (97★ · Python) `通用底座` — 面向 Codex 的价格行为学（Price Action）图表自动标注与结构分析 Skill。

### 通用金融 Agent Skills 生态

- ⭐ [**anthropics/financial-services**](https://github.com/anthropics/financial-services) (42.3k★ · Python) `通用底座` — Anthropic 官方开源的金融服务领域参考 Agents、Skills 与数据连接器，覆盖投行、权益研究与私募工作流。
- ⭐ [**tradermonty/claude-trading-skills**](https://github.com/tradermonty/claude-trading-skills) (11.3k★ · Python) `外盘参考` — 面向股票投资者与交易员的 Claude Code 技能库，覆盖大盘诊断、技术绘图、经济日历与条件选股。
- ⭐ [**ml4t/skills**](https://github.com/ml4t/skills) (77★ · Python) `通用底座` — 《机器学习与算法交易（ML4T）》配套 Agent Skills，专注防数据泄露的量化 ML、严谨回测与样本外验证。
- [**himself65/finance-skills**](https://github.com/himself65/finance-skills) (3.8k★ · JavaScript) `通用底座` — 高关注度 AI 金融分析 Agent Skills 合集，开箱即用于 Claude Code 等主流 Agent 运行时。
- [**RKiding/Awesome-finance-skills**](https://github.com/RKiding/Awesome-finance-skills) (3.2k★ · Python) `通用底座` — 免费开源的金融分析 Agent Skills 精选合集与快速入门指南。
- [**HimanshuJ16/Algo-Trading-Skills**](https://github.com/HimanshuJ16/Algo-Trading-Skills) (63★ · Python) `通用底座` — 遵循 agentskills.io 标准的 500+ 算法交易技能库，每项技能均附带可执行 Python 量化代码。
- [**JerryLiu369/awesome-quant-skills**](https://github.com/JerryLiu369/awesome-quant-skills) (20★ · Python) `多市场含A股` — 聚焦量化金融领域的 Agent Skills、金融 MCP Server 与 Skill 原生系统精选索引，涵盖 A 股、加密与美股。

## 因子工程、ML 与金融大模型 (Factors, ML & Foundation Models)

> K 线与时序基础模型（Kronos/TimesFM）、Qlib 与自进化 AI 因子挖掘（RD-Agent/QuantaAlpha）、强化学习与机器学习基础设施。

### 金融时序与 K 线基础模型

- ⭐ [**shiyu-coder/Kronos**](https://github.com/shiyu-coder/Kronos) (50.7k★ · Python) `多市场含A股` — 清华大学开源的金融市场 K 线语言基础模型（AAAI 2026），通过 BSQ 分层量化编码 OHLCV 实现零样本走势预测。 *（实测注：纯 OHLCV 形态预测基座模型（不含回测引擎）；在 A 股多头选股中直接当打分信号易受噪声影响，提取预测波动路径特征更有参考价值。）*
- ⭐ [**google-research/timesfm**](https://github.com/google-research/timesfm) (36.7k★ · Python) `通用底座` — Google Research 开源的预训练时序基础模型（Time Series Foundation Model），支持零样本多步金融与宏观序列预测。
- [**awslabs/gluonts**](https://github.com/awslabs/gluonts) (5.3k★ · Python) `通用底座` — AWS 开源的概率时序深度学习建模工具包，支持输出分位数与预测区间（适合波动率与风险建模）。
- [**Nixtla/mlforecast**](https://github.com/Nixtla/mlforecast) (1.3k★ · Python) `通用底座` — Nixtla 出品的高扩展机器学习时序预测框架，与 LightGBM/XGBoost 深度配合处理大规模多标的面板序列。
- [**Fidingks/facecat-kronos**](https://github.com/Fidingks/facecat-kronos) (446★ · Python) `A股专属` — 花卷猫量化团队基于清华 Kronos 模型打造的 A 股历史走势分析与 K 线预测桌面/交互工具。
- [**raydez/kronos-ai**](https://github.com/raydez/kronos-ai) (95★ · Python) `A股专属` — 基于 Kronos 金融大模型的前后端分离 A 股走势预测分析系统（FastAPI 后端 + 现代 Web 界面）。
- [**poetony/Kronos-stock-prediction**](https://github.com/poetony/Kronos-stock-prediction) (88★ · Python) `A股专属` — 基于 Kronos 深度学习模型的交互式 A 股实时数据拉取与未来 K 线走势预测应用。
- [**Vincentwei1021/kronos-guide-cn**](https://github.com/Vincentwei1021/kronos-guide-cn) (79★ · Other) `A股专属` — Kronos 金融 K 线基础模型中文实战指南，系统讲解 A 股数据准备、预测推理、模型微调与回测集成。

### 因子库、清洗与自动化挖掘

- ⭐ [**microsoft/qlib**](https://github.com/microsoft/qlib) (51.6k★ · Python) `多市场含A股` — 微软亚洲研究院开源的 AI 导向开源量化投研平台，原生覆盖中国 A 股数据管线、Alpha158/360 因子库、机器学习模型与研究流回测。 *（实测注：A 股 AI 量化因子研究事实标准底座，内置数据切分、IC/ICIR 评估与完整实验工作流；实盘执行需外接独立交易框架。）*
- ⭐ [**microsoft/RD-Agent**](https://github.com/microsoft/RD-Agent) (16.0k★ · Python) `通用底座` — 微软亚洲研究院开源的自动化研发 Agent 框架，支持自动提出金融因子假设、生成代码并联动 Qlib 迭代演化。 *（实测注：NeurIPS 2025 RD-Agent(Q) 范式：R（研究假设）↔ D（Co-STEER 编码调试）+ MAB 调度，在 Qlib 上实现因子与下游预测模型协同进化。）*
- ⭐ [**qusong0627/QuantMind**](https://github.com/qusong0627/QuantMind) (2.1k★ · Python) `多市场含A股` — 深度集成微软 Qlib、RD-Agent 因子演化与 13 种 ML/DL 模型的开源 AI 原生多市场量化平台（300+ 维因子挖掘）。
- ⭐ [**QuantaAlpha/QuantaAlpha**](https://github.com/QuantaAlpha/QuantaAlpha) (1.7k★ · Python) `多市场含A股` — 上财/北大/中大/斯坦福开源的轨迹级自进化量化因子挖掘框架，支持整轮挖掘轨迹的定向变异、交叉重组与假设-公式-代码一致性约束。 *（实测注：arXiv:2602.07085；在沪深 300 挖掘因子并零样本迁移至中证 500 与标普 500，采用多样性规划与复杂度/冗余度正则防过拟合。）*
- ⭐ [**stefan-jansen/alphalens-reloaded**](https://github.com/stefan-jansen/alphalens-reloaded) (725★ · Python) `通用底座` — 由 ML4T 作者维护的 Quantopian Alphalens 现代兼容版，标准化的因子 IC/IR、分组收益与换手率检验工具。
- ⭐ [**eliasswu/AlphaPurify**](https://github.com/eliasswu/AlphaPurify) (661★ · Python) `通用底座` — 基于 Polars 构建的极速量化因子去极值、中性化清洗与分层回测评估库。
- ⭐ [**RndmVariableQ/AlphaAgent**](https://github.com/RndmVariableQ/AlphaAgent) (453★ · Python) `A股专属` — KDD 2025 AlphaAgent 官方开源仓，已演进为面向 A 股中证 1000 的 Tushare + DSL + FactorZoo 多因子研究与 LLM 抗衰减挖掘框架。 *（实测注：arXiv:2502.16789；引入 AST 结构原创性惩罚、假设-公式语义一致性校验与复杂度上限三大抗 Alpha 衰减正则器，支持 AgentScope 挖掘。）*
- ⭐ [**minihellboy/factorminer**](https://github.com/minihellboy/factorminer) (140★ · Python) `通用底座` — FactorMiner 开源符号因子自进化挖掘引擎，内置 Typed DSL、Ralph/Helix 经验记忆闭环、试验台账（Trial Ledger）与 MCP Server。 *（实测注：对应 arXiv:2602.14670 架构思路，针对因子相关性红海引入成功/失败结构化经验记忆、血缘追踪与可复现证据包。）*
- ⭐ [**JustinF8/qlib-factor-zoo**](https://github.com/JustinF8/qlib-factor-zoo) (23★ · Python) `A股专属` — 基于 Qlib 针对中国 A 股优化的六大因子动物园，涵盖 Alpha360/158/101、GTJA191、TDXGS 与 JQ110 共 1000+ 因子。
- [**quantopian/alphalens**](https://github.com/quantopian/alphalens) (4.6k★ · Jupyter Notebook) `通用底座` — Quantopian 经典开源股票 Alpha 因子预测性能评估库（新环境建议直接使用社区维护的 alphalens-reloaded）。
- [**LLMQuant/quant-mind**](https://github.com/LLMQuant/quant-mind) (3.3k★ · Python) `通用底座` — 面向金融研报与论文的 Agent 原生量化知识抽取、公式沉淀与因子检索框架。
- [**popbo/alphas**](https://github.com/popbo/alphas) (605★ · Jupyter Notebook) `A股专属` — WorldQuant Alpha101 与国泰君安 Alpha191 因子在 A 股上的 Python 实现与 Alphalens/Backtrader 检验笔记。
- [**Miasyster/QuantGPT**](https://github.com/Miasyster/QuantGPT) (545★ · Python) `多市场含A股` — 由 LLM 驱动的自主 Alpha 因子工厂，自动构思、回测并向 WorldQuant BRAIN 等平台提交评估因子。
- [**zzhahn/a_stock_level2_data**](https://github.com/zzhahn/a_stock_level2_data) (527★ · Other) `A股专属` — [待审] A股level2行情数据接口 level2行情 level2数据 level2接口 level2实时行情 L2实时行情 level2实时 L2实时 实时level2 实时L2 实时行情 level2行情数据 level2数据接口 股票lev
- [**touhoufan2024/qlibAssistant**](https://github.com/touhoufan2024/qlibAssistant) (483★ · Python) `A股专属` — 面向个人研究者的微软 Qlib 自动化助手，封装 A 股每日数据更新、模型推理与选股预测流水线。
- [**ZhuZhouFan/AlphaQCM**](https://github.com/ZhuZhouFan/AlphaQCM) (128★ · Python) `多市场含A股` — ICML 2025 厦大/港大官方实现，采用分布式强化学习（IQN + 分位条件矩）在 Qlib 沪深 300/中证 500 上自动化搜索协同因子组合。 *（实测注：非 LLM 路线的自动因子挖掘 SOTA 对照标杆，适合与 LLM 驱动的语义因子挖掘框架横向对比。）*
- [**initial-d/ml-quant-trading**](https://github.com/initial-d/ml-quant-trading) (119★ · Python) `外盘参考` — [待审] Reproducible PyTorch multi-factor research: 213 mask-aware factors, public-data validation, portfolio optimization, and 
- [**jeokeo011222/quantbot**](https://github.com/jeokeo011222/quantbot) (103★ · Go) `通用底座` — [待审] QuantBot（AI 量化机器人）的全量源码。基于 **Go+React + TypeScript + Vite** 构建，通过 **Wails** 与 Go 后端通信，提供 A 股量化交易的图形界面：六维判势、多因子选股、AI 智能体决
- [**zer0quant/zer0factor**](https://github.com/zer0quant/zer0factor) (100★ · Python) `A股专属` — 面向 A 股本地数据的轻量 AI 因子研究工作台，覆盖因子生成、持久化存储、注册表管理、IC/IR 评估与报告输出。
- [**jangviktor-web/NiuCap**](https://github.com/jangviktor-web/NiuCap) (59★ · Python) `A股专属` — [待审] 牛来选股面板 Niucap：本地自托管的 A 股量化看盘面板，覆盖选股、择时与复盘全流程。内置小白选股、25+ 策略选股、条件选股、实时行情（约3分钟刷新）、连板梯队、情绪周期、题材雷达、龙虎榜后验、双源快讯分析、策略回测（T+1约束/夏普
- [**jarrettyu/alphamemo**](https://github.com/jarrettyu/alphamemo) (18★ · Python) `多市场含A股` — 悉尼大学/爱丁堡/京东开源的 AlphaMemo 官方实现，提出结构化搜索过程记忆（SSPM）与非对称过程否决（APV），基于 Qlib 评测中证 500 与标普 500。 *（实测注：arXiv:2606.20625；不仅记录因子得分，更沉淀 AST 编辑母题与高置信失败路径否决先验。）*
- [**OpenFinMind/CogAlpha_Prompt**](https://github.com/OpenFinMind/CogAlpha_Prompt) (13★ · Other) `通用底座` — ACL 2026 CogAlpha 论文官方公开 Prompt 模板仓，呈现七层智能体架构下的代码级认知演化因子挖掘提示词体系。 *（实测注：对应 arXiv:2511.18850，适合研究分层多智能体因子质量审核、变异交叉与思考演化提示词设计。）*

### 强化学习与传统 ML 建模

- ⭐ [**karpathy/autoresearch**](https://github.com/karpathy/autoresearch) (103.1k★ · Python) `通用底座` — Andrej Karpathy 开源的极简 3 文件自主科研闭环（不可变评测 + 单文件变异 + program.md 指导 + git 棘轮），2026 量化自主进化移植潮的直接源头。 *（实测注：原用于单卡自主训练调优，因结构极简且天然契合“不可变裁判 + 策略代码变异”模式，成为 2026 量化自主进化核心范式参考。）*
- ⭐ [**mlflow/mlflow**](https://github.com/mlflow/mlflow) (30.7k★ · Python) `通用底座` — 开源机器学习与 AI 实验追踪、模型版本注册与评估管理平台，适合沉淀量化试验账本与回测对比。
- ⭐ [**dmlc/xgboost**](https://github.com/dmlc/xgboost) (29.3k★ · C++) `通用底座` — 分布式梯度提升树（GBDT）工业标杆库，A 股截面多因子非线性合成最常用的主力学习器之一。
- ⭐ [**lightgbm-org/LightGBM**](https://github.com/lightgbm-org/LightGBM) (19.1k★ · C++) `通用底座` — 微软开源的高效分布式梯度提升树（GBDT）框架，训练速度快、内存占用低，是 A 股截面多因子非线性合成最核心的主力学习器。
- ⭐ [**AI4Finance-Foundation/FinRL**](https://github.com/AI4Finance-Foundation/FinRL) (17.4k★ · Jupyter Notebook) `通用底座` — 最知名的金融深度强化学习（DRL）开源框架，内置 PPO/A2C/DDPG/SAC 等算法与多市场交易环境。
- ⭐ [**optuna/optuna**](https://github.com/optuna/optuna) (15.3k★ · Python) `通用底座` — 现代自动化超参数搜索框架，支持贝叶斯 TPE、剪枝与多目标优化，广泛用于策略与因子模型调优。
- ⭐ [**catboost/catboost**](https://github.com/catboost/catboost) (9.3k★ · C++) `通用底座` — Yandex 开源的对称树梯度提升库，对申万行业等类别特征支持极佳，在低信噪比金融面板数据上具备优秀的抗过拟合表现。
- ⭐ [**algorithmicsuperintelligence/openevolve**](https://github.com/algorithmicsuperintelligence/openevolve) (8.1k★ · Python) `通用底座` — Google DeepMind AlphaEvolve 的开源实现，基于 MAP-Elites 质量多样性（QD）档案库、岛屿模型与多 LLM 代码 diff 变异器。 *（实测注：QuantEvolve 等进化式量化系统的直接上游引擎，其 MAP-Elites 分桶思想可直接迁移至多支柱正交因子库维护。）*
- [**huseinzol05/Stock-Prediction-Models**](https://github.com/huseinzol05/Stock-Prediction-Models) (9.5k★ · Jupyter Notebook) `通用底座` `[Archived]` — 收录数十种深度学习（LSTM/GRU/Transformer/演化策略）股价预测模型的经典开源合集（已归档）。 *（实测注：仓库已归档（Archived），仅适合作为时序深度学习模型结构参考，切勿直接用于实盘预测。）*
- [**tensortrade-org/tensortrade**](https://github.com/tensortrade-org/tensortrade) (7.4k★ · Python) `通用底座` — 模块化开源强化学习交易环境框架，方便自定义行情流、动作空间与奖励函数训练交易智能体。
- [**google/tf-quant-finance**](https://github.com/google/tf-quant-finance) (5.7k★ · Python) `通用底座` — Google 开源的高性能 TensorFlow 量化金融计算库，支持 GPU/TPU 加速蒙特卡洛模拟、衍生品定价与随机微分方程求解。
- [**borisbanushev/stockpredictionai**](https://github.com/borisbanushev/stockpredictionai) (5.6k★ · JavaScript) `通用底座` — 结合技术指标、ARIMA、NLP 情绪与 GAN 预测股价走势的完整端到端深度学习示例。
- [**AI4Finance-Foundation/FinRL-Trading**](https://github.com/AI4Finance-Foundation/FinRL-Trading) (4.1k★ · Python) `通用底座` — FinRL-X 模块化 AI 原生量化交易基础设施，面向强化学习策略从仿真到实盘的工程化部署。
- [**wangshub/RL-Stock**](https://github.com/wangshub/RL-Stock) (3.8k★ · Jupyter Notebook) `A股专属` — 面向初学者的 A 股深度强化学习（PPO）自动炒股实战教学 Notebook 项目。
- [**TradeMaster-NTU/TradeMaster**](https://github.com/TradeMaster-NTU/TradeMaster) (3.2k★ · Jupyter Notebook) `通用底座` — 南洋理工大学开源的金融强化学习全栈平台，涵盖高频、组合管理、择时与订单执行等标准基准任务。
- [**VivekPa/AIAlpha**](https://github.com/VivekPa/AIAlpha) (2.0k★ · Python) `通用底座` — 演示结合无监督聚类与有监督神经网络挖掘股票 Alpha 信号的实验项目。
- [**bashtage/arch**](https://github.com/bashtage/arch) (1.8k★ · Python) `通用底座` — Python 计量经济学波动率建模标准库，提供 GARCH/EGARCH、协整检验、单位根检验与多重检验校正。
- [**SakanaAI/ShinkaEvolve**](https://github.com/SakanaAI/ShinkaEvolve) (1.6k★ · Python) `通用底座` — Sakana AI 开源的高样本效率程序进化框架，通过平衡父代采样、代码新颖性拒绝采样与多臂老虎机模型集成将进化采样压缩至百次量级。 *（实测注：arXiv:2509.19349；其代码新颖性拒绝采样与极高样本效率对节约量化多重检验（DSR）统计预算极具参考价值。）*
- [**ailabx/agilab**](https://github.com/ailabx/agilab) (983★ · HTML) `A股专属` — AgiLab 开源实验项目，探索多智能体与前沿机器学习技术在 A 股量化投资中的工程落地。
- [**LightingFx/hs300_stock_predict**](https://github.com/LightingFx/hs300_stock_predict) (453★ · Python) `A股专属` — 沪深 300 成分股数据采集、清洗与 LSTM 深度学习走势预测全流程教学代码。
- [**TorchTrade/torchtrade**](https://github.com/TorchTrade/torchtrade) (432★ · Python) `外盘参考` — 基于 PyTorch/TorchRL 的现代模块化算法交易强化学习框架，兼顾 LLM 特征融合。
- [**sunnyswag/StockRL**](https://github.com/sunnyswag/StockRL) (365★ · Jupyter Notebook) `A股专属` — 基于 FinRL 在中国 A 股市场定制奖励函数并训练强化学习交易智能体的开源实验。
- [**morganstanley/MSML**](https://github.com/morganstanley/MSML) (352★ · Jupyter Notebook) `通用底座` — 摩根士丹利机器学习研究团队（MSML）公开发表的金融 AI 与量化研究论文配套代码仓。
- [**yupoet/aurumq-rl**](https://github.com/yupoet/aurumq-rl) (58★ · Python) `A股专属` — 基于 Polars 原生因子库（Alpha101 + GTJA191 共 296 因子）的中国 A 股强化学习选股框架。

## A 股选股、复盘与特色生态 (A-Share Workflows & Alpha)

> 贴合 A 股实战的短线情绪周期、连板龙虎榜、形态选股、可转债/基金估值工具以及完整的缠论开源生态。

### 短线情绪、复盘与龙虎榜

- ⭐ [**simonlin1212/vibe-astock**](https://github.com/simonlin1212/vibe-astock) (1.3k★ · TypeScript) `A股专属` — A 股短线复盘与跟踪工作台，集成盘中异动、连板天梯、题材轮动、明日验证、交易日志与 230 个数据端点。
- ⭐ [**LuQTest/Big-A-chovy**](https://github.com/LuQTest/Big-A-chovy) (435★ · Python) `A股专属` — 纯本地开源 A 股盘中资金异动雷达与看盘工作台，约 15 秒完成全市场成交额扫描并用主力/超大单净额二次核验。
- ⭐ [**wenyuanw/a-share-heatmap**](https://github.com/wenyuanw/a-share-heatmap) (379★ · TypeScript) `A股专属` — 免费开源的 A 股实时大盘云图与板块涨跌热力图 Web 应用，直观呈现全市场市值与资金强弱分布。
- ⭐ [**tongxuanrui/ashare-trading-assistant**](https://github.com/tongxuanrui/ashare-trading-assistant) (36★ · Python) `A股专属` — 面向 A 股投研与交易复盘的本地工具，支持导入券商成交回执、核对真实盈亏、历史信号回看与飞书推送。
- ⭐ [**314405571-star/a-share-sentiment-cycle**](https://github.com/314405571-star/a-share-sentiment-cycle) (20★ · Python) `A股专属` — 规则化的 A 股游资短线情绪周期量化引擎，从涨停宽度、板块领涨结构推导 L1/L2/L3 情绪分与仓位档位。
- [**bankrollhunter/market-breadth**](https://github.com/bankrollhunter/market-breadth) (235★ · Python) `多市场含A股` — 计算 A 股与美股各行业市场宽度（高于均线个股占比）的经典情绪择时统计工具。
- [**LostMoonkin/ashare-volpulse**](https://github.com/LostMoonkin/ashare-volpulse) (104★ · TypeScript) `A股专属` — A 股盘中桌面悬浮窗（HUD）实时量能监控看板，追踪两市总成交额、核心指数与自选股放缩量异动。
- [**rausmenolascina-png/ashare-quant-workbench**](https://github.com/rausmenolascina-png/ashare-quant-workbench) (8★ · Python) `A股专属` — A 股全链路辅助决策工作台，含上证多周期 MACD×布林裁判、全市场情绪温度计、D1→D2/D3 主线雷达与回测校准。
- [**b2522/hot_tdx**](https://github.com/b2522/hot_tdx) (6★ · HTML) `A股专属` — 基于 Flask 的 A 股涨停板与热门题材数据抓取、存储与盘后复盘分析 Web 系统。

### 形态扫描与策略选股

- ⭐ [**myhhub/stock**](https://github.com/myhhub/stock) (15.8k★ · Python) `A股专属` — 高星 A 股综合选股与分析系统，涵盖数据抓取、技术指标、筹码分布、K 线形态识别、策略回测与移动端展示。
- ⭐ [**sngyai/Sequoia-X**](https://github.com/sngyai/Sequoia-X) (9.6k★ · Python) `A股专属` — A 股盘后自动技术形态选股系统，内置海龟法则、放量突破等多种经典形态扫描并支持飞书推送。
- [**pythonstock/stock**](https://github.com/pythonstock/stock) (7.9k★ · Python) `A股专属` — 老牌 Docker 化 Python A 股全栈数据抓取、技术指标筛选与 Web 看板系统。
- [**benitoro/stockholm**](https://github.com/benitoro/stockholm) (1.5k★ · Python) `A股专属` — 经典的沪深 A 股历史数据抓取与选股策略批量测试框架。
- [**SebastienZh/StockTradebyZ**](https://github.com/SebastienZh/StockTradebyZ) (1.4k★ · Python) `A股专属` — A 股半自动选股与 AI 看图复评工具：Tushare 拉日线 → 规则初选 → 导出 K 线图交由 Gemini 视觉打分。
- [**DR-lin-eng/stock-scanner**](https://github.com/DR-lin-eng/stock-scanner) (1.2k★ · Python) `A股专属` — 结合量化条件扫描与大语言模型二次研判的开源 A 股选股扫描器。
- [**ling-0729/KHunter**](https://github.com/ling-0729/KHunter) (863★ · Python) `A股专属` — 开箱即用的个人 A 股量化选股与交易系统，集数据管理、形态选股、择时、风控与回测验证于一体。
- [**wkingnet/stock-analysis**](https://github.com/wkingnet/stock-analysis) (818★ · Python) `A股专属` — 基于 Python 实现的 A 股常见形态、资金与基本面选股分析脚本集。
- [**henrylin99/quantitative_analysis**](https://github.com/henrylin99/quantitative_analysis) (694★ · Python) `A股专属` — 零外部中间件依赖（Parquet + SQLite + React + Flask）的 A 股多因子选股、机器学习建模、回测与盘后预警系统。
- [**Dzy-HW-XD/a-share-quant-selector**](https://github.com/Dzy-HW-XD/a-share-quant-selector) (524★ · Python) `A股专属` — 基于碗口反弹等经典技术形态的 A 股量化选股工具，带 Web 界面与钉钉推送通知。
- [**albert-feng/blade-fury**](https://github.com/albert-feng/blade-fury) (209★ · Python) `A股专属` — 基于统计计算与历史数据采集的轻量 A 股策略选股工具。
- [**imdodd/AIStock4A**](https://github.com/imdodd/AIStock4A) (198★ · Python) `A股专属` — 内置温斯坦（Weinstein）四阶段理论的 A 股 AI 辅助工具，帮助识别大盘与板块筑底/上升/滞涨/下跌阶段并指导仓位。
- [**Theclues/TradeGenuis-box**](https://github.com/Theclues/TradeGenuis-box) (137★ · Python) `多市场含A股` — 面向 A 股与加密货币的箱体突破与震荡区间形态自动识别工具。
- [**markmini1234/AJstock**](https://github.com/markmini1234/AJstock) (79★ · Python) `A股专属` — A 股正乖离趋势延续短线策略系统，基于 MA20/MA60 正乖离区间与成交额放量条件进行分层筛选。
- [**Shanvision-star/a-share-quant-selector-Stock**](https://github.com/Shanvision-star/a-share-quant-selector-Stock) (15★ · Python) `A股专属` — 在 a-share-quant-selector 基础上进行策略优化与参数改进的 A 股技术形态选股衍生版。
- [**OuterCloud/tdx-quant**](https://github.com/OuterCloud/tdx-quant) (2★ · TypeScript) `A股专属` — 基于 FastAPI + React + PostgreSQL 的 4 层漏斗 A 股量化选股平台（基础过滤→趋势确认→量价择时→风控）。
- [**mvpbaggio/chaogexuangu**](https://github.com/mvpbaggio/chaogexuangu) (2★ · Python) `A股专属` — 结合 Serenity 瓶颈投资法与 Python+AKShare 的 A 股漏斗选股工具链：全市场粗筛→财务拐点→精确终审→红队证伪。

### 缠论（缠中说禅）专题

- ⭐ [**waditu/czsc**](https://github.com/waditu/czsc) (6.8k★ · Rust) `多市场含A股` — 国内最具影响力的缠论开源量化工具库（Rust 内核 + Python），完整实现分型、笔、线段、中枢与量化信号工程化。
- ⭐ [**Vespa314/chan.py**](https://github.com/Vespa314/chan.py) (2.5k★ · Python) `多市场含A股` — 开放式 Python 缠论完整计算框架，支持形态学/动力学买卖点、多级别联立、区间套、可视化绘图与策略对接。
- ⭐ [**yijixiuxin/chanlun-pro**](https://github.com/yijixiuxin/chanlun-pro) (1.1k★ · Python) `多市场含A股` — 基于缠论理论的开源量化行情分析与图表工具，支持股票、期货与数字货币多品种缠论画线与监控。
- [**neil-pan-s/one-quant-doc**](https://github.com/neil-pan-s/one-quant-doc) (621★ · Python) `多市场含A股` — 缠论实时自动笔段画线、中枢标识与递归走势分析开源量化工具与说明文档。
- [**JustinGongjj/chan-structure-workstation**](https://github.com/JustinGongjj/chan-structure-workstation) (590★ · JavaScript) `多市场含A股` — 零依赖确定性缠论结构计算引擎与多市场交互式交易工作台，直观展示笔段中枢与买卖点演化。
- [**stockServ/chzhshch-108-plus**](https://github.com/stockServ/chzhshch-108-plus) (376★ · JavaScript) `A股专属` — 《缠中说禅教你炒股票 108 课》开源加强版电子整理与注释项目。
- [**chan2zen/rust-chan**](https://github.com/chan2zen/rust-chan) (370★ · Rust) `A股专属` — 使用 Rust 编写的高性能缠论通达信 DLL 插件，直接在通达信客户端主图实时绘制笔段与中枢。
- [**gavfu/chzhshch-blog-site**](https://github.com/gavfu/chzhshch-blog-site) (322★ · HTML) `A股专属` — 缠中说禅博客全集开源归档站点，系统收录全网公开原文与回复，便于检索研读。
- [**liverpooler001/chanlun-02**](https://github.com/liverpooler001/chanlun-02) (164★ · Python) `多市场含A股` — 严格对照《教你炒股票》108 课原文的可自检缠论引擎，完整实现包含处理（含停牌/除权断点）、分型、笔、线段、中枢、9 段升级与三类买卖点，附概念卡与 TradingView 指标。 *（实测注：内置全量不变量自检脚本（selfcheck.py）与停牌/除权边界断点防护，并逐条标注原著课次出处，工程严谨度高。）*
- [**chanlunym666/chanlun-engine**](https://github.com/chanlunym666/chanlun-engine) (103★ · Rust) `A股专属` — Rust 全量开源的五级递归缠论主图与选股引擎，开箱适配 64 位通达信客户端，自动标注买卖点与递归本级选股。
- [**yescion/chanlun**](https://github.com/yescion/chanlun) (54★ · Python) `A股专属` — 轻量 Python 缠论分析引擎，支持笔/线段/中枢划分及逐 K 推送与批量计算。

### 可转债、基金与基本面工具

- ⭐ [**axiaoxin-com/investool**](https://github.com/axiaoxin-com/investool) (2.3k★ · Go) `A股专属` — Go 编写的 A 股基本面财报检测与公募基金“4433 法则”筛选、持仓相似度及基金经理评估工具。
- ⭐ [**Rockyzsu/convertible_bond**](https://github.com/Rockyzsu/convertible_bond) (260★ · Python) `A股专属` — 聚焦低风险套利与双低策略的中国 A 股可转债量化数据分析与筛选工具。
- [**Ye-Yu-Mo/FundVal-Live**](https://github.com/Ye-Yu-Mo/FundVal-Live) (537★ · Python) `A股专属` — 公募基金盘中实时估值与净值跟踪工具，帮助估算场外基金当日涨跌波动。
- [**jackluson/convertible-bond-crawler**](https://github.com/jackluson/convertible-bond-crawler) (147★ · HTML) `A股专属` — 面向宁稳网与集思录的中国 A 股可转债数据抓取、溢价率统计与双低轮动策略分析工具。
- [**zhangsensen/etf-rotation-strategy**](https://github.com/zhangsensen/etf-rotation-strategy) (106★ · Python) `A股专属` — 专注 A 股场内 ETF 轮动策略的研究与回测平台，同时支持向量化、事件驱动与 Walk-Forward 样本外验证。

## 技术指标、组合优化与风控 (Indicators, Portfolio & Risk)

> 通达信/麦语言指标公式移植、TA-Lib 与多语言技术指标库、绩效归因、组合优化与独立风控组件。

### 技术指标与公式移植

- ⭐ [**TA-Lib/ta-lib-python**](https://github.com/TA-Lib/ta-lib-python) (12.6k★ · Cython) `通用底座` — 经典 C 语言技术分析库 TA-Lib 的官方 Python 封装，提供 150+ 标准技术指标与 K 线形态识别。
- ⭐ [**mpquant/MyTT**](https://github.com/mpquant/MyTT) (2.9k★ · Python) `A股专属` — 单文件纯 Python 实现通达信、同花顺与文华麦语言核心指标公式，零 TA-Lib 依赖即可在 Python 精确复刻通达信指标。 *（实测注：A 股从通达信公式迁往 Python 最常用的轻量库；部分边界函数（如 BARSSINCEN 空值口径）在不同版本间存在差异，对账时需注意。）*
- [**bukosabino/ta**](https://github.com/bukosabino/ta) (5.3k★ · Jupyter Notebook) `通用底座` — 基于 Pandas 与 NumPy 的纯 Python 技术分析指标库，覆盖趋势、动量、波动率与成交量四大类指标，零 C 编译环境依赖。
- [**cinar/indicator**](https://github.com/cinar/indicator) (2.0k★ · Go) `通用底座` — 零依赖高性能 Go 语言技术分析指标与策略回测库，适合 Go 量化基础设施直接集成。
- [**TA-Lib/ta-lib**](https://github.com/TA-Lib/ta-lib) (1.8k★ · C) `通用底座` — 技术分析行业事实标准 TA-Lib 的 C 语言原生核心库本体，支持批处理与流式计算 150+ 指标与 K 线形态，2026 持续活跃维护。
- [**jealous/stockstats**](https://github.com/jealous/stockstats) (1.5k★ · Python) `通用底座` — 极简 Pandas DataFrame 扩展封装（StockDataFrame），通过列索引表达式一行计算 MACD、KDJ、RSI、BOLL 等常用指标。
- [**cedricporter/funcat**](https://github.com/cedricporter/funcat) (1.0k★ · Jupyter Notebook) `A股专属` — 米筐系开源的 Python 公式引擎，将通达信/同花顺/文华麦语言表达式语法直接移植到 Python 环境。
- [**aarigs/pandas-ta**](https://github.com/aarigs/pandas-ta) (139★ · Python) `通用底座` — 纯 Python Pandas 扩展库，提供 70+ 常用技术分析指标的链式 DataFrame 计算接口。

### 绩效归因与组合优化

- ⭐ [**ranaroussi/quantstats**](https://github.com/ranaroussi/quantstats) (8.2k★ · Python) `通用底座` — 最受欢迎的 Python 量化组合绩效分析库，一行代码生成媲美机构 tearsheet 的 HTML 收益、回撤与风险报告。
- ⭐ [**lballabio/QuantLib**](https://github.com/lballabio/QuantLib) (8.0k★ · C++) `通用底座` — 全球金融工程领域最权威的开源 C++ 量化计算库，覆盖期权/衍生品定价、利率曲线、固收债券与风险计量（提供 Python SWIG 绑定）。
- ⭐ [**PyPortfolio/PyPortfolioOpt**](https://github.com/PyPortfolio/PyPortfolioOpt) (6.3k★ · Jupyter Notebook) `通用底座` — Python 经典投资组合优化库，涵盖均值-方差有效前沿、Black-Litterman 模型与层次风险平价（HRP）。
- ⭐ [**dcajasn/Riskfolio-Lib**](https://github.com/dcajasn/Riskfolio-Lib) (4.7k★ · C++) `通用底座` — 功能极其完备的凸优化与风险预算组合管理库，支持 CVaR、回撤约束、因子风险平价与稳健估计。
- ⭐ [**skfolio/skfolio**](https://github.com/skfolio/skfolio) (2.8k★ · Python) `通用底座` — 遵循 scikit-learn API 范式的现代 Python 组合优化与风险模型库，原生支持组合交叉验证、HRP、CVaR、因子模型与压力测试。
- ⭐ [**cvxgrp/cvxportfolio**](https://github.com/cvxgrp/cvxportfolio) (1.4k★ · Python) `通用底座` — 斯坦福 Stephen Boyd 凸优化实验室开源的多期投资组合优化与交易成本感知回测库（基于 CVXPY）。
- ⭐ [**stefan-jansen/pyfolio-reloaded**](https://github.com/stefan-jansen/pyfolio-reloaded) (649★ · Jupyter Notebook) `通用底座` — Quantopian 经典组合绩效与风险归因库 pyfolio 的现代活跃维护版，修复旧版与新版 Pandas/SciPy 兼容性问题。
- [**goldmansachs/gs-quant**](https://github.com/goldmansachs/gs-quant) (15.2k★ · Python) `通用底座` — 高盛开源的机构级量化金融 Python 工具包，涵盖衍生品定价、风险因子拆解与组合分析框架。
- [**quantopian/pyfolio**](https://github.com/quantopian/pyfolio) (6.5k★ · Jupyter Notebook) `通用底座` — Quantopian 出品的经典投资组合绩效与风险归因分析库，与 Zipline/Alphalens 深度集成。
- [**JerBouma/FinanceToolkit**](https://github.com/JerBouma/FinanceToolkit) (5.7k★ · Python) `通用底座` — 透明开源的财务比率与风险分析工具包，内置 1400+ 财务估值模型、杜邦分解、绩效与行业对比指标。
- [**shashankvemuri/Finance**](https://github.com/shashankvemuri/Finance) (4.5k★ · Python) `通用底座` — 聚合技术指标、股票分析、基础回测与组合优化功能的综合 Python 金融脚本库。
- [**pmorissette/ffn**](https://github.com/pmorissette/ffn) (2.7k★ · Python) `通用底座` — 简洁优雅的 Python 金融绩效函数库，方便快速统计净值回撤、滚动相关性与组合权重表现。
- [**avhz/RustQuant**](https://github.com/avhz/RustQuant) (1.9k★ · Rust) `通用底座` — 纯 Rust 编写的高性能量化金融计算库，涵盖自动微分、随机过程模拟、期权定价、时间序列与投资组合分析。
- [**quantopian/empyrical**](https://github.com/quantopian/empyrical) (1.5k★ · Python) `通用底座` — 轻量标准金融风险与收益指标库（Sharpe/Sortino/Calmar/Alpha/Beta/MaxDD），为 pyfolio 与 zipline 底层依赖。

### 独立风控与资金管理

- ⭐ [**SilentFleetKK/riskguard**](https://github.com/SilentFleetKK/riskguard) (67★ · Python) `通用底座` — 零核心依赖的独立开源交易风控层，提供仓位上限、回撤熔断、Kelly/波动率动态仓位与防篡改审计守护。

## 金融终端与可视化 (Terminals & Visualization)

> 开源类彭博金融终端、多资产行情大屏、HTML5/WebAssembly K 线与高性能流式数据可视化组件。

### 开源金融终端与行情大屏

- ⭐ [**openbq-org/OpenBB**](https://github.com/openbq-org/OpenBB) (77.1k★ · Python) `通用底座` — 全球星标最高的开源金融数据与投研工作台平台，面向分析师、量化研究者与 AI Agent 提供统一工作区与扩展生态。
- ⭐ [**Fincept-Corporation/FinceptTerminal**](https://github.com/Fincept-Corporation/FinceptTerminal) (35.2k★ · C++) `通用底座` — 现代开源类彭博金融终端（C++ 驱动），提供市场分析、宏微观经济指标、投研模块与专业终端交互。
- ⭐ [**RitOnchain/opentick**](https://github.com/RitOnchain/opentick) (1.8k★ · HTML) `外盘参考` — 基于 Anthropic Rattle 形式化验证语言编写的极轻量自托管开源 TradingView 替代终端：130 KB 单文件前端、约 8 MB 内存、零外部依赖，集成 K 线回放、11 种画线工具、L2 盘口与模拟交易。 *（实测注：单二进制 FROM scratch 部署，核心域类型经 AnTT 证明助手校验；原生默认内置离线模拟行情，浏览器演示直连 Binance，可通过 MarketDataProvider trait 扩展自定义行情源。）*
- ⭐ [**theBigGavin/marketingdashboard**](https://github.com/theBigGavin/marketingdashboard) (764★ · TypeScript) `多市场含A股` — 面向金融与产业研究的一屏式实时行情大屏：A/港/美股指数、板块热点、主力资金流、美债商品、7×24 快讯与 AI 追踪。
- ⭐ [**Leaderxin/quant-desktop**](https://github.com/Leaderxin/quant-desktop) (134★ · Rust) `A股专属` — 基于 Tauri 2 + Rust 打造的跨平台零广告免注册 A 股实时行情桌面终端，支持自选股、分时、K 线与五档盘口，安装包极轻。
- [**Open-Dev-Society/OpenStock**](https://github.com/Open-Dev-Society/OpenStock) (22.7k★ · TypeScript) `外盘参考` — 面向个人投资者的开源现代行情追踪与预警 Web 平台（Next.js + shadcn/ui），定位付费行情软件平替。
- [**gloom-sh/gloomberb**](https://github.com/gloom-sh/gloomberb) (3.0k★ · TypeScript) `外盘参考` — 在命令行终端内运行的极客风类彭博金融终端（TUI），支持行情监控与持仓追踪。
- [**ErTasselli/OpenTerminal**](https://github.com/ErTasselli/OpenTerminal) (2.6k★ · TypeScript) `外盘参考` — 完全基于免费公开行情源构建的终端风格交易看板，无需 API Key 与订阅费用。
- [**feremabraz/bloomberg-terminal**](https://github.com/feremabraz/bloomberg-terminal) (1.8k★ · TypeScript) `外盘参考` — 集成 AI 分析与 Redis 缓存模拟的开源类彭博 Web 金融终端。
- [**investbrainapp/investbrain**](https://github.com/investbrainapp/investbrain) (944★ · PHP) `外盘参考` — 支持自托管与 LLM 辅助的跨券商投资组合统一记账与净值监控平台。
- [**tradoor-terminal/tradoor**](https://github.com/tradoor-terminal/tradoor) (633★ · Rust) `外盘参考` — 浏览器内运行的高性能开源订单流交易终端，支持足迹图（Footprint）、TPO 市场轮廓与订单簿热力图。
- [**nhovongoc0-max/trend-workbench**](https://github.com/nhovongoc0-max/trend-workbench) (631★ · TypeScript) `多市场含A股` — 支持 A 股、美股、加密与大宗商品的本地多周期趋势判断与多空方向复盘看盘工作台。
- [**kain26/SPX-Price-Action-Compass**](https://github.com/kain26/SPX-Price-Action-Compass) (97★ · TypeScript) `外盘参考` — 聚焦标普 500（SPX）价格行为结构与关键位的可视化罗盘看板。

### K 线图表与数据可视化底座

- ⭐ [**tradingview/lightweight-charts**](https://github.com/tradingview/lightweight-charts) (18.5k★ · TypeScript) `通用底座` — TradingView 官方开源的超轻量 HTML5 Canvas 金融 K 线图表库，渲染极快，是自建量化看板的首选图表底座。
- ⭐ [**perspective-dev/perspective**](https://github.com/perspective-dev/perspective) (12.2k★ · Rust) `通用底座` — 源自 FINOS/摩根大通的 Rust + WebAssembly 高性能流式大数据透视与金融实时监控可视化组件。
- [**streamlit/streamlit**](https://github.com/streamlit/streamlit) (47.0k★ · Python) `通用底座` — 纯 Python 快速搭建量化研究看板、因子监控台与交互式数据应用的事实标准框架。
- [**plotly/plotly.py**](https://github.com/plotly/plotly.py) (19.0k★ · Python) `通用底座` — Python 交互式金融与科学绘图标准库，广泛用于因子分层曲线、净值回撤与多维交互报表导出。

## 舆情监控与资讯雷达 (News, Sentiment & Macro)

> 全球宏观地缘态势、A 股产业链新闻提炼、全网热榜聚合、市场情绪分析与证券知识图谱。

### 宏观与全网财经资讯雷达

- ⭐ [**koala73/worldmonitor**](https://github.com/koala73/worldmonitor) (96.3k★ · TypeScript) `通用底座` — 开源实时全球情报与宏观态势大屏（含 REST API 与 MCP Server），追踪地缘冲突、航运与宏观突发事件。
- ⭐ [**sansan0/TrendRadar**](https://github.com/sansan0/TrendRadar) (64.9k★ · TypeScript) `多市场含A股` — AI 驱动的全网多平台舆情热点、RSS 与智能告警雷达，支持 MCP 接入，适合捕捉 A 股题材发酵信号。
- ⭐ [**newsnext/newsnow**](https://github.com/newsnext/newsnow) (22.8k★ · TypeScript) `多市场含A股` — 设计优雅的实时全网与财经热榜聚合阅读器，支持财联社、华尔街见闻等多源快讯一站浏览。
- ⭐ [**simonlin1212/investment-news**](https://github.com/simonlin1212/investment-news) (524★ · JavaScript) `A股专属` — 专为 A 股投资者打造的全球产业链资讯看板，将 100+ 权威外媒映射至 12 大 A 股赛道并用本地大模型每日提炼中文要点。
- [**Thysrael/Horizon**](https://github.com/Thysrael/Horizon) (21.7k★ · Python) `通用底座` — 可定制的个人 AI 驱动新闻雷达与中英双语每日情报简报生成器，支持 MCP 集成。

### 市场情绪与证券知识图谱

- [**shirosaidev/stocksight**](https://github.com/shirosaidev/stocksight) (2.6k★ · Python) `外盘参考` — 结合 Elasticsearch、新闻标题与社交媒体 NLP 情绪进行股价舆情监控与分析的开源工具。
- [**lemonhu/stock-knowledge-graph**](https://github.com/lemonhu/stock-knowledge-graph) (2.2k★ · Python) `A股专属` — 基于公开数据与 Neo4j 构建的开源 A 股上市公司产业链、股东与概念关联知识图谱示例。
- [**algosenses/Stock_Market_Sentiment_Analysis**](https://github.com/algosenses/Stock_Market_Sentiment_Analysis) (398★ · Python) `A股专属` — 中文股市文本情绪分析实验项目，探索投资者群体情绪波动与 A 股市场拐点的关联。

## 量化学习、研报复现与导航 (Learning & Awesome Lists)

> 券商金工研报复现、量化交易开源教材与数学指南、策略语料库以及权威 Awesome 资源索引。

### 金工研报复现与实战语料

- ⭐ [**je-suis-tm/quant-trading**](https://github.com/je-suis-tm/quant-trading) (11.5k★ · Python) `通用底座` — 高星经典 Python 量化策略代码大全，涵盖 CTA、配对交易、蒙特卡洛、形态识别与期权定价等独立实现。
- ⭐ [**hugo2046/QuantsPlaybook**](https://github.com/hugo2046/QuantsPlaybook) (7.1k★ · Jupyter Notebook) `A股专属` — 国内最具口碑的券商金融工程研报开源复现仓库，覆盖择时、行业轮动、高频因子与资金流等大量实战代码。
- ⭐ [**WAYLON/ashare-quant-strategies**](https://github.com/WAYLON/ashare-quant-strategies) (620★ · Python) `A股专属` — 收录 119 篇 A 股量化策略研究文章与配套 Python 代码的实战学习语料库。
- [**suoha888/Trader-Archives**](https://github.com/suoha888/Trader-Archives) (855★ · HTML) `通用底座` — 公开收录全球顶级实战派交易员长文与思维模型的开源语料与认知大典。
- [**brainbrick-trades/The-Quant-Trading-Vault**](https://github.com/brainbrick-trades/The-Quant-Trading-Vault) (438★ · Other) `通用底座` — 整理收录 5800+ 量化交易策略思路与公开资料的索引宝库。
- [**chinobing/QuantInvest**](https://github.com/chinobing/QuantInvest) (83★ · Jupyter Notebook) `A股专属` — 以 Jupyter Notebook 呈现的 A 股市场微观现象统计、策略建模与量化杂谈实证代码集。

### 量化入门教材与开源书

- ⭐ [**stefan-jansen/machine-learning-for-trading**](https://github.com/stefan-jansen/machine-learning-for-trading) (22.8k★ · Jupyter Notebook) `通用底座` — 殿堂级经典教材《机器学习与算法交易（第 3 版）》官方配套代码，贯通数据获取、因子工程、DL/RL 到实盘验证。
- ⭐ [**cantaro86/Financial-Models-Numerical-Methods**](https://github.com/cantaro86/Financial-Models-Numerical-Methods) (7.8k★ · Jupyter Notebook) `通用底座` — GitHub 高星量化金融数值方法与定价模型 Jupyter Notebook 交互教程集，涵盖随机过程、PDE、傅里叶定价与卡尔曼滤波。
- ⭐ [**51bodila/quant-trading-math**](https://github.com/51bodila/quant-trading-math) (4.2k★ · Python) `通用底座` — 系统拆解量化交易背后的核心数学（10 个进阶层级、50 条核心公式、148 个可测 Python 函数），兼顾量化面试准备。
- ⭐ [**datawhalechina/whale-quant**](https://github.com/datawhalechina/whale-quant) (3.0k★ · Jupyter Notebook) `A股专属` — Datawhale 开源社区出品的中文量化金融系统教程，帮助零基础开发者快速掌握 Python 量化开发全流程。
- ⭐ [**xingwudao/xquant-beginner**](https://github.com/xingwudao/xquant-beginner) (926★ · TypeScript) `多市场含A股` — 《XQuant：人人都是量化交易员》开源自学书籍，讲解用 AI 与 Python 从零跑通回测、风控、执行与因子研究。
- [**Rockyzsu/stock**](https://github.com/Rockyzsu/stock) (9.2k★ · Python) `A股专属` — 面向 A 股实战的《30 天掌握量化交易》高星中文开源教程与代码库。
- [**codeman008/Financial_freedom**](https://github.com/codeman008/Financial_freedom) (9.1k★ · Other) `通用底座` — 覆盖多品类资产配置与投资认知框架的中文开源理财与投资指南。
- [**charliedream1/ai_quant_trade**](https://github.com/charliedream1/ai_quant_trade) (6.9k★ · Python) `A股专属` — 一站式股票 AI 量化学习与模拟实战教程仓库，涵盖股票基础、因子挖掘、机器学习与大模型应用。
- [**xuchonglang/investing-for-beginners**](https://github.com/xuchonglang/investing-for-beginners) (6.0k★ · Other) `外盘参考` — 面向中文投资者的美股、期权与加密货币系统化入门知识框架。
- [**Jack-Cherish/quantitative**](https://github.com/Jack-Cherish/quantitative) (2.8k★ · Python) `A股专属` — Python 3 量化交易入门教程与常用指标/策略基础示例合集。
- [**jrothschild33/learn_backtrader**](https://github.com/jrothschild33/learn_backtrader) (2.3k★ · Python) `A股专属` — 公众号「量化投资与机器学习」出品的最全面 Backtrader 中文系统教程笔记（数据/指标/策略/可视化）。
- [**PacktPublishing/Hands-On-Machine-Learning-for-Algorithmic-Trading**](https://github.com/PacktPublishing/Hands-On-Machine-Learning-for-Algorithmic-Trading) (2.0k★ · Jupyter Notebook) `通用底座` — 《动手学机器学习算法交易（第 1 版）》出版社官方 Notebook 教学代码。
- [**PacktPublishing/Machine-Learning-for-Algorithmic-Trading-Second-Edition_Original**](https://github.com/PacktPublishing/Machine-Learning-for-Algorithmic-Trading-Second-Edition_Original) (1.7k★ · Jupyter Notebook) `通用底座` — 《机器学习与算法交易（第 2 版）》出版社官方原版 Notebook 配套代码仓库。
- [**AdvancingStone/stock-learning**](https://github.com/AdvancingStone/stock-learning) (766★ · HTML) `A股专属` — 面向散户与入门者的股票投资基础知识系统化学习资料与电子目录。
- [**QuantMLResearch/quant-handbook**](https://github.com/QuantMLResearch/quant-handbook) (578★ · Python) `通用底座` — 开源量化研究手册（Quantitative Research Handbook），系统梳理现代统计套利与机器学习研究方法论。
- [**xingwudao/xquant-learning**](https://github.com/xingwudao/xquant-learning) (462★ · Jupyter Notebook) `多市场含A股` — 《人人都是量化交易员》配套实战练习仓库，提供分阶段回测实验、Spec 与 Jupyter Notebook。
- [**xhlgogo/Quantitative-Investment-Trading-system**](https://github.com/xhlgogo/Quantitative-Investment-Trading-system) (308★ · Python) `A股专属` — 中国人民大学财政金融学院《金融计量与量化策略分析》及《量化投资交易系统设计》公开课程资料与代码。
- [**plouto-quants/FBDQA-2019A**](https://github.com/plouto-quants/FBDQA-2019A) (291★ · Jupyter Notebook) `A股专属` — 高校《金融大数据量化分析》15 讲完整课件与 Jupyter Notebook 实战课程仓库。

### 权威 Awesome 导航索引

- ⭐ [**wilsonfreitas/awesome-quant**](https://github.com/wilsonfreitas/awesome-quant) (31.9k★ · Python) `通用底座` — GitHub 历史最悠久、星标最高的全球量化金融开源库与工具精选总导航。
- ⭐ [**paperswithbacktest/awesome-systematic-trading**](https://github.com/paperswithbacktest/awesome-systematic-trading) (16.7k★ · Python) `通用底座` — 系统化交易（Systematic Trading）精选资源导航，涵盖开源库、经典书籍、论文、博客与回测研究工具。
- ⭐ [**LLMQuant/awesome-trading-agents**](https://github.com/LLMQuant/awesome-trading-agents) (1.1k★ · Other) `通用底座` — 专注 LLM 驱动交易智能体、金融 MCP Server 与 Agent Skills 的专题精选 Awesome 列表。
- [**wangzhe3224/awesome-systematic-trading**](https://github.com/wangzhe3224/awesome-systematic-trading) (5.6k★ · HTML) `通用底座` — 涵盖股票、期货、外汇与加密资产的系统化量化交易开源库与数据源综合 Awesome 列表。
- [**leoncuhk/awesome-quant-ai**](https://github.com/leoncuhk/awesome-quant-ai) (711★ · Jupyter Notebook) `通用底座` — 聚焦人工智能、大语言模型与强化学习在量化投资与交易策略中应用的论文与开源资源导航。

---

## 前沿论文与核心方法论精选

> 完整交互式检索与“论文 ↔ 开源代码”双向联动视图见：[前沿论文与方法论专题页](https://bigalpha-app.github.io/awesome-ashare/papers/)。

### 自进化因子与自主量化

- ⭐ [**QuantaAlpha**](https://arxiv.org/abs/2602.07085) (`arXiv 2026-02` · 上财 / 北大 / 中大 / 斯坦福等) · 代码: [`QuantaAlpha/QuantaAlpha`](https://github.com/QuantaAlpha/QuantaAlpha) — 将整轮因子挖掘视为可进化的研究轨迹，引入轨迹级定向变异与轨迹交叉重组，并强约束“假设 → 公式 → 代码”语义一致性与复杂度/冗余度门槛。
- ⭐ [**FactorMiner**](https://arxiv.org/abs/2602.14670) (`arXiv 2026-02` · 清华深研院 / 鹏城实验室) · 代码: [`minihellboy/factorminer`](https://github.com/minihellboy/factorminer) — 直击大模型因子“相关性红海”痛点，提出模块化金融算子技能架构、同时沉淀成功模式与禁止规则的结构化经验记忆，以及 Ralph Loop（检索→生成→评估→蒸馏）闭环。
- ⭐ [**RD-Agent(Q)**](https://arxiv.org/abs/2505.15155) (`NeurIPS 2025` · 微软亚洲研究院等) · 代码: [`microsoft/RD-Agent`](https://github.com/microsoft/RD-Agent) — 提出 Research（假设提出）↔ Development（Co-STEER 编码调试）双环与上下文多臂老虎机调度，在 Qlib 上首次实现公式化因子与下游预测模型的协同进化。
- ⭐ [**AlphaAgent**](https://arxiv.org/abs/2502.16789) (`KDD 2025` · 中山大学 / UNSW / NTU 等) · 代码: [`RndmVariableQ/AlphaAgent`](https://github.com/RndmVariableQ/AlphaAgent) — 针对大模型因子同质化与样本外快速衰减问题，构建 Idea/Factor/Eval 三智能体闭环，并引入 AST 原创性惩罚、假设-公式语义一致性校验与复杂度上限三大抗衰减正则器。
- [**X-Alpha**](https://arxiv.org/abs/2607.08332) (`arXiv 2026-07` · arXiv 研究团队) — 提出研报到记忆抽象（RMA）范式，将非结构化金融研报与学术文献抽象为可执行研究路径，通过记忆驱动路由指导因子代码化与持续迭代。
- [**AlphaMemo**](https://arxiv.org/abs/2606.20625) (`arXiv 2026-06` · 悉尼大学 / 爱丁堡大学 / 京东) · 代码: [`jarrettyu/alphamemo`](https://github.com/jarrettyu/alphamemo) — 提出结构化搜索过程记忆（SSPM）：不只记录最终因子分数，而是沉淀父因子上下文中的 AST 编辑母题（Edit Motifs），并结合非对称过程否决（APV）抑制高置信失败路径。
- [**QRAFTI**](https://arxiv.org/abs/2604.18500) (`arXiv 2026-04` · Terence Lim) · 代码: [`terence-lim/quant-agents`](https://github.com/terence-lim/quant-agents) — 率先将 Model Context Protocol（MCP）系统化引入实证因子研究工具链，整合面板数据 Python 工具包、可调用 MCP Server 与 Pydantic-AI 专业研究智能体。
- [**CogAlpha**](https://arxiv.org/abs/2511.18850) (`ACL 2026` · OpenFinMind 研究团队) · 代码: [`OpenFinMind/CogAlpha_Prompt`](https://github.com/OpenFinMind/CogAlpha_Prompt) — 将代码级 Alpha 表示、七层智能体分层认知推理与进化搜索结合，把因子结构修改抽象为可复用认知经验并引入多智能体质量检查。
- [**Chain-of-Alpha**](https://arxiv.org/abs/2508.06312) (`EMNLP 2025` · EMNLP 2025 作者团队) — 提出因子生成链（Factor Generation Chain）与因子优化链（Factor Optimization Chain）双链全自动架构，利用市场回测反馈消除单次 Prompt 挖掘的人工干预瓶颈。
- [**AlphaQCM**](https://proceedings.mlr.press/v267/zhu25r.html) (`ICML 2025` · 厦门大学 / 香港大学) · 代码: [`ZhuZhouFan/AlphaQCM`](https://github.com/ZhuZhouFan/AlphaQCM) — 非 LLM 路线的自动因子挖掘标杆：采用分布式强化学习（IQN + 分位条件矩）解决金融市场非平稳、稀疏奖励下的协同因子组合搜索问题。

### 多智能体投研与交易决策

- ⭐ [**TradingAgents**](https://arxiv.org/abs/2412.20138) (`arXiv 2024-12` · Tauric Research / UCLA / MIT) · 代码: [`TauricResearch/TradingAgents`](https://github.com/TauricResearch/TradingAgents) — 模拟真实对冲基金组织分工的多智能体金融决策框架，涵盖基本面/技术面/新闻/情绪分析师、多空辩论研究员、交易员与风控经理协作流程。
- [**TrustTrade**](https://arxiv.org/abs/2603.22567) (`arXiv 2026-03` · Harvard AI & Robotics Lab) · 代码: [`Harvard-AI-and-Robotics-Lab/TradingAgent`](https://github.com/Harvard-AI-and-Robotics-Lab/TradingAgent) — 针对多智能体交易中对所有信号源“平均信任”导致的幻觉与漂移问题，提出类人选择性共识与动态信息源加权机制以降低决策不确定性。
- [**QuantAgent / QuantHarness**](https://arxiv.org/abs/2509.09995) (`arXiv 2025-09` · 石溪大学 / CMU / UBC / 耶鲁 / 复旦) · 代码: [`Y-Research-SBU/QuantHarness`](https://github.com/Y-Research-SBU/QuantHarness) — 面向短周期与高频行情的价格驱动多智能体框架，拆分为指标、形态、趋势与风控四个专业智能体协同捕捉盘中微结构信号。

### 金融基础模型与基准平台

- ⭐ [**Kronos**](https://arxiv.org/abs/2508.02739) (`arXiv 2025-08` · 清华大学等) · 代码: [`shiyu-coder/Kronos`](https://github.com/shiyu-coder/Kronos) — 面向金融 K 线“市场语言”的专用时序基础模型，通过分层量化 Tokenizer 将多维 OHLCV 序列离散化，在跨市场、多周期预测任务上展现强零样本泛化。
- ⭐ [**Qlib**](https://arxiv.org/abs/2009.11189) (`arXiv 2020-09` · 微软亚洲研究院) · 代码: [`microsoft/qlib`](https://github.com/microsoft/qlib) — AI 量化研究事实标准平台论文，系统定义高性能数据表达式引擎、Alpha158/360 基准因子集、时序截面建模与组合回测评测范式，成为绝大多数 A 股 AI 因子论文的公共基准。

### 防过拟合、多重检验与外生裁判

- ⭐ [**SEAL（外生密封验收环）**](https://arxiv.org/abs/2607.24300) (`arXiv 2026-07` · arXiv 研究团队) — 实证揭示自改进智能体的“自写验证器失效（Verifier–Deployment Gap）”，证明唯有将验收裁判物理隔离、仅返回二元 Accept/Reject 的外生密封环（SEAL）才能阻止能力退化与刷裁判。
- ⭐ [**The False Discovery Rate in Finance**](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6450418) (`SSRN 2025/2026` · Marcos López de Prado & Frank J. Fabozzi (ADIA Lab)) — 严格证明仅凭已发表样本内统计量无法识别金融假发现率（FDR），在考虑背后数据挖掘与搜索次数后，金融因子文献的真实假发现率往往超过 50%–80%。
- [**Deflated Sharpe Ratio (DSR)**](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2460551) (`JPM 2014 / SSRN` · David H. Bailey & Marcos López de Prado) — 经典防回测过拟合统计学基石，提出紧缩夏普比率（DSR），同时校正多重检验选择偏差、样本长度与收益率非正态偏度/峰度。

### 通用 AI 递归自进化上游范式

- ⭐ [**AlphaEvolve**](https://arxiv.org/abs/2506.13131) (`arXiv 2025-06` · Google DeepMind) · 代码: [`algorithmicsuperintelligence/openevolve`](https://github.com/algorithmicsuperintelligence/openevolve) — 通过“大模型代码 diff 变异器 + 程序化自动验证器 + 进化程序库”闭环，在 50+ 数学与系统优化难题上刷新多项 SOTA（打破 Strassen 56 年矩阵乘法纪录、优化 Borg 调度与矩阵核）。
- [**Hyperagents**](https://arxiv.org/abs/2603.19461) (`arXiv 2026-03` · Meta AI / UBC / NYU) — 将任务 Agent 与元 Agent 统一进同一段自指可编辑程序，实现元认知层面的递归自我修改（改进“如何改进”），并展示跨领域可迁移的累积元改进能力。
- [**ShinkaEvolve**](https://arxiv.org/abs/2509.19349) (`arXiv 2025-09` · Sakana AI) · 代码: [`SakanaAI/ShinkaEvolve`](https://github.com/SakanaAI/ShinkaEvolve) — 引入平衡父代采样、代码新颖性拒绝采样与多臂老虎机模型集成，仅用约 150 次采样即可刷新经典几何优化 SOTA，大幅解决 AlphaEvolve 千次采样低效问题。
- [**Darwin Gödel Machine (DGM)**](https://arxiv.org/abs/2505.22954) (`arXiv 2025-05` · Sakana AI / UBC) — 以“经验基准验证 + 达尔文开放档案库”替代形式化证明，让冻结权重的 LLM 自主改写自身 Agent 代码库，实现跨任务持续自我进化。

---

## 收录口径

- 数据以仓库内 [`data/overrides.json`](data/overrides.json) 为唯一精校数据源（最近同步日期：2026-12-28），由 GitHub Actions 每日自动刷新项目健康度评分与星标趋势，每周自动扫描四轨道新品并生成候选 PR。
- 采用高纯度量化筛选口径，已剔除 10 个非量化专向或声明仅供娱乐的仓库，并通过 `A股专属 / 多市场含A股 / 通用底座 / 外盘参考` 四档标签明确适用边界。

## 本地开发与部署

本站使用 **Astro 7 + Tailwind CSS v4** 构建，纯静态输出，原生支持多路径部署：

```bash
npm install
npm run dev          # 本地开发预览 (http://localhost:13008/awesome-ashare/)
npm run typecheck    # TypeScript 类型检查
npm run lint         # Biome 代码检查
npm run build        # 默认按 GitHub Pages (/awesome-ashare/) 构建

# 挂载至自定义子路径（如 www.bigalpha.app/awesome）时：
SITE_URL=https://www.bigalpha.app SITE_BASE=/awesome npm run build

# 增量刷新 GitHub Star/活跃度并重新生成本 README：
npm run sync:stars && npm run gen:readme
```

## License

MIT © [bigalpha-app](https://github.com/bigalpha-app)

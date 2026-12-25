#!/usr/bin/env node
/**
 * Generate a standard Awesome List README.md from data/categories.json + data/projects.json.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

const categories = JSON.parse(readFileSync(resolve(ROOT, 'data/categories.json'), 'utf8'))
const projects = JSON.parse(readFileSync(resolve(ROOT, 'data/projects.json'), 'utf8'))
const excluded = JSON.parse(readFileSync(resolve(ROOT, 'data/excluded.json'), 'utf8'))
const papers = JSON.parse(readFileSync(resolve(ROOT, 'data/papers.json'), 'utf8'))

const PAPER_TRACK_LABELS = [
  ['self-evolving-alpha', '自进化因子与自主量化'],
  ['multi-agent-trading', '多智能体投研与交易决策'],
  ['foundation-models', '金融基础模型与基准平台'],
  ['statistical-rigor', '防过拟合、多重检验与外生裁判'],
  ['general-rsi', '通用 AI 递归自进化上游范式'],
]

const MARKET_BADGE = {
  ashare: '`A股专属`',
  multi_ashare: '`多市场含A股`',
  general: '`通用底座`',
  global_crypto: '`外盘参考`',
}

function fmtStars(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k★`
  return `${n}★`
}

function slugAnchor(text) {
  return text
    .toLowerCase()
    .replace(/[^\u4e00-\u9fa5a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

const ashareDirect = projects.filter(
  (p) => p.market === 'ashare' || p.market === 'multi_ashare',
).length
const auditedCount = projects.filter((p) => Boolean(p.note)).length
const today = new Date().toISOString().slice(0, 10)

const lines = []
lines.push('# Awesome A-Share · A股量化开源生态精选')
lines.push('')
lines.push(
  '[![Awesome](https://awesome.re/badge.svg)](https://awesome.re) ' +
    `[![Projects](https://img.shields.io/badge/Projects-${projects.length}-1A4BFF.svg)](https://bigalpha-app.github.io/awesome-ashare/) ` +
    `[![Papers](https://img.shields.io/badge/Papers-${papers.length}-7C3AED.svg)](https://bigalpha-app.github.io/awesome-ashare/papers/) ` +
    `[![A-Share](https://img.shields.io/badge/A--Share_Direct-${ashareDirect}-DC2626.svg)](https://bigalpha-app.github.io/awesome-ashare/?market=ashare_direct) ` +
    '[![Website](https://img.shields.io/badge/Website-Live-059669.svg)](https://bigalpha-app.github.io/awesome-ashare/)',
)
lines.push('')
lines.push(
  `> 面向中国 A 股量化研究与工程落地的开源生态精选目录，当前收录 **${projects.length}** 个高质量开源项目（其中 **${ashareDirect}** 个直连或显式适配 A 股，附 **${auditedCount}** 篇源码级实测工程注解）与 **${papers.length}** 篇 AI 量化核心前沿论文。`,
)
lines.push('>')
lines.push(
  '> 🌐 **交互式检索网站（支持瞬时搜索、市场分层、标签筛选与 TDX 协议血缘图）**：<https://bigalpha-app.github.io/awesome-ashare/>',
)
lines.push('')
lines.push('---')
lines.push('')
lines.push('## 目录')
lines.push('')
for (const cat of categories) {
  const count = projects.filter((p) => p.category === cat.slug).length
  const heading = `${cat.name} (${cat.enName})`
  lines.push(`- [${cat.name} — ${cat.enName}](#${slugAnchor(heading)}) (${count})`)
}
lines.push(`- [前沿论文与核心方法论精选](#前沿论文与核心方法论精选) (${papers.length})`)
lines.push('- [数据层血缘：通达信（TDX 7709）三大技术路线](#数据层血缘通达信tdx-7709三大技术路线)')
lines.push('- [本地开发与部署](#本地开发与部署)')
lines.push('')
lines.push('---')
lines.push('')

lines.push('## 数据层血缘：通达信（TDX 7709）三大技术路线')
lines.push('')
lines.push('```text')
lines.push('路线一 (pytdx 谱系):    rainx/pytdx [已归档] ──► tdxpy ──► mootdx [2024停更]')
lines.push(
  '                                                  └──────► jiangtaovan/tdxrs (Rust+PyO3)',
)
lines.push('')
lines.push('路线二 (injoyai 谱系):  injoyai/tdx (Go 基石) ──► oficcejo/tdx-api (Docker REST)')
lines.push('                           └─ 启发独立实现 ─────► electkismet/eltdx (Rust+Py+MCP 标杆)')
lines.push('')
lines.push('路线三 (独立逆向):      bensema/gotdx (Go, 50+ 命令覆盖王者 + F10)')
lines.push('                        jing2uo/tdx2db (Go, 30s 极速建 DuckDB)')
lines.push('                        yanwei99521/easy-tdx (Py, 行情 + 离线 + MyTT)')
lines.push(
  '                        minionszyw/xmtdx (Py, 零依赖两步握手) / reload_rustdx (Rust 离线)',
)
lines.push('```')
lines.push('')
lines.push(
  '完整交互式血缘图谱与 8 项目协议能力矩阵见网站专题页：[生态图谱与选型指南](https://bigalpha-app.github.io/awesome-ashare/ecosystem/)。',
)
lines.push('')

for (const cat of categories) {
  const catProjects = projects.filter((p) => p.category === cat.slug)
  lines.push(`## ${cat.name} (${cat.enName})`)
  lines.push('')
  lines.push(`> ${cat.description}`)
  lines.push('')

  const seenSubs = new Set()
  const orderedSubs = [...cat.subcategories]
  for (const p of catProjects) {
    if (!orderedSubs.includes(p.subcategory)) orderedSubs.push(p.subcategory)
  }

  for (const sub of orderedSubs) {
    if (seenSubs.has(sub)) continue
    seenSubs.add(sub)
    const items = catProjects
      .filter((p) => p.subcategory === sub)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.stars - a.stars)
    if (items.length === 0) continue

    lines.push(`### ${sub}`)
    lines.push('')
    for (const p of items) {
      const starBadge = fmtStars(p.stars)
      const mkt = MARKET_BADGE[p.market] || ''
      const feat = p.featured ? '⭐ ' : ''
      const arch = p.isArchived ? ' `[Archived]`' : ''
      const noteText = p.note ? ` *（实测注：${p.note}）*` : ''
      lines.push(
        `- ${feat}[**${p.repo}**](${p.url}) (${starBadge} · ${p.language}) ${mkt}${arch} — ${p.summary}${noteText}`,
      )
    }
    lines.push('')
  }
}

lines.push('---')
lines.push('')
lines.push('## 前沿论文与核心方法论精选')
lines.push('')
lines.push(
  '> 完整交互式检索与“论文 ↔ 开源代码”双向联动视图见：[前沿论文与方法论专题页](https://bigalpha-app.github.io/awesome-ashare/papers/)。',
)
lines.push('')
for (const [trackId, trackName] of PAPER_TRACK_LABELS) {
  const items = papers
    .filter((p) => p.track === trackId)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date))
  if (items.length === 0) continue
  lines.push(`### ${trackName}`)
  lines.push('')
  for (const p of items) {
    const feat = p.featured ? '⭐ ' : ''
    const codePart = p.codeRepo
      ? ` · 代码: [\`${p.codeRepo}\`](https://github.com/${p.codeRepo})`
      : ''
    lines.push(
      `- ${feat}[**${p.shortName}**](${p.url}) (\`${p.venue}\` · ${p.institution})${codePart} — ${p.summary}`,
    )
  }
  lines.push('')
}

lines.push('---')
lines.push('')
lines.push('## 收录口径')
lines.push('')
lines.push(
  `- 数据源持续同步自 GitHub Stars 清单 [\`clong365/lists/量化\`](https://github.com/stars/clong365/lists/%E9%87%8F%E5%8C%96)（最近同步日期：${today}；由 GitHub Actions 每日自动刷新健康度评分与星标趋势，每周自动扫描四轨道新品候选 PR）。`,
)
lines.push(
  `- 采用高纯度量化筛选口径，已剔除 ${excluded.length} 个非量化专向或声明仅供娱乐的仓库，并通过 \`A股专属 / 多市场含A股 / 通用底座 / 外盘参考\` 四档标签明确适用边界。`,
)
lines.push('')
lines.push('## 本地开发与部署')
lines.push('')
lines.push('本站使用 **Astro 7 + Tailwind CSS v4** 构建，纯静态输出，原生支持多路径部署：')
lines.push('')
lines.push('```bash')
lines.push('npm install')
lines.push('npm run dev          # 本地开发预览 (http://localhost:13008/awesome-ashare/)')
lines.push('npm run typecheck    # TypeScript 类型检查')
lines.push('npm run lint         # Biome 代码检查')
lines.push('npm run build        # 默认按 GitHub Pages (/awesome-ashare/) 构建')
lines.push('')
lines.push('# 挂载至自定义子路径（如 www.bigalpha.app/awesome）时：')
lines.push('SITE_URL=https://www.bigalpha.app SITE_BASE=/awesome npm run build')
lines.push('')
lines.push('# 增量刷新 GitHub Star/活跃度并重新生成本 README：')
lines.push('npm run sync:stars && npm run gen:readme')
lines.push('```')
lines.push('')
lines.push('## License')
lines.push('')
lines.push('MIT © [bigalpha-app](https://github.com/bigalpha-app)')
lines.push('')

writeFileSync(resolve(ROOT, 'README.md'), lines.join('\n'), 'utf8')
console.log(
  `Generated README.md (${projects.length} projects across ${categories.length} categories, ${papers.length} papers).`,
)

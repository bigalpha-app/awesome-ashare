import categoriesRaw from '../../data/categories.json'
import excludedRaw from '../../data/excluded.json'
import papersRaw from '../../data/papers.json'
import platformTaxonomyRaw from '../../data/platform-taxonomy.json'
import projectsRaw from '../../data/projects.json'
import tdxLineageRaw from '../../data/tdx-lineage.json'
import type {
  ActivityStatus,
  Category,
  ExcludedRepo,
  MarketScope,
  Paper,
  PaperTrack,
  PlatformTaxonomyData,
  Project,
  TdxLineageData,
} from './types'

export const categories = categoriesRaw as Category[]
export const projects = projectsRaw as Project[]
export const excludedRepos = excludedRaw as ExcludedRepo[]
export const papers = papersRaw as Paper[]
export const tdxLineage = tdxLineageRaw as TdxLineageData
export const platformTaxonomy = platformTaxonomyRaw as PlatformTaxonomyData

export const categoryMap = new Map<string, Category>(categories.map((c) => [c.slug, c]))
export const projectMap = new Map<string, Project>(projects.map((p) => [p.repo, p]))

export const papersByRepoMap = new Map<string, Paper[]>()
for (const paper of papers) {
  if (!paper.codeRepo) continue
  const list = papersByRepoMap.get(paper.codeRepo) ?? []
  list.push(paper)
  papersByRepoMap.set(paper.codeRepo, list)
}

export const PAPER_TRACKS: Array<{
  id: PaperTrack
  name: string
  enName: string
  description: string
}> = [
  {
    id: 'self-evolving-alpha',
    name: '自进化因子与自主量化',
    enName: 'Self-Evolving Alpha & Quant RSI',
    description: '因子-模型协同优化、AST 抗衰减正则、轨迹进化、结构化过程记忆与 MCP 研究协议。',
  },
  {
    id: 'multi-agent-trading',
    name: '多智能体投研与交易决策',
    enName: 'Multi-Agent Trading Systems',
    description: '多角色投研辩论、短周期价格微结构智能体与选择性共识降幻觉机制。',
  },
  {
    id: 'foundation-models',
    name: '金融基础模型与基准平台',
    enName: 'Foundation Models & Platforms',
    description: 'K 线专用时序基础模型（Kronos）与 AI 量化研究公共基准底座（Qlib）。',
  },
  {
    id: 'statistical-rigor',
    name: '防过拟合、多重检验与外生裁判',
    enName: 'Statistical Rigor & Exogenous Verification',
    description: '外生密封验收环（SEAL）、金融假发现率（FDR）与紧缩夏普比率（DSR）防作弊基石。',
  },
  {
    id: 'general-rsi',
    name: '通用 AI 递归自进化上游范式',
    enName: 'General RSI & Program Evolution',
    description: 'AlphaEvolve、ShinkaEvolve、DGM 与 Hyperagents 等正向量化外溢的程序进化范式。',
  },
]

export const paperTrackMap = new Map(PAPER_TRACKS.map((t) => [t.id, t]))

export function getPaperStats() {
  const total = papers.length
  const withCode = papers.filter((p) => Boolean(p.codeRepo)).length
  const ashareDirect = papers.filter(
    (p) => p.market === 'ashare' || p.market === 'multi_ashare',
  ).length
  const featured = papers.filter((p) => p.featured).length
  const trackCounts: Record<string, number> = {}
  for (const t of PAPER_TRACKS) trackCounts[t.id] = 0
  for (const p of papers) {
    trackCounts[p.track] = (trackCounts[p.track] ?? 0) + 1
  }
  return { total, withCode, ashareDirect, featured, trackCounts }
}

export const MARKET_LABELS: Record<MarketScope, { label: string; short: string }> = {
  ashare: { label: 'A股专属', short: 'A股专属' },
  multi_ashare: { label: '多市场含A股', short: '含A股' },
  general: { label: '通用量化底座', short: '通用底座' },
  global_crypto: { label: '外盘·加密参考', short: '外盘参考' },
}

export const ACTIVITY_LABELS: Record<ActivityStatus, string> = {
  active: '活跃',
  stable: '稳定',
  stale: '较久未更',
  archived: '已归档',
}

export const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3572A5',
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  Rust: '#DEA584',
  Go: '#00ADD8',
  'Jupyter Notebook': '#DA5B0B',
  'C++': '#F34B7D',
  C: '#555555',
  'C#': '#178600',
  Java: '#B07219',
  HTML: '#E34C26',
  PHP: '#4F5D95',
  PLpgSQL: '#336790',
  Cython: '#FEDF5B',
  Other: '#8B949E',
}

export function formatStars(n: number): string {
  if (n >= 10000) {
    return `${(n / 1000).toFixed(1)}k`
  }
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}k`
  }
  return String(n)
}

export function getCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const c of categories) {
    counts[c.slug] = 0
  }
  for (const p of projects) {
    counts[p.category] = (counts[p.category] ?? 0) + 1
  }
  return counts
}

export function getSiteStats() {
  const total = projects.length
  const ashareDirect = projects.filter(
    (p) => p.market === 'ashare' || p.market === 'multi_ashare',
  ).length
  const ashareOnly = projects.filter((p) => p.market === 'ashare').length
  const activeCount = projects.filter((p) => p.activity === 'active').length
  const healthyCount = projects.filter((p) => p.healthGrade === 'A' || p.healthGrade === 'B').length
  const auditedCount = projects.filter((p) => Boolean(p.note)).length
  const featuredCount = projects.filter((p) => p.featured).length

  const langCounts = new Map<string, number>()
  for (const p of projects) {
    langCounts.set(p.language, (langCounts.get(p.language) ?? 0) + 1)
  }
  const topLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([lang, count]) => ({ lang, count }))

  return {
    total,
    ashareDirect,
    ashareOnly,
    activeCount,
    healthyCount,
    auditedCount,
    featuredCount,
    categoryCount: categories.length,
    topLanguages,
  }
}

export const QUICK_TAGS = [
  'TDX协议',
  'MCP',
  'Agent Skill',
  '自进化',
  '多智能体',
  'DuckDB',
  'Rust',
  'QMT',
  '缠论',
  'Kronos',
  'Qlib',
  '龙虎榜',
  '研报复现',
] as const

export type MarketScope = 'ashare' | 'multi_ashare' | 'general' | 'global_crypto'

export type ActivityStatus = 'active' | 'stable' | 'stale' | 'archived'

export type HealthGrade = 'A' | 'B' | 'C' | 'D' | 'Archived'

export interface Category {
  slug: string
  name: string
  enName: string
  icon: string
  description: string
  subcategories: string[]
}

export interface Project {
  repo: string
  name: string
  owner: string
  url: string
  homepage: string
  stars: number
  forks: number
  language: string
  license: string
  pushedAt: string
  createdAt: string
  isArchived: boolean
  activity: ActivityStatus
  commits90d: number
  openIssues: number
  closedIssues: number
  hasIssuesEnabled: boolean
  issueCloseRate: number | null
  mergedPRs: number
  latestReleaseTag: string
  latestReleaseAt: string
  starsDelta7d: number | null
  starsDelta30d: number | null
  healthScore: number
  healthGrade: HealthGrade
  topics: string[]
  rawDescription: string
  category: string
  subcategory: string
  market: MarketScope
  summary: string
  tags: string[]
  featured: boolean
  note?: string
}

export interface ExcludedRepo {
  repo: string
  reason: string
}

export type PaperTrack =
  | 'self-evolving-alpha'
  | 'multi-agent-trading'
  | 'foundation-models'
  | 'statistical-rigor'
  | 'general-rsi'

export interface Paper {
  id: string
  shortName: string
  title: string
  institution: string
  venue: string
  year: number
  date: string
  arxivId?: string
  url: string
  track: PaperTrack
  market: MarketScope
  summary: string
  metrics?: string
  note?: string
  codeRepo?: string
  codeLabel?: string
  tags: string[]
  featured: boolean
}

export interface TdxLineageNode {
  repo: string
  role: string
  lang: string
  parent?: string
  status: ActivityStatus
  highlight: string
}

export interface TdxLineageTrack {
  id: string
  name: string
  description: string
  nodes: TdxLineageNode[]
}

export interface TdxMatrixRow {
  repo: string
  lang: string
  commands: string
  f10Finance: boolean
  callAuction: boolean
  mcpOrRest: string
  bestFor: string
}

export interface TdxLineageData {
  title: string
  subtitle: string
  updatedAt: string
  lineages: TdxLineageTrack[]
  matrix: TdxMatrixRow[]
}

export interface PlatformTaxonomyData {
  title: string
  subtitle: string
  dimensions: Array<{
    code: string
    name: string
    options: Array<{
      label: string
      desc: string
      examples: string[]
    }>
  }>
  benchmarkMatrix: Array<{
    repo: string
    engine: string
    signal: string
    live: string
    market: string
    deploy: string
  }>
}

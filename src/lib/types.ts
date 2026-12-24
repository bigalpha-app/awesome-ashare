export type MarketScope = 'ashare' | 'multi_ashare' | 'general' | 'global_crypto'

export type ActivityStatus = 'active' | 'stable' | 'stale' | 'archived'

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

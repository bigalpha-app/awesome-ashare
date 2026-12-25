#!/usr/bin/env node
/**
 * Sync repository metadata + health telemetry (stars, forks, pushedAt, commits90d,
 * issueCloseRate, mergedPRs, latestRelease, healthScore, healthGrade, starsDelta7d/30d)
 * for all curated entries in data/overrides.json into data/projects.json
 * and rolling 35-day snapshot data/star-history.json.
 *
 * Optional: if GITHUB_LIST_ID is explicitly provided, also scans that GitHub UserList
 * to report any newly starred uncurated repos.
 *
 * Auth priority:
 *   1. process.env.GITHUB_TOKEN (GitHub Actions / CI)
 *   2. `gh api graphql` CLI (local developer machine)
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const OPTIONAL_LIST_ID = (process.env.GITHUB_LIST_ID || '').trim()
const HISTORY_PATH = resolve(ROOT, 'data/star-history.json')
const HISTORY_KEEP_DAYS = 35

const REPO_FIELDS = `
  nameWithOwner
  name
  url
  description
  stargazerCount
  forkCount
  primaryLanguage { name }
  repositoryTopics(first: 10) { nodes { topic { name } } }
  pushedAt
  createdAt
  isArchived
  hasIssuesEnabled
  licenseInfo { spdxId }
  homepageUrl
  openIssues: issues(states: OPEN) { totalCount }
  closedIssues: issues(states: CLOSED) { totalCount }
  mergedPRs: pullRequests(states: MERGED) { totalCount }
  latestRelease { tagName publishedAt }
  defaultBranchRef {
    target {
      ... on Commit {
        history(since: $since) { totalCount }
      }
    }
  }
`

const LIST_QUERY = `
query($id: ID!, $cursor: String, $since: GitTimestamp!) {
  node(id: $id) {
    ... on UserList {
      items(first: 50, after: $cursor) {
        totalCount
        pageInfo { hasNextPage endCursor }
        nodes {
          ... on Repository {
            ${REPO_FIELDS}
          }
        }
      }
    }
  }
}
`

async function runGraphQL(query, variables = {}) {
  const token = process.env.GITHUB_TOKEN
  if (token) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'awesome-ashare-sync',
      },
      body: JSON.stringify({ query, variables }),
    })
    if (!res.ok) {
      throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`)
    }
    const json = await res.json()
    if (json.errors?.length && !json.data) {
      throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`)
    }
    return json
  }

  const args = ['api', 'graphql', '-f', `query=${query}`]
  for (const [k, v] of Object.entries(variables)) {
    if (v !== null && v !== undefined) {
      args.push('-f', `${k}=${v}`)
    }
  }
  const out = execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 2048 })
  return JSON.parse(out)
}

async function fetchExtraRepos(repoNames, sinceIso) {
  const nodes = []
  const BATCH_SIZE = 30
  const CONCURRENCY = 3
  const chunks = []
  for (let i = 0; i < repoNames.length; i += BATCH_SIZE) {
    chunks.push(repoNames.slice(i, i + BATCH_SIZE))
  }
  for (let i = 0; i < chunks.length; i += CONCURRENCY) {
    const wave = chunks.slice(i, i + CONCURRENCY)
    const results = await Promise.all(
      wave.map(async (chunk) => {
        const parts = chunk.map((full, idx) => {
          const [owner, name] = full.split('/')
          return `r${idx}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${REPO_FIELDS} }`
        })
        const query = `query($since: GitTimestamp!) {\n${parts.join('\n')}\n}`
        const res = await runGraphQL(query, { since: sinceIso })
        return Object.values(res?.data || {}).filter((val) => val?.nameWithOwner)
      }),
    )
    for (const group of results) nodes.push(...group)
  }
  return nodes
}

function daysSince(isoStr) {
  if (!isoStr) return Number.POSITIVE_INFINITY
  const ms = Date.parse(isoStr)
  if (Number.isNaN(ms)) return Number.POSITIVE_INFINITY
  return Math.max(0, (Date.now() - ms) / (1000 * 60 * 60 * 24))
}

function computeActivity(pushedAt, isArchived) {
  if (isArchived) return 'archived'
  const diffDays = daysSince(pushedAt)
  if (diffDays <= 185) return 'active'
  if (diffDays <= 550) return 'stable'
  return 'stale'
}

/**
 * Transparent 0-100 health score across 4 orthogonal dimensions:
 *   1. Recency & 90d commit velocity (35 pts)
 *   2. Issue resolution rate (25 pts; neutral 15 pts if issues disabled or <5 total)
 *   3. Engineering & collaboration signals: license, releases, merged PRs (20 pts)
 *   4. Community adoption & momentum: stars, forks, recent growth (20 pts)
 */
function computeHealth({
  pushedAt,
  isArchived,
  commits90d,
  openIssues,
  closedIssues,
  hasIssuesEnabled,
  mergedPRs,
  license,
  latestReleaseAt,
  stars,
  forks,
}) {
  const pushedDays = daysSince(pushedAt)
  let recencyPts = 1
  if (pushedDays <= 30) recencyPts = 20
  else if (pushedDays <= 90) recencyPts = 17
  else if (pushedDays <= 185) recencyPts = 13
  else if (pushedDays <= 365) recencyPts = 8
  else if (pushedDays <= 550) recencyPts = 4

  const commitPts = Math.min(15, Math.round((15 * Math.log1p(commits90d)) / Math.log1p(60)))

  const totalIssues = openIssues + closedIssues
  const issueCloseRate =
    hasIssuesEnabled && totalIssues >= 5 ? Math.round((closedIssues / totalIssues) * 100) : null
  const issuePts = issueCloseRate === null ? 15 : Math.round((25 * issueCloseRate) / 100)

  const licensePts = license && license !== 'NOASSERTION' ? 5 : 0
  let releasePts = 0
  if (latestReleaseAt) {
    releasePts = daysSince(latestReleaseAt) <= 365 ? 8 : 4
  }
  const prPts = Math.min(7, Math.round((7 * Math.log1p(mergedPRs)) / Math.log1p(50)))

  const starPts = Math.min(14, Math.round((14 * Math.log1p(stars)) / Math.log1p(5000)))
  const forkPts = Math.min(6, Math.round((6 * Math.log1p(forks)) / Math.log1p(500)))

  const rawScore = Math.max(
    0,
    Math.min(
      100,
      recencyPts + commitPts + issuePts + licensePts + releasePts + prPts + starPts + forkPts,
    ),
  )

  if (isArchived) {
    return {
      issueCloseRate,
      healthScore: Math.min(35, rawScore),
      healthGrade: 'Archived',
    }
  }

  let healthGrade = 'D'
  if (rawScore >= 75) healthGrade = 'A'
  else if (rawScore >= 60) healthGrade = 'B'
  else if (rawScore >= 42) healthGrade = 'C'

  return {
    issueCloseRate,
    healthScore: rawScore,
    healthGrade,
  }
}

function loadHistory() {
  if (!existsSync(HISTORY_PATH)) {
    return { snapshots: {} }
  }
  try {
    const parsed = JSON.parse(readFileSync(HISTORY_PATH, 'utf8'))
    if (parsed && typeof parsed.snapshots === 'object') {
      return parsed
    }
  } catch {
    // ignore malformed history
  }
  return { snapshots: {} }
}

function findSnapshotNearDaysAgo(snapshots, todayStr, targetDays) {
  const todayMs = Date.parse(`${todayStr}T00:00:00Z`)
  const dates = Object.keys(snapshots)
    .filter((d) => d < todayStr)
    .sort()
  if (dates.length === 0) return null

  let bestDate = null
  let bestDiff = Number.POSITIVE_INFINITY
  for (const d of dates) {
    const ageDays = (todayMs - Date.parse(`${d}T00:00:00Z`)) / (1000 * 60 * 60 * 24)
    if (ageDays < Math.max(1, targetDays - 3)) continue
    const diff = Math.abs(ageDays - targetDays)
    if (diff < bestDiff) {
      bestDiff = diff
      bestDate = d
    }
  }
  // If history is still building up (< targetDays), accept oldest available snapshot for 7d when >= 2 days old
  if (!bestDate && targetDays === 7) {
    const oldest = dates[0]
    const ageDays = (todayMs - Date.parse(`${oldest}T00:00:00Z`)) / (1000 * 60 * 60 * 24)
    if (ageDays >= 1) bestDate = oldest
  }
  return bestDate ? snapshots[bestDate] : null
}

function writeJobSummary(projects, uncurated) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY
  if (!summaryPath) return

  const grades = { A: 0, B: 0, C: 0, D: 0, Archived: 0 }
  for (const p of projects) {
    grades[p.healthGrade] = (grades[p.healthGrade] ?? 0) + 1
  }

  const featuredWarnings = projects.filter(
    (p) => p.featured && (p.isArchived || p.healthGrade === 'D' || daysSince(p.pushedAt) > 365),
  )
  const movers = projects
    .filter((p) => typeof p.starsDelta7d === 'number' && p.starsDelta7d > 0)
    .sort((a, b) => (b.starsDelta7d ?? 0) - (a.starsDelta7d ?? 0))
    .slice(0, 10)

  const lines = [
    `## 📊 Awesome A-Share 每日健康度巡检报告 (${new Date().toISOString().slice(0, 10)})`,
    '',
    `- **收录总数**: ${projects.length} 个项目`,
    `- **健康分布**: A 级 **${grades.A}** · B 级 **${grades.B}** · C 级 **${grades.C}** · D 级 **${grades.D}** · 已归档 **${grades.Archived}**`,
    '',
  ]

  if (featuredWarnings.length > 0) {
    lines.push('### ⚠️ 精选项目维护预警（已归档 / D 级 / 超 1 年未更）')
    lines.push('')
    for (const p of featuredWarnings) {
      lines.push(
        `- [\`${p.repo}\`](${p.url}) — 等级 \`${p.healthGrade}\` (${p.healthScore}分), 最近更新 \`${p.pushedAt}\`, 近90天 \`${p.commits90d}\` commits`,
      )
    }
    lines.push('')
  }

  if (movers.length > 0) {
    lines.push('### 🚀 近 7 日 Star 增长 Top 10')
    lines.push('')
    for (const p of movers) {
      lines.push(
        `- [\`${p.repo}\`](${p.url}) — **+${p.starsDelta7d}★** (总 ${p.stars}★, 健康度 \`${p.healthGrade}\`)`,
      )
    }
    lines.push('')
  }

  if (uncurated.length > 0) {
    lines.push(`### 🆕 GitHub 清单新增未归档仓库 (${uncurated.length})`)
    lines.push('')
    for (const repo of uncurated) {
      lines.push(`- \`${repo}\``)
    }
    lines.push('')
  }

  appendFileSync(summaryPath, `${lines.join('\n')}\n`, 'utf8')
}

async function main() {
  const overrides = JSON.parse(readFileSync(resolve(ROOT, 'data/overrides.json'), 'utf8'))
  const excluded = JSON.parse(readFileSync(resolve(ROOT, 'data/excluded.json'), 'utf8'))
  const excludedSet = new Set(excluded.map((e) => e.repo))

  const since90d = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  const todayStr = new Date().toISOString().slice(0, 10)

  const byRepo = new Map()
  let listCount = 0

  if (OPTIONAL_LIST_ID) {
    try {
      let cursor = null
      while (true) {
        const res = await runGraphQL(LIST_QUERY, {
          id: OPTIONAL_LIST_ID,
          cursor,
          since: since90d,
        })
        const items = res?.data?.node?.items
        if (!items) throw new Error('Unexpected UserList GraphQL response shape')
        for (const node of items.nodes) {
          if (node?.nameWithOwner) byRepo.set(node.nameWithOwner, node)
        }
        if (!items.pageInfo?.hasNextPage) break
        cursor = items.pageInfo.endCursor
      }
      listCount = byRepo.size
    } catch (err) {
      console.warn(
        `Warning: Unable to read optional GITHUB_LIST_ID (${err.message}). Continuing with data/overrides.json.`,
      )
    }
  }

  // Batch-fetch all curated repos in overrides.json not yet retrieved
  const batchNames = Object.keys(overrides).filter(
    (name) => !byRepo.has(name) && !excludedSet.has(name),
  )
  if (batchNames.length > 0) {
    const batchNodes = await fetchExtraRepos(batchNames, since90d)
    for (const node of batchNodes) {
      byRepo.set(node.nameWithOwner, node)
    }
  }

  // Rolling star history snapshots
  const history = loadHistory()
  const snap7d = findSnapshotNearDaysAgo(history.snapshots, todayStr, 7)
  const snap30d = findSnapshotNearDaysAgo(history.snapshots, todayStr, 30)
  const todaySnap = {}

  const projects = []
  const uncurated = []

  for (const r of byRepo.values()) {
    const repoName = r.nameWithOwner
    if (excludedSet.has(repoName)) continue

    const meta = overrides[repoName]
    if (!meta) {
      uncurated.push(repoName)
      continue
    }

    const pushedAt = (r.pushedAt || '').slice(0, 10)
    const isArchived = Boolean(r.isArchived)
    const topics = (r.repositoryTopics?.nodes || []).map((t) => t?.topic?.name).filter(Boolean)
    const stars = r.stargazerCount ?? 0
    const forks = r.forkCount ?? 0
    const license = r.licenseInfo?.spdxId || ''
    const hasIssuesEnabled = r.hasIssuesEnabled !== false
    const openIssues = r.openIssues?.totalCount ?? 0
    const closedIssues = r.closedIssues?.totalCount ?? 0
    const mergedPRs = r.mergedPRs?.totalCount ?? 0
    const commits90d = r.defaultBranchRef?.target?.history?.totalCount ?? 0
    const latestReleaseTag = r.latestRelease?.tagName || ''
    const latestReleaseAt = (r.latestRelease?.publishedAt || '').slice(0, 10)

    todaySnap[repoName] = stars
    const starsDelta7d =
      snap7d && typeof snap7d[repoName] === 'number' ? stars - snap7d[repoName] : null
    const starsDelta30d =
      snap30d && typeof snap30d[repoName] === 'number' ? stars - snap30d[repoName] : null

    const health = computeHealth({
      pushedAt: r.pushedAt,
      isArchived,
      commits90d,
      openIssues,
      closedIssues,
      hasIssuesEnabled,
      mergedPRs,
      license,
      latestReleaseAt: r.latestRelease?.publishedAt || '',
      stars,
      forks,
    })

    projects.push({
      repo: repoName,
      name: r.name,
      owner: repoName.split('/')[0],
      url: r.url,
      homepage: r.homepageUrl || '',
      stars,
      forks,
      language: r.primaryLanguage?.name || 'Other',
      license,
      pushedAt,
      createdAt: (r.createdAt || '').slice(0, 10),
      isArchived,
      activity: computeActivity(r.pushedAt, isArchived),
      commits90d,
      openIssues,
      closedIssues,
      hasIssuesEnabled,
      issueCloseRate: health.issueCloseRate,
      mergedPRs,
      latestReleaseTag,
      latestReleaseAt,
      starsDelta7d,
      starsDelta30d,
      healthScore: health.healthScore,
      healthGrade: health.healthGrade,
      topics,
      rawDescription: (r.description || '').trim(),
      category: meta.category,
      subcategory: meta.subcategory,
      market: meta.market,
      summary: meta.summary,
      tags: meta.tags,
      featured: Boolean(meta.featured),
      ...(meta.note ? { note: meta.note } : {}),
    })
  }

  projects.sort((a, b) => Number(b.featured) - Number(a.featured) || b.stars - a.stars)

  writeFileSync(
    resolve(ROOT, 'data/projects.json'),
    `${JSON.stringify(projects, null, 2)}\n`,
    'utf8',
  )

  // Save rolling 35-day star history snapshot
  history.snapshots[todayStr] = todaySnap
  const sortedDates = Object.keys(history.snapshots).sort()
  if (sortedDates.length > HISTORY_KEEP_DAYS) {
    for (const oldDate of sortedDates.slice(0, sortedDates.length - HISTORY_KEEP_DAYS)) {
      delete history.snapshots[oldDate]
    }
  }
  writeFileSync(HISTORY_PATH, `${JSON.stringify(history, null, 2)}\n`, 'utf8')

  const dist = projects.reduce((acc, p) => {
    acc[p.healthGrade] = (acc[p.healthGrade] || 0) + 1
    return acc
  }, {})

  const sourceSummary = OPTIONAL_LIST_ID
    ? `${batchNames.length} from overrides.json + ${listCount} via optional list`
    : `${batchNames.length} from data/overrides.json`
  console.log(`Synced ${projects.length} curated repos (${sourceSummary}).`)
  console.log(
    `Health distribution: A=${dist.A || 0}, B=${dist.B || 0}, C=${dist.C || 0}, D=${dist.D || 0}, Archived=${dist.Archived || 0}`,
  )
  if (uncurated.length > 0) {
    console.log(
      `\nFound ${uncurated.length} newly starred repo(s) not yet in data/overrides.json or data/excluded.json:`,
    )
    for (const name of uncurated) {
      console.log(`  - ${name}`)
    }
  }

  writeJobSummary(projects, uncurated)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

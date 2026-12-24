#!/usr/bin/env node
/**
 * Sync repository metadata (stars, forks, pushedAt, archived, topics, license)
 * from GitHub Stars List (clong365/lists/量化) + any additional curated entries in data/overrides.json
 * into data/projects.json while preserving curated fields and exclusions in data/excluded.json.
 *
 * Auth priority:
 *   1. process.env.GITHUB_TOKEN (GitHub Actions / CI)
 *   2. `gh api graphql` CLI (local developer machine)
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const LIST_ID = process.env.GITHUB_LIST_ID || 'UL_kwDOAAJLk84AZqBz'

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
  licenseInfo { spdxId }
  homepageUrl
`

const LIST_QUERY = `
query($id: ID!, $cursor: String) {
  node(id: $id) {
    ... on UserList {
      items(first: 100, after: $cursor) {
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
    if (json.errors?.length) {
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
  const out = execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
  return JSON.parse(out)
}

async function fetchExtraRepos(repoNames) {
  const nodes = []
  for (let i = 0; i < repoNames.length; i += 20) {
    const chunk = repoNames.slice(i, i + 20)
    const parts = chunk.map((full, idx) => {
      const [owner, name] = full.split('/')
      return `r${idx}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${REPO_FIELDS} }`
    })
    const res = await runGraphQL(`query { ${parts.join('\n')} }`)
    for (const val of Object.values(res?.data || {})) {
      if (val?.nameWithOwner) nodes.push(val)
    }
  }
  return nodes
}

function computeActivity(pushedAt, isArchived) {
  if (isArchived) return 'archived'
  if (!pushedAt) return 'stale'
  const diffDays = (Date.now() - Date.parse(pushedAt)) / (1000 * 60 * 60 * 24)
  if (diffDays <= 185) return 'active'
  if (diffDays <= 550) return 'stable'
  return 'stale'
}

async function main() {
  const overrides = JSON.parse(readFileSync(resolve(ROOT, 'data/overrides.json'), 'utf8'))
  const excluded = JSON.parse(readFileSync(resolve(ROOT, 'data/excluded.json'), 'utf8'))
  const excludedSet = new Set(excluded.map((e) => e.repo))

  const byRepo = new Map()
  let cursor = null
  while (true) {
    const res = await runGraphQL(LIST_QUERY, { id: LIST_ID, cursor })
    const items = res?.data?.node?.items
    if (!items) throw new Error('Unexpected GraphQL response shape')
    for (const node of items.nodes) {
      if (node?.nameWithOwner) byRepo.set(node.nameWithOwner, node)
    }
    if (!items.pageInfo?.hasNextPage) break
    cursor = items.pageInfo.endCursor
  }

  const listCount = byRepo.size
  // Also fetch any curated repo present in overrides.json that isn't yet in the Stars List
  const extraNames = Object.keys(overrides).filter(
    (name) => !byRepo.has(name) && !excludedSet.has(name),
  )
  if (extraNames.length > 0) {
    const extraNodes = await fetchExtraRepos(extraNames)
    for (const node of extraNodes) {
      byRepo.set(node.nameWithOwner, node)
    }
  }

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

    projects.push({
      repo: repoName,
      name: r.name,
      owner: repoName.split('/')[0],
      url: r.url,
      homepage: r.homepageUrl || '',
      stars: r.stargazerCount ?? 0,
      forks: r.forkCount ?? 0,
      language: r.primaryLanguage?.name || 'Other',
      license: r.licenseInfo?.spdxId || '',
      pushedAt,
      createdAt: (r.createdAt || '').slice(0, 10),
      isArchived,
      activity: computeActivity(r.pushedAt, isArchived),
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

  console.log(
    `Synced ${projects.length} curated repos (${listCount} from Stars List + ${extraNames.length} extra overrides).`,
  )
  if (uncurated.length > 0) {
    console.log(
      `\nFound ${uncurated.length} newly starred repo(s) not yet in data/overrides.json or data/excluded.json:`,
    )
    for (const name of uncurated) {
      console.log(`  - ${name}`)
    }
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

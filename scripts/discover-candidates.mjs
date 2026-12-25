#!/usr/bin/env node
/**
 * Weekly 4-track quant open-source discovery & dual-mode pre-classifier.
 *
 * Tracks (see docs/discovery-guide.md):
 *   A. A-share native (CN keywords + TDX/QMT/PTrade + a-share topics)
 *   B. Academic & AI self-evolving quant (decomposed OR phrases, low star threshold)
 *   C. arXiv q-fin.TR / q-fin.PM / q-fin.CP recent papers -> GitHub repo links
 *   D. General quant topics sorted by recent updates
 *
 * Pre-classification priority:
 *   1. Gemini API (when GEMINI_API_KEY is set)
 *   2. GitHub Models (when GITHUB_TOKEN + ENABLE_GITHUB_MODELS=true)
 *   3. Deterministic keyword-rule classifier (zero-key fallback)
 *
 * Usage:
 *   node scripts/discover-candidates.mjs [--apply] [--limit 10] [--report /tmp/pr.md]
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

const args = process.argv.slice(2)
const APPLY = args.includes('--apply')
const limitIdx = args.indexOf('--limit')
const LIMIT = Number(
  (limitIdx >= 0 ? args[limitIdx + 1] : null) || process.env.DISCOVER_LIMIT || 10,
)
const reportIdx = args.indexOf('--report')
const REPORT_PATH = reportIdx >= 0 ? args[reportIdx + 1] : null

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function isoDaysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

async function githubRest(path) {
  const token = process.env.GITHUB_TOKEN
  if (token) {
    const res = await fetch(`https://api.github.com/${path.replace(/^\//, '')}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'awesome-ashare-discovery',
      },
    })
    if (!res.ok) {
      throw new Error(`GitHub REST ${res.status}: ${(await res.text()).slice(0, 200)}`)
    }
    return res.json()
  }
  const out = execFileSync('gh', ['api', path.replace(/^\//, '')], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  })
  return JSON.parse(out)
}

async function githubGraphQL(query, variables = {}) {
  const token = process.env.GITHUB_TOKEN
  if (token) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'awesome-ashare-discovery',
      },
      body: JSON.stringify({ query, variables }),
    })
    if (!res.ok) {
      throw new Error(`GitHub GraphQL ${res.status}: ${(await res.text()).slice(0, 200)}`)
    }
    return res.json()
  }
  const args = ['api', 'graphql', '-f', `query=${query}`]
  for (const [k, v] of Object.entries(variables)) {
    if (v !== null && v !== undefined) args.push('-f', `${k}=${v}`)
  }
  return JSON.parse(execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }))
}

async function discoverFromInboxList(listId) {
  const repos = new Map()
  if (!listId) return repos
  const query = `
  query($id: ID!, $cursor: String) {
    node(id: $id) {
      ... on UserList {
        items(first: 100, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            ... on Repository {
              nameWithOwner
              url
              stargazerCount
              forkCount
              primaryLanguage { name }
              pushedAt
              createdAt
              description
              isArchived
              isFork
              repositoryTopics(first: 10) { nodes { topic { name } } }
            }
          }
        }
      }
    }
  }
  `
  try {
    let cursor = null
    while (true) {
      const res = await githubGraphQL(query, { id: listId, cursor })
      const items = res?.data?.node?.items
      if (!items) break
      for (const item of items.nodes || []) {
        if (!item?.nameWithOwner || item.isArchived || item.isFork) continue
        repos.set(item.nameWithOwner.toLowerCase(), {
          repo: item.nameWithOwner,
          url: item.url,
          stars: item.stargazerCount ?? 0,
          forks: item.forkCount ?? 0,
          language: item.primaryLanguage?.name || 'Other',
          pushedAt: (item.pushedAt || '').slice(0, 10),
          createdAt: (item.createdAt || '').slice(0, 10),
          description: (item.description || '').replace(/\s+/g, ' ').trim(),
          topics: (item.repositoryTopics?.nodes || []).map((t) => t?.topic?.name).filter(Boolean),
          tracks: ['Track-0:Inbox'],
        })
      }
      if (!items.pageInfo?.hasNextPage) break
      cursor = items.pageInfo.endCursor
    }
  } catch (err) {
    console.warn(`Inbox list discovery warning: ${err.message}`)
  }
  return repos
}

async function fetchReadmeHead(fullName) {
  try {
    const data = await githubRest(`repos/${fullName}/readme`)
    if (!data?.content) return ''
    return Buffer.from(data.content, 'base64').toString('utf8').slice(0, 2600)
  } catch {
    return ''
  }
}

async function searchGitHubRepos(queries) {
  const found = new Map()
  for (const { track, q, sort = 'stars', perPage = 15 } of queries) {
    try {
      const url = `search/repositories?q=${encodeURIComponent(q)}&sort=${sort}&order=desc&per_page=${perPage}`
      const res = await githubRest(url)
      for (const item of res?.items || []) {
        if (!item?.full_name || item.fork || item.archived || item.disabled) continue
        const key = item.full_name.toLowerCase()
        const existing = found.get(key)
        if (existing) {
          if (!existing.tracks.includes(track)) existing.tracks.push(track)
        } else {
          found.set(key, {
            repo: item.full_name,
            url: item.html_url,
            stars: item.stargazers_count ?? 0,
            forks: item.forks_count ?? 0,
            language: item.language || 'Other',
            pushedAt: (item.pushed_at || '').slice(0, 10),
            createdAt: (item.created_at || '').slice(0, 10),
            description: (item.description || '').replace(/\s+/g, ' ').trim(),
            topics: item.topics || [],
            tracks: [track],
          })
        }
      }
    } catch (err) {
      console.warn(`Search warning [${track}]: ${err.message}`)
    }
    await sleep(2200) // Respect 30 req/min GitHub Search API rate limit
  }
  return found
}

async function discoverFromArxiv() {
  const repos = new Map()
  try {
    const url =
      'https://export.arxiv.org/api/query?search_query=cat:q-fin.TR+OR+cat:q-fin.PM+OR+cat:q-fin.CP&sortBy=submittedDate&sortOrder=descending&max_results=40'
    const res = await fetch(url, { headers: { 'User-Agent': 'awesome-ashare-discovery/1.0' } })
    if (!res.ok) return repos
    const xml = await res.text()
    const regex = /https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/g
    const seen = new Set()
    for (const match of xml.matchAll(regex)) {
      const owner = match[1]
      const name = match[2].replace(/[).,;:'"]+$/, '').replace(/\.git$/, '')
      if (!owner || !name || ['topics', 'orgs', 'features', 'marketplace'].includes(owner)) continue
      const full = `${owner}/${name}`
      if (seen.has(full.toLowerCase())) continue
      seen.add(full.toLowerCase())
      try {
        const item = await githubRest(`repos/${full}`)
        if (!item?.full_name || item.fork || item.archived || item.disabled) continue
        repos.set(item.full_name.toLowerCase(), {
          repo: item.full_name,
          url: item.html_url,
          stars: item.stargazers_count ?? 0,
          forks: item.forks_count ?? 0,
          language: item.language || 'Other',
          pushedAt: (item.pushed_at || '').slice(0, 10),
          createdAt: (item.created_at || '').slice(0, 10),
          description: (item.description || '').replace(/\s+/g, ' ').trim(),
          topics: item.topics || [],
          tracks: ['Track-C:arXiv'],
        })
      } catch {
        // Repo link in paper may be private or not yet published
      }
      await sleep(300)
    }
  } catch (err) {
    console.warn(`arXiv discovery warning: ${err.message}`)
  }
  return repos
}

function scoreCandidate(c) {
  let score = Math.log1p(c.stars) * 12
  if (c.tracks.includes('Track-0:Inbox')) score += 120
  if (c.tracks.some((t) => t.startsWith('Track-A'))) score += 22
  if (c.tracks.some((t) => t.startsWith('Track-B'))) score += 18
  if (c.tracks.some((t) => t.startsWith('Track-C'))) score += 25
  if (c.tracks.length > 1) score += 10
  const text = `${c.repo} ${c.description} ${c.topics.join(' ')}`.toLowerCase()
  if (
    /a股|ashare|a-share|csi\s*300|csi\s*500|通达信|tdx|qmt|ptrade|缠论|tushare|akshare/.test(text)
  ) {
    score += 20
  }
  return score
}

function ruleClassify(candidate, readme, categories) {
  const blob =
    `${candidate.repo} ${candidate.description} ${candidate.topics.join(' ')} ${readme.slice(0, 1400)}`.toLowerCase()

  // Reject obvious non-quant noise
  const quantSignal =
    /quant|量化|stock|股票|a股|ashare|a-share|trading|交易|backtest|回测|factor|因子|alpha|tdx|通达信|qmt|ptrade|kline|k线|缠论|finrl|qlib|portfolio|组合优化|sharpe|期货|可转债|龙虎榜|candlestick|ohlcv/.test(
      blob,
    )
  if (!quantSignal) {
    return { keep: false, reason: '规则初筛未检测到明确量化/金融核心关键词', mode: 'rule' }
  }

  let market = 'general'
  if (
    /a股|通达信|tdx|qmt|miniqmt|xtquant|ptrade|同花顺|东方财富|龙虎榜|涨停|连板|缠论|沪深|中证|可转债|tushare|akshare/.test(
      blob,
    )
  ) {
    market = /us stock|美股|港股|crypto|binance|s&p|nasdaq|多市场|global/.test(blob)
      ? 'multi_ashare'
      : 'ashare'
  } else if (/crypto|binance|okx|bybit|solana|bitcoin|btc|eth|defi|polymarket|perp/.test(blob)) {
    market = 'global_crypto'
  }

  let category = 'backtest-engines'
  let subcategory = '国际通用回测与执行引擎'

  if (/mcp|model context protocol|agent skill|claude-code|claude skill/.test(blob)) {
    category = 'skills-mcp'
    subcategory = /mcp|model context protocol/.test(blob)
      ? '金融数据 MCP Server'
      : market === 'ashare' || market === 'multi_ashare'
        ? 'A 股量化与复盘 Skills'
        : '通用金融 Agent Skills 生态'
  } else if (
    /通达信|tdx|行情数据|数据湖|duckdb|clickhouse|akshare|tushare|baostock|efinance/.test(blob) &&
    !/agent|回测引擎|交易框架/.test(blob)
  ) {
    category = 'data-feeds'
    subcategory = /通达信|tdx/.test(blob)
      ? '通达信（TDX）协议与解析'
      : /duckdb|parquet|数据湖|pipeline|采集/.test(blob)
        ? '本地数据湖与采集管线'
        : 'A 股综合行情 SDK'
  } else if (
    /factor|因子|alpha mining|alpha discovery|qlib|时序基础模型|foundation model|kronos|reinforcement learning|强化学习|autoresearch/.test(
      blob,
    )
  ) {
    category = 'factors-ml'
    subcategory = /foundation model|基础模型|timesfm|kronos|chronos/.test(blob)
      ? '金融时序与 K 线基础模型'
      : /factor|因子|alpha|qlib/.test(blob)
        ? '因子库、清洗与自动化挖掘'
        : '强化学习与传统 ML 建模'
  } else if (/multi-agent|多智能体|llm|agent|ai投研|盯盘|复盘agent|tradingagents/.test(blob)) {
    category = 'ai-agents'
    subcategory = /multi-agent|多智能体|辩论|debate/.test(blob)
      ? '多智能体投研辩论框架'
      : market === 'ashare' || market === 'multi_ashare'
        ? 'A 股 AI 盯盘与自动化分析'
        : '全球 AI 投研与自主交易 Agent'
  } else if (/缠论|龙虎榜|打板|连板|选股|可转债|涨停/.test(blob)) {
    category = 'ashare-workflows'
    subcategory = /缠论/.test(blob)
      ? '缠论（缠中说禅）专题'
      : /龙虎榜|连板|打板|涨停/.test(blob)
        ? '短线情绪、复盘与龙虎榜'
        : /可转债|基金/.test(blob)
          ? '可转债、基金与基本面工具'
          : '形态扫描与策略选股'
  } else if (/qmt|miniqmt|xtquant|ptrade|ctp|实盘柜台/.test(blob)) {
    category = 'backtest-engines'
    subcategory = '券商实盘与柜台接口'
  } else if (/terminal|终端|chart|k线图|candlestick|tradingview|dashboard|大屏/.test(blob)) {
    category = 'terminals-viz'
    subcategory = /terminal|终端|tradingview|大屏/.test(blob)
      ? '开源金融终端与行情大屏'
      : 'K 线图表与数据可视化底座'
  } else if (/ta-lib|技术指标|portfolio|组合优化|risk|风控|pyfolio|sharpe/.test(blob)) {
    category = 'indicators-risk'
    subcategory = /portfolio|组合优化|归因/.test(blob)
      ? '绩效归因与组合优化'
      : /risk|风控/.test(blob)
        ? '独立风控与资金管理'
        : '技术指标与公式移植'
  } else if (/news|舆情|sentiment|情绪|知识图谱|宏观/.test(blob)) {
    category = 'news-sentiment'
    subcategory = /情绪|sentiment|图谱/.test(blob)
      ? '市场情绪与证券知识图谱'
      : '宏观与全网财经资讯雷达'
  } else if (/awesome-|教材|教程|book|研报复现/.test(blob)) {
    category = 'learning-awesome'
    subcategory = /awesome/.test(blob)
      ? '权威 Awesome 导航索引'
      : /研报/.test(blob)
        ? '金工研报复现与实战语料'
        : '量化入门教材与开源书'
  } else if (market === 'ashare' || market === 'multi_ashare') {
    category = 'backtest-engines'
    subcategory = '国产 / A 股全流程框架'
  }

  // Validate against canonical categories.json
  const catObj = categories.find((c) => c.slug === category) || categories[1]
  if (!catObj.subcategories.includes(subcategory)) {
    subcategory = catObj.subcategories[0]
  }

  const tags = []
  if (candidate.language && candidate.language !== 'Other') tags.push(candidate.language)
  if (/mcp/.test(blob)) tags.push('MCP')
  if (/自进化|self-evolving|autoresearch|evolutionary/.test(blob)) tags.push('自进化')
  if (/multi-agent|多智能体/.test(blob)) tags.push('多智能体')
  if (/qlib/.test(blob)) tags.push('Qlib')
  if (/factor|因子/.test(blob)) tags.push('因子挖掘')
  if (market === 'ashare') tags.push('A股')
  if (tags.length < 2) tags.push('量化开源')

  const rawSummary =
    candidate.description || `${candidate.repo} 开源量化工具（待人工润色中文简介）。`

  return {
    keep: true,
    category: catObj.slug,
    subcategory,
    market,
    summary: `[待审] ${rawSummary.slice(0, 120)}`,
    tags: [...new Set(tags)].slice(0, 4),
    featured: false,
    reason: '规则预分类（无外部 LLM Key 降级）',
    mode: 'rule',
  }
}

async function aiClassify(candidate, readme, categories) {
  const taxonomyText = categories
    .map((c) => `- ${c.slug} (${c.name}): [${c.subcategories.join(' | ')}]`)
    .join('\n')

  const prompt = `你是 Awesome A-Share（中国 A 股与量化金融开源生态精选目录）的资深技术编辑。请评估以下 GitHub 候选仓库是否值得收录，并输出严格 JSON（不要 markdown 代码块）：

候选仓库: ${candidate.repo}
Stars: ${candidate.stars} | 语言: ${candidate.language} | 最近更新: ${candidate.pushedAt}
Topics: ${candidate.topics.join(', ') || '无'}
Description: ${candidate.description || '无'}
README 节选:
${readme.slice(0, 2200)}

可选分类（category 必须是 slug，subcategory 必须精确匹配括号内选项）：
${taxonomyText}

可选 market（四选一）: ashare | multi_ashare | general | global_crypto

筛选标准：
1. 若仓库与量化金融、行情数据、回测交易、因子研究、金融 AI Agent/MCP 无直接关系，或为低质量作业/空壳/纯营销引流仓，设 keep=false 并说明 reason。
2. 若 keep=true，用精炼专业的中文写一句 35–80 字的 summary（客观陈述核心能力，不浮夸），给出 3–4 个简短中文/英文技术 tags。

严格返回 JSON：
{"keep": true/false, "reason": "简短判定理由", "category": "...", "subcategory": "...", "market": "...", "summary": "...", "tags": ["..."]}`

  const geminiKey = process.env.GEMINI_API_KEY
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
          }),
        },
      )
      if (res.ok) {
        const json = await res.json()
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) return validateAiResult(JSON.parse(text), categories, 'gemini')
      }
    } catch (err) {
      console.warn(`Gemini classify failed for ${candidate.repo}: ${err.message}`)
    }
  }

  const ghToken = process.env.GITHUB_TOKEN
  if (ghToken && process.env.ENABLE_GITHUB_MODELS === 'true') {
    try {
      const res = await fetch('https://models.github.ai/inference/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ghToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.GITHUB_MODELS_NAME || 'openai/gpt-4o-mini',
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: 'You are a strict JSON API for curating quant open-source repos.',
            },
            { role: 'user', content: prompt },
          ],
        }),
      })
      if (res.ok) {
        const json = await res.json()
        const text = json?.choices?.[0]?.message?.content
        if (text) return validateAiResult(JSON.parse(text), categories, 'github-models')
      }
    } catch (err) {
      console.warn(`GitHub Models classify failed for ${candidate.repo}: ${err.message}`)
    }
  }

  return ruleClassify(candidate, readme, categories)
}

function validateAiResult(parsed, categories, mode) {
  if (!parsed || typeof parsed.keep !== 'boolean') {
    throw new Error('Malformed AI classification JSON')
  }
  if (!parsed.keep) {
    return { keep: false, reason: String(parsed.reason || 'AI 初筛未通过'), mode }
  }
  const cat = categories.find((c) => c.slug === parsed.category)
  if (!cat) throw new Error(`Invalid category: ${parsed.category}`)
  const sub = cat.subcategories.includes(parsed.subcategory)
    ? parsed.subcategory
    : cat.subcategories[0]
  const validMarkets = new Set(['ashare', 'multi_ashare', 'general', 'global_crypto'])
  const market = validMarkets.has(parsed.market) ? parsed.market : 'general'
  const tags = Array.isArray(parsed.tags)
    ? parsed.tags
        .map((t) => String(t).trim())
        .filter(Boolean)
        .slice(0, 4)
    : ['量化开源']
  return {
    keep: true,
    category: cat.slug,
    subcategory: sub,
    market,
    summary: String(parsed.summary || '').trim() || '开源量化研究项目。',
    tags: tags.length > 0 ? tags : ['量化开源'],
    featured: false,
    reason: String(parsed.reason || 'AI 预分类通过'),
    mode,
  }
}

async function main() {
  const categories = JSON.parse(readFileSync(resolve(ROOT, 'data/categories.json'), 'utf8'))
  const overrides = JSON.parse(readFileSync(resolve(ROOT, 'data/overrides.json'), 'utf8'))
  const projects = JSON.parse(readFileSync(resolve(ROOT, 'data/projects.json'), 'utf8'))
  const excluded = JSON.parse(readFileSync(resolve(ROOT, 'data/excluded.json'), 'utf8'))
  const rejectedPath = resolve(ROOT, 'data/rejected-candidates.json')
  const rejected = existsSync(rejectedPath) ? JSON.parse(readFileSync(rejectedPath, 'utf8')) : []

  const knownSet = new Set([
    ...Object.keys(overrides).map((r) => r.toLowerCase()),
    ...projects.map((p) => p.repo.toLowerCase()),
    ...excluded.map((e) => e.repo.toLowerCase()),
    ...rejected.map((r) => (typeof r === 'string' ? r : r.repo).toLowerCase()),
  ])

  const pushed180 = isoDaysAgo(180)
  const pushed270 = isoDaysAgo(270)

  const queries = [
    // Track A: A-share native
    {
      track: 'Track-A:A股',
      q: `A股 量化 OR 因子 OR 选股 pushed:>=${pushed180} stars:>=30`,
      perPage: 15,
    },
    {
      track: 'Track-A:协议柜台',
      q: `通达信 OR tdx OR QMT OR miniqmt OR xtquant OR PTrade pushed:>=${pushed180} stars:>=20`,
      perPage: 15,
    },
    {
      track: 'Track-A:特色',
      q: `缠论 OR 龙虎榜 OR 可转债 pushed:>=${pushed180} stars:>=25`,
      perPage: 10,
    },
    {
      track: 'Track-A:AgentMCP',
      q: `A股 MCP OR Skill OR Agent pushed:>=${pushed180} stars:>=25`,
      perPage: 15,
    },
    {
      track: 'Track-A:TopicA',
      q: `topic:a-share pushed:>=${pushed180} stars:>=25`,
      perPage: 15,
    },
    {
      track: 'Track-A:TopicCN',
      q: `topic:china-stock-market pushed:>=${pushed180} stars:>=25`,
      perPage: 15,
    },
    // Track B: Academic & self-evolving AI quant (decomposed OR phrases)
    {
      track: 'Track-B:FactorMining',
      q: `("factor mining" OR "alpha mining" OR "alpha discovery") pushed:>=${pushed270} stars:>=15`,
      perPage: 15,
    },
    {
      track: 'Track-B:QuantRSI',
      q: `("self-evolving" OR "autoresearch") ("trading" OR "quant" OR "alpha") pushed:>=${pushed270} stars:>=15`,
      perPage: 15,
    },
    {
      track: 'Track-B:QlibCSI',
      q: `(qlib OR "CSI 300" OR "CSI 500") ("alpha" OR "factor" OR "agent") pushed:>=${pushed270} stars:>=20`,
      perPage: 15,
    },
    {
      track: 'Track-B:FinMCP',
      q: `("quantitative finance" OR "stock market") ("MCP" OR "Model Context Protocol") pushed:>=${pushed180} stars:>=30`,
      perPage: 10,
    },
    // Track D: General quant updated recently
    {
      track: 'Track-D:General',
      q: `topic:quantitative-finance pushed:>=${pushed180} stars:>=200`,
      sort: 'updated',
      perPage: 15,
    },
    {
      track: 'Track-D:Backtest',
      q: `topic:backtesting pushed:>=${pushed180} stars:>=200`,
      sort: 'updated',
      perPage: 15,
    },
  ]

  console.log(`Running 4-track discovery (known skip set: ${knownSet.size} repos)...`)
  const inboxListId = (process.env.INBOX_LIST_ID || '').trim()
  const inboxCandidates = await discoverFromInboxList(inboxListId)
  const ghCandidates = await searchGitHubRepos(queries)
  const arxivCandidates = await discoverFromArxiv()

  for (const sourceMap of [inboxCandidates, arxivCandidates]) {
    for (const [k, v] of sourceMap.entries()) {
      if (ghCandidates.has(k)) {
        const cur = ghCandidates.get(k)
        for (const t of v.tracks) {
          if (!cur.tracks.includes(t)) cur.tracks.unshift(t)
        }
      } else {
        ghCandidates.set(k, v)
      }
    }
  }

  const unseen = [...ghCandidates.values()]
    .filter((c) => !knownSet.has(c.repo.toLowerCase()))
    .sort((a, b) => scoreCandidate(b) - scoreCandidate(a))

  console.log(
    `Found ${unseen.length} unseen candidate(s) across 4 tracks. Evaluating top ${Math.min(unseen.length, LIMIT * 2)}...`,
  )

  const kept = []
  const skipped = []

  for (const cand of unseen.slice(0, LIMIT * 2)) {
    if (kept.length >= LIMIT) break
    const readme = await fetchReadmeHead(cand.repo)
    if (readme.trim().length < 180) {
      skipped.push({ cand, reason: '缺少有效 README 或文档过短 (<180 字符)', mode: 'filter' })
      continue
    }
    const cls = await aiClassify(cand, readme, categories)
    if (cls.keep) {
      kept.push({ cand, cls })
    } else {
      skipped.push({ cand, reason: cls.reason, mode: cls.mode })
    }
    await sleep(300)
  }

  if (APPLY && kept.length > 0) {
    for (const { cand, cls } of kept) {
      overrides[cand.repo] = {
        category: cls.category,
        subcategory: cls.subcategory,
        market: cls.market,
        summary: cls.summary,
        tags: cls.tags,
        featured: false,
      }
    }
    writeFileSync(
      resolve(ROOT, 'data/overrides.json'),
      `${JSON.stringify(overrides, null, 2)}\n`,
      'utf8',
    )
    console.log(`Applied ${kept.length} candidate(s) into data/overrides.json.`)
  }

  const catNameMap = new Map(categories.map((c) => [c.slug, c.name]))
  const today = new Date().toISOString().slice(0, 10)
  const reportLines = [
    `## 🔭 每周量化开源新品自动发现与预归类报告 (${today})`,
    '',
    `- **四轨道扫描去重后新增候选**: ${unseen.length} 个`,
    `- **预分类通过（已写入本次 PR）**: **${kept.length}** 个`,
    `- **初筛过滤（疑似非量化/文档不足）**: ${skipped.length} 个`,
    '',
    '> **审阅说明**：请快速浏览下表——删除不希望收录的 `data/overrides.json` 条目即可；若希望某些仓库今后不再重复推荐，可顺手加入 `data/rejected-candidates.json`。确认无误后点击 **Ready for review → Merge** 即可自动部署上线。',
    '',
  ]

  if (kept.length > 0) {
    reportLines.push('### ✅ 本周推荐收录候选')
    reportLines.push('')
    reportLines.push('| 仓库 | Stars | 语言 | 推荐分类 | 市场 | 来源轨道 | 预生成简介 |')
    reportLines.push('|---|---:|---|---|---|---|---|')
    for (const { cand, cls } of kept) {
      const catLabel = `${catNameMap.get(cls.category) || cls.category} / ${cls.subcategory}`
      const safeSummary = cls.summary.replace(/\|/g, '\\|')
      reportLines.push(
        `| [${cand.repo}](${cand.url}) | ${cand.stars} | ${cand.language} | ${catLabel} | \`${cls.market}\` | ${cand.tracks.join(', ')} (${cls.mode}) | ${safeSummary} |`,
      )
    }
    reportLines.push('')
  } else {
    reportLines.push('本周四轨道扫描未发现达到收录门槛的新项目。')
    reportLines.push('')
  }

  if (skipped.length > 0) {
    reportLines.push('<details>')
    reportLines.push(`<summary>已初筛跳过的 ${skipped.length} 个候选仓（展开核对防误杀）</summary>`)
    reportLines.push('')
    for (const s of skipped) {
      reportLines.push(
        `- [${s.cand.repo}](${s.cand.url}) (${s.cand.stars}★, ${s.cand.tracks.join(', ')}) — ${s.reason}`,
      )
    }
    reportLines.push('')
    reportLines.push('</details>')
    reportLines.push('')
  }

  const reportMd = `${reportLines.join('\n')}\n`
  if (REPORT_PATH) {
    writeFileSync(REPORT_PATH, reportMd, 'utf8')
    console.log(`Wrote discovery report to ${REPORT_PATH}`)
  } else {
    console.log(`\n${reportMd}`)
  }

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, reportMd, 'utf8')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

type SortMode = 'featured' | 'health' | 'stars' | 'updated' | 'name'
type ViewMode = 'grid' | 'list'

interface ExplorerState {
  q: string
  cat: string
  market: string
  lang: string
  tag: string
  featuredOnly: boolean
  healthyOnly: boolean
  auditedOnly: boolean
  hideArchived: boolean
  sort: SortMode
  view: ViewMode
}

interface CardRecord {
  el: HTMLElement
  repo: string
  name: string
  category: string
  market: string
  language: string
  archived: boolean
  featured: boolean
  audited: boolean
  stars: number
  healthScore: number
  healthGrade: string
  pushed: string
  tags: string[]
  search: string
}

function showToast(message: string): void {
  const toast = document.getElementById('copy-toast')
  if (!toast) return
  toast.textContent = message
  toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-2')
  toast.classList.add('opacity-100', 'translate-y-0')
  window.clearTimeout(Number(toast.dataset.timerId || 0))
  const id = window.setTimeout(() => {
    toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-2')
    toast.classList.remove('opacity-100', 'translate-y-0')
  }, 1800)
  toast.dataset.timerId = String(id)
}

export function initCopyButtons(): void {
  document.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target.closest('[data-copy-repo]') : null
    if (!(target instanceof HTMLElement)) return
    const repo = target.dataset.copyRepo
    if (!repo) return
    e.preventDefault()
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(repo)
        .then(() => showToast(`已复制 ${repo}`))
        .catch(() => showToast(repo))
    } else {
      showToast(repo)
    }
  })
}

export function initExplorer(): void {
  const container = document.getElementById('projects-container')
  if (!container) return

  const cardElements = Array.from(container.querySelectorAll<HTMLElement>('[data-project-card]'))
  const records: CardRecord[] = cardElements.map((el) => ({
    el,
    repo: el.dataset.repo ?? '',
    name: el.dataset.name ?? '',
    category: el.dataset.category ?? '',
    market: el.dataset.market ?? '',
    language: el.dataset.language ?? '',
    archived: el.dataset.archived === 'true',
    featured: el.dataset.featured === 'true',
    audited: el.dataset.audited === 'true',
    stars: Number(el.dataset.stars ?? 0),
    healthScore: Number(el.dataset.healthScore ?? 0),
    healthGrade: el.dataset.healthGrade ?? 'C',
    pushed: el.dataset.pushed ?? '',
    tags: (el.dataset.tags ?? '').split('|').filter(Boolean),
    search: el.dataset.search ?? '',
  }))

  const searchInput = document.getElementById('explorer-search') as HTMLInputElement | null
  const clearSearchBtn = document.getElementById('clear-search-btn')
  const langSelect = document.getElementById('filter-lang') as HTMLSelectElement | null
  const sortSelect = document.getElementById('filter-sort') as HTMLSelectElement | null
  const resultCountEl = document.getElementById('result-count')
  const emptyStateEl = document.getElementById('empty-state')
  const resetFiltersBtn = document.getElementById('reset-filters-btn')
  const emptyResetBtn = document.getElementById('empty-reset-btn')
  const activeTagBanner = document.getElementById('active-tag-banner')
  const activeTagText = document.getElementById('active-tag-text')
  const clearTagBtn = document.getElementById('clear-tag-btn')
  const activeCatBanner = document.getElementById('active-cat-banner')
  const activeCatName = document.getElementById('active-cat-name')
  const activeCatDesc = document.getElementById('active-cat-desc')
  const activeCatLink = document.getElementById('active-cat-link') as HTMLAnchorElement | null

  interface CatMeta {
    slug: string
    name: string
    description: string
    url: string
  }
  const catMetaMap = new Map<string, CatMeta>()
  const catMetaEl = document.getElementById('categories-meta')
  if (catMetaEl?.textContent) {
    try {
      const parsed = JSON.parse(catMetaEl.textContent) as CatMeta[]
      for (const item of parsed) {
        catMetaMap.set(item.slug, item)
      }
    } catch {
      // ignore malformed metadata
    }
  }

  const params = new URLSearchParams(window.location.search)
  const initialSort = params.get('sort')
  const initialView = params.get('view')

  const state: ExplorerState = {
    q: params.get('q') ?? '',
    cat: params.get('cat') ?? 'all',
    market: params.get('market') ?? 'all',
    lang: params.get('lang') ?? 'all',
    tag: params.get('tag') ?? '',
    featuredOnly: params.get('featured') === '1',
    healthyOnly: params.get('healthy') === '1',
    auditedOnly: params.get('audited') === '1',
    hideArchived: params.get('hideArchived') === '1',
    sort:
      initialSort === 'stars' ||
      initialSort === 'health' ||
      initialSort === 'updated' ||
      initialSort === 'name' ||
      initialSort === 'featured'
        ? initialSort
        : 'featured',
    view: initialView === 'list' ? 'list' : 'grid',
  }

  function matchesWithoutCategory(rec: CardRecord, tokens: string[]): boolean {
    if (state.market === 'ashare_direct') {
      if (rec.market !== 'ashare' && rec.market !== 'multi_ashare') return false
    } else if (state.market !== 'all' && rec.market !== state.market) {
      return false
    }
    if (state.lang !== 'all' && rec.language !== state.lang) return false
    if (state.featuredOnly && !rec.featured) return false
    if (state.healthyOnly && rec.healthGrade !== 'A' && rec.healthGrade !== 'B') return false
    if (state.auditedOnly && !rec.audited) return false
    if (state.hideArchived && rec.archived) return false
    if (state.tag && !rec.tags.includes(state.tag)) return false
    for (const token of tokens) {
      if (!rec.search.includes(token)) return false
    }
    return true
  }

  function syncUrl(): void {
    const next = new URLSearchParams()
    if (state.q.trim()) next.set('q', state.q.trim())
    if (state.cat !== 'all') next.set('cat', state.cat)
    if (state.market !== 'all') next.set('market', state.market)
    if (state.lang !== 'all') next.set('lang', state.lang)
    if (state.tag) next.set('tag', state.tag)
    if (state.featuredOnly) next.set('featured', '1')
    if (state.healthyOnly) next.set('healthy', '1')
    if (state.auditedOnly) next.set('audited', '1')
    if (state.hideArchived) next.set('hideArchived', '1')
    if (state.sort !== 'featured') next.set('sort', state.sort)
    if (state.view !== 'grid') next.set('view', state.view)
    const qs = next.toString()
    const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname
    window.history.replaceState(null, '', url)
  }

  function applySort(visible: CardRecord[]): void {
    const sorted = [...visible].sort((a, b) => {
      if (state.sort === 'health') return b.healthScore - a.healthScore || b.stars - a.stars
      if (state.sort === 'stars') return b.stars - a.stars
      if (state.sort === 'updated') return b.pushed.localeCompare(a.pushed) || b.stars - a.stars
      if (state.sort === 'name') return a.name.localeCompare(b.name)
      // default 'featured'
      if (a.featured !== b.featured) return a.featured ? -1 : 1
      return b.stars - a.stars
    })
    const frag = document.createDocumentFragment()
    for (const rec of sorted) {
      frag.appendChild(rec.el)
    }
    container?.appendChild(frag)
  }

  function render(): void {
    const tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean)

    // Compute category counts under current non-category filters
    const catCounts = new Map<string, number>()
    let totalMatchingAllCats = 0
    const visible: CardRecord[] = []

    for (const rec of records) {
      const okBase = matchesWithoutCategory(rec, tokens)
      if (okBase) {
        totalMatchingAllCats += 1
        catCounts.set(rec.category, (catCounts.get(rec.category) ?? 0) + 1)
      }
      const okCat = state.cat === 'all' || rec.category === state.cat
      const show = okBase && okCat
      rec.el.classList.toggle('hidden', !show)
      if (show) {
        visible.push(rec)
      }
    }

    applySort(visible)

    // Update category buttons & counts
    document.querySelectorAll<HTMLElement>('[data-cat-btn]').forEach((btn) => {
      const slug = btn.dataset.catBtn ?? 'all'
      const isActive = slug === state.cat
      btn.setAttribute('aria-pressed', String(isActive))
      btn.classList.toggle('is-active', isActive)
      const badge = btn.querySelector<HTMLElement>('[data-cat-count]')
      if (badge) {
        badge.textContent = String(
          slug === 'all' ? totalMatchingAllCats : (catCounts.get(slug) ?? 0),
        )
      }
    })

    // Update market pills
    document.querySelectorAll<HTMLElement>('[data-market-btn]').forEach((btn) => {
      const val = btn.dataset.marketBtn ?? 'all'
      const isActive = val === state.market
      btn.setAttribute('aria-pressed', String(isActive))
      btn.classList.toggle('is-active', isActive)
    })

    // Update toggle switches
    document.querySelectorAll<HTMLElement>('[data-toggle-filter]').forEach((btn) => {
      const key = btn.dataset.toggleFilter
      const active =
        (key === 'featured' && state.featuredOnly) ||
        (key === 'healthy' && state.healthyOnly) ||
        (key === 'audited' && state.auditedOnly) ||
        (key === 'hideArchived' && state.hideArchived)
      btn.setAttribute('aria-pressed', String(active))
      btn.classList.toggle('is-active', active)
    })

    // Update quick tag pills
    document.querySelectorAll<HTMLElement>('[data-quick-tag]').forEach((btn) => {
      const active = btn.dataset.quickTag === state.tag
      btn.setAttribute('aria-pressed', String(active))
      btn.classList.toggle('is-active', active)
    })

    // Update view toggle
    document.querySelectorAll<HTMLElement>('[data-view-btn]').forEach((btn) => {
      const active = btn.dataset.viewBtn === state.view
      btn.setAttribute('aria-pressed', String(active))
      btn.classList.toggle('is-active', active)
    })

    container?.classList.toggle('view-list', state.view === 'list')
    container?.classList.toggle('grid', state.view === 'grid')
    container?.classList.toggle('grid-cols-1', state.view === 'grid')
    container?.classList.toggle('xl:grid-cols-2', state.view === 'grid')
    container?.classList.toggle('gap-3.5', state.view === 'grid')
    container?.classList.toggle('flex', state.view === 'list')
    container?.classList.toggle('flex-col', state.view === 'list')
    container?.classList.toggle('gap-2.5', state.view === 'list')

    // Controls sync
    if (searchInput && searchInput.value !== state.q) {
      searchInput.value = state.q
    }
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle('hidden', !state.q.trim())
    }
    if (langSelect && langSelect.value !== state.lang) {
      langSelect.value = state.lang
    }
    if (sortSelect && sortSelect.value !== state.sort) {
      sortSelect.value = state.sort
    }

    if (activeCatBanner && activeCatName && activeCatDesc && activeCatLink) {
      const meta = state.cat !== 'all' ? catMetaMap.get(state.cat) : undefined
      activeCatBanner.classList.toggle('hidden', !meta)
      if (meta) {
        activeCatName.textContent = meta.name
        activeCatDesc.textContent = meta.description
        activeCatLink.href = meta.url
      }
    }

    if (activeTagBanner && activeTagText) {
      activeTagBanner.classList.toggle('hidden', !state.tag)
      activeTagText.textContent = `#${state.tag}`
    }

    const hasActiveFilters =
      Boolean(state.q.trim()) ||
      state.cat !== 'all' ||
      state.market !== 'all' ||
      state.lang !== 'all' ||
      Boolean(state.tag) ||
      state.featuredOnly ||
      state.healthyOnly ||
      state.auditedOnly ||
      state.hideArchived

    resetFiltersBtn?.classList.toggle('hidden', !hasActiveFilters)

    if (resultCountEl) {
      resultCountEl.textContent = String(visible.length)
    }
    emptyStateEl?.classList.toggle('hidden', visible.length > 0)

    syncUrl()
  }

  function resetAll(): void {
    state.q = ''
    state.cat = 'all'
    state.market = 'all'
    state.lang = 'all'
    state.tag = ''
    state.featuredOnly = false
    state.healthyOnly = false
    state.auditedOnly = false
    state.hideArchived = false
    render()
  }

  // Bind events
  let debounceTimer = 0
  searchInput?.addEventListener('input', () => {
    window.clearTimeout(debounceTimer)
    debounceTimer = window.setTimeout(() => {
      state.q = searchInput.value
      render()
    }, 80)
  })

  clearSearchBtn?.addEventListener('click', () => {
    state.q = ''
    if (searchInput) {
      searchInput.value = ''
      searchInput.focus()
    }
    render()
  })

  langSelect?.addEventListener('change', () => {
    state.lang = langSelect.value
    render()
  })

  sortSelect?.addEventListener('change', () => {
    const v = sortSelect.value
    if (v === 'featured' || v === 'health' || v === 'stars' || v === 'updated' || v === 'name') {
      state.sort = v
      render()
    }
  })

  resetFiltersBtn?.addEventListener('click', resetAll)
  emptyResetBtn?.addEventListener('click', resetAll)
  clearTagBtn?.addEventListener('click', () => {
    state.tag = ''
    render()
  })

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return

    const catBtn = e.target.closest<HTMLElement>('[data-cat-btn]')
    if (catBtn && !e.target.closest('a')) {
      state.cat = catBtn.dataset.catBtn ?? 'all'
      render()
      return
    }

    const marketBtn = e.target.closest<HTMLElement>('[data-market-btn]')
    if (marketBtn) {
      state.market = marketBtn.dataset.marketBtn ?? 'all'
      render()
      return
    }

    const toggleBtn = e.target.closest<HTMLElement>('[data-toggle-filter]')
    if (toggleBtn) {
      const key = toggleBtn.dataset.toggleFilter
      if (key === 'featured') state.featuredOnly = !state.featuredOnly
      if (key === 'healthy') state.healthyOnly = !state.healthyOnly
      if (key === 'audited') state.auditedOnly = !state.auditedOnly
      if (key === 'hideArchived') state.hideArchived = !state.hideArchived
      render()
      return
    }

    const quickTagBtn = e.target.closest<HTMLElement>('[data-quick-tag]')
    if (quickTagBtn) {
      const tag = quickTagBtn.dataset.quickTag ?? ''
      state.tag = state.tag === tag ? '' : tag
      render()
      return
    }

    const cardTagBtn = e.target.closest<HTMLElement>('[data-tag-trigger]')
    if (cardTagBtn) {
      const tag = cardTagBtn.dataset.tagTrigger ?? ''
      state.tag = state.tag === tag ? '' : tag
      render()
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const viewBtn = e.target.closest<HTMLElement>('[data-view-btn]')
    if (viewBtn) {
      const v = viewBtn.dataset.viewBtn
      if (v === 'grid' || v === 'list') {
        state.view = v
        render()
      }
    }
  })

  // Keyboard shortcuts: '/' focuses search, 'Escape' clears search when focused
  document.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      document.activeElement !== searchInput &&
      !(document.activeElement instanceof HTMLInputElement) &&
      !(document.activeElement instanceof HTMLTextAreaElement)
    ) {
      e.preventDefault()
      searchInput?.focus()
      searchInput?.select()
    } else if (e.key === 'Escape' && document.activeElement === searchInput) {
      if (state.q) {
        state.q = ''
        render()
      } else {
        searchInput?.blur()
      }
    }
  })

  render()
}

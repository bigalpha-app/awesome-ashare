interface PaperRecord {
  el: HTMLElement
  track: string
  market: string
  date: string
  featured: boolean
  hasCode: boolean
  codeStars: number
  tags: string[]
  search: string
}

interface PaperFilterState {
  q: string
  track: string
  onlyCode: boolean
  onlyAshare: boolean
  onlyFeatured: boolean
  tag: string
  sort: 'featured' | 'newest' | 'stars'
}

export function initPapersExplorer() {
  const grid = document.getElementById('papers-grid')
  const emptyState = document.getElementById('papers-empty')
  const searchInput = document.getElementById('paper-search') as HTMLInputElement | null
  const clearSearchBtn = document.getElementById('clear-paper-search')
  const sortSelect = document.getElementById('paper-sort') as HTMLSelectElement | null
  const visibleCountEl = document.getElementById('papers-visible-count')
  const resetBtn = document.getElementById('papers-reset-btn')
  const activeTagBadge = document.getElementById('paper-active-tag')
  const activeTagText = document.getElementById('paper-active-tag-text')
  const clearTagBtn = document.getElementById('paper-clear-tag')

  if (!grid) return

  const cardEls = Array.from(grid.querySelectorAll<HTMLElement>('[data-paper-card]'))
  const records: PaperRecord[] = cardEls.map((el) => ({
    el,
    track: el.dataset.track || '',
    market: el.dataset.market || '',
    date: el.dataset.date || '',
    featured: el.dataset.featured === 'true',
    hasCode: el.dataset.hasCode === 'true',
    codeStars: Number(el.dataset.codeStars || -1),
    tags: (el.dataset.tags || '').split('|').filter(Boolean),
    search: el.dataset.search || '',
  }))

  const params = new URLSearchParams(window.location.search)
  const state: PaperFilterState = {
    q: params.get('q') || '',
    track: params.get('track') || 'all',
    onlyCode: params.get('code') === '1',
    onlyAshare: params.get('ashare') === '1',
    onlyFeatured: params.get('featured') === '1',
    tag: params.get('tag') || '',
    sort: (params.get('sort') as PaperFilterState['sort']) || 'featured',
  }

  if (searchInput && state.q) searchInput.value = state.q
  if (sortSelect) sortSelect.value = state.sort

  function syncUrl() {
    const next = new URLSearchParams()
    if (state.q.trim()) next.set('q', state.q.trim())
    if (state.track !== 'all') next.set('track', state.track)
    if (state.onlyCode) next.set('code', '1')
    if (state.onlyAshare) next.set('ashare', '1')
    if (state.onlyFeatured) next.set('featured', '1')
    if (state.tag) next.set('tag', state.tag)
    if (state.sort !== 'featured') next.set('sort', state.sort)
    const qs = next.toString()
    const target = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
    window.history.replaceState(null, '', target)
  }

  function apply() {
    const tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean)

    const matched: PaperRecord[] = []
    for (const rec of records) {
      let ok = true
      if (state.track !== 'all' && rec.track !== state.track) ok = false
      if (ok && state.onlyCode && !rec.hasCode) ok = false
      if (ok && state.onlyAshare && rec.market !== 'ashare' && rec.market !== 'multi_ashare') {
        ok = false
      }
      if (ok && state.onlyFeatured && !rec.featured) ok = false
      if (ok && state.tag && !rec.tags.includes(state.tag)) ok = false
      if (ok && tokens.length > 0) {
        for (const tk of tokens) {
          if (!rec.search.includes(tk)) {
            ok = false
            break
          }
        }
      }

      if (ok) {
        rec.el.classList.remove('hidden')
        matched.push(rec)
      } else {
        rec.el.classList.add('hidden')
      }
    }

    matched.sort((a, b) => {
      if (state.sort === 'newest') {
        return b.date.localeCompare(a.date) || Number(b.featured) - Number(a.featured)
      }
      if (state.sort === 'stars') {
        return b.codeStars - a.codeStars || b.date.localeCompare(a.date)
      }
      return Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date)
    })

    const frag = document.createDocumentFragment()
    for (const rec of matched) {
      frag.appendChild(rec.el)
    }
    grid?.appendChild(frag)

    if (visibleCountEl) visibleCountEl.textContent = String(matched.length)
    emptyState?.classList.toggle('hidden', matched.length > 0)
    clearSearchBtn?.classList.toggle('hidden', !state.q.trim())

    // Sync active pill states
    document.querySelectorAll<HTMLElement>('[data-paper-track-btn]').forEach((btn) => {
      const active = btn.dataset.paperTrackBtn === state.track
      btn.setAttribute('aria-pressed', String(active))
      btn.classList.toggle('is-active', active)
    })

    const toggleMap: Array<[string, boolean]> = [
      ['code', state.onlyCode],
      ['ashare', state.onlyAshare],
      ['featured', state.onlyFeatured],
    ]
    for (const [key, val] of toggleMap) {
      const btn = document.querySelector<HTMLElement>(`[data-paper-toggle="${key}"]`)
      if (btn) {
        btn.setAttribute('aria-pressed', String(val))
        btn.classList.toggle('is-active', val)
      }
    }

    if (activeTagBadge && activeTagText) {
      if (state.tag) {
        activeTagBadge.classList.remove('hidden')
        activeTagText.textContent = `#${state.tag}`
      } else {
        activeTagBadge.classList.add('hidden')
      }
    }

    syncUrl()
  }

  let debounceTimer: number | undefined
  searchInput?.addEventListener('input', () => {
    window.clearTimeout(debounceTimer)
    debounceTimer = window.setTimeout(() => {
      state.q = searchInput.value
      apply()
    }, 90)
  })

  clearSearchBtn?.addEventListener('click', () => {
    state.q = ''
    if (searchInput) {
      searchInput.value = ''
      searchInput.focus()
    }
    apply()
  })

  sortSelect?.addEventListener('change', () => {
    state.sort = (sortSelect.value as PaperFilterState['sort']) || 'featured'
    apply()
  })

  document.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null
    if (!target) return

    const trackBtn = target.closest<HTMLElement>('[data-paper-track-btn]')
    if (trackBtn) {
      state.track = trackBtn.dataset.paperTrackBtn || 'all'
      apply()
      return
    }

    const toggleBtn = target.closest<HTMLElement>('[data-paper-toggle]')
    if (toggleBtn) {
      const key = toggleBtn.dataset.paperToggle
      if (key === 'code') state.onlyCode = !state.onlyCode
      if (key === 'ashare') state.onlyAshare = !state.onlyAshare
      if (key === 'featured') state.onlyFeatured = !state.onlyFeatured
      apply()
      return
    }

    const tagBtn = target.closest<HTMLElement>('[data-paper-tag]')
    if (tagBtn) {
      const nextTag = tagBtn.dataset.paperTag || ''
      state.tag = state.tag === nextTag ? '' : nextTag
      apply()
    }
  })

  clearTagBtn?.addEventListener('click', () => {
    state.tag = ''
    apply()
  })

  resetBtn?.addEventListener('click', () => {
    state.q = ''
    state.track = 'all'
    state.onlyCode = false
    state.onlyAshare = false
    state.onlyFeatured = false
    state.tag = ''
    state.sort = 'featured'
    if (searchInput) searchInput.value = ''
    if (sortSelect) sortSelect.value = 'featured'
    apply()
  })

  // Keyboard shortcut '/' to focus search
  document.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      document.activeElement !== searchInput &&
      !(document.activeElement instanceof HTMLInputElement) &&
      !(document.activeElement instanceof HTMLTextAreaElement)
    ) {
      e.preventDefault()
      searchInput?.focus()
    }
  })

  apply()
}

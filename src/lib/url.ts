/**
 * Base-path aware URL builder.
 * Guarantees links work identically under:
 *  - GitHub Pages: /awesome-ashare/
 *  - BigAlpha sub-path: /awesome/
 *  - Root domain: /
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (normalized === '/') {
    return base ? `${base}/` : '/'
  }
  return `${base}${normalized}`
}

/**
 * The OEM / Supplier view (founder, supplier round). One attribute decides it:
 * `data-view="supplier"` on <html>, absent for the OEM view (the default).
 *
 * - The head script (app/layout.tsx, VIEW_SCRIPT below) sets it before first
 *   paint, so the right view paints first with no flash: the URL param wins,
 *   then a hash that names a Supplier section, then the last choice remembered
 *   in localStorage.
 * - CSS shows the matching variant: anything marked `data-only="oem"` or
 *   `data-only="supplier"` is hidden in the other view (app/globals.css).
 * - components/view/ViewProvider.tsx flips it on a choice, keeps the URL
 *   (`?for=supplier`, none for OEM) and localStorage in step, and fades the page.
 *
 * Every Supplier-only section id starts with SUPPLIER_ID_PREFIX, so a link such
 * as `/#supplier-flow` from another page opens the right view before paint.
 */

export type View = 'oem' | 'supplier'

export const VIEW_ATTR = 'data-view'
export const VIEW_PARAM = 'for'
export const VIEW_STORAGE_KEY = 'ua-view'
export const SUPPLIER_ID_PREFIX = 'supplier-'

/** The view a URL asks for, or null when it does not say */
export function viewFromSearch(search: string): View | null {
  const v = new URLSearchParams(search).get(VIEW_PARAM)
  return v === 'supplier' ? 'supplier' : v === 'oem' ? 'oem' : null
}

/** The view on screen, read from the attribute (client only) */
export function currentView(): View {
  return document.documentElement.getAttribute(VIEW_ATTR) === 'supplier' ? 'supplier' : 'oem'
}

/** The URL for a view: `?for=supplier` for the Supplier view, no param for OEM */
export function urlForView(view: View, href: string, hash?: string): string {
  const url = new URL(href)
  if (view === 'supplier') url.searchParams.set(VIEW_PARAM, 'supplier')
  else url.searchParams.delete(VIEW_PARAM)
  if (hash !== undefined) url.hash = hash
  return url.href
}

/**
 * Head script fragment: decides the view before first paint. `d` is
 * document.documentElement in the surrounding script. When the Supplier view
 * wins, its hero poster is preloaded at high priority (its <img> is lazy so
 * that the OEM view never fetches it).
 */
export function viewScript(supplierPoster: { srcSet: string; type: string } | null): string {
  const preload = supplierPoster
    ? `var l=document.createElement('link');l.rel='preload';l.as='image';l.type=${JSON.stringify(supplierPoster.type)};l.setAttribute('imagesrcset',${JSON.stringify(supplierPoster.srcSet)});l.setAttribute('imagesizes','100vw');l.setAttribute('fetchpriority','high');document.head.appendChild(l);`
    : ''
  return (
    `try{var q=new URLSearchParams(location.search).get(${JSON.stringify(VIEW_PARAM)}),v=q==='supplier'||q==='oem'?q:` +
    `location.hash.indexOf(${JSON.stringify('#' + SUPPLIER_ID_PREFIX)})===0?'supplier':localStorage.getItem(${JSON.stringify(VIEW_STORAGE_KEY)});` +
    `if(v==='supplier'){d.setAttribute(${JSON.stringify(VIEW_ATTR)},'supplier');${preload}}}catch(e){}`
  )
}

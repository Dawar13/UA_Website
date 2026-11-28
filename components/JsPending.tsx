/**
 * For content hidden only while JavaScript prepares it (a statement being
 * split into lines, a diagram being laid out). Without JavaScript the class
 * does nothing. With JavaScript it hides the element, and a CSS-only safety
 * net shows it again after FAILSAFE_MS if scripts never take over, so nothing
 * can stay invisible. Components remove the class as soon as they are ready.
 */
export const JS_PENDING = 'js-pending'
export const FAILSAFE_MS = 3000

const CSS = `@keyframes js-pending-failsafe{to{opacity:1}}html[data-js] .${JS_PENDING}{opacity:0;animation:js-pending-failsafe 0s ${FAILSAFE_MS}ms forwards}`

/** Render once anywhere that uses JS_PENDING; React hoists and dedupes it into <head>. */
export function JsPendingStyle() {
  return (
    <style href="js-pending-failsafe" precedence="default">
      {CSS}
    </style>
  )
}

/** True if the safety net already fired, in which case the element should simply stay shown. */
export function failsafeFired(el: Element): boolean {
  return el.classList.contains(JS_PENDING) && getComputedStyle(el).opacity === '1'
}

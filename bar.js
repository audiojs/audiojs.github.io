// The audiojs site's chrome, on every page (bar.css; scripts/bar.mjs writes the header). The header's mark drawn live
// (audiojs/audio's logo/mark.js) as the playground's own is, flat, a sine through a cosine window: at rest it copies
// the pointer's sideways moves, and it moves as a playground embedded on the page does, turning while it works, at the
// sound's pace while it plays or records, with the caret while it scrubs (the element's mark events, caught on their
// way down to it); the still one stays where that can't load. No zero axis under it (the playground's own sways draw
// one while it plays or scrubs, under the sound it hears; this mark draws a held sine, not the sound, and the axis read
// as a grey bar across it: the owner, 17 Nov, "the logo has some gray bold 0-line. Can we not do that?"). And the
// links' ticks.
import('/audio/logo/mark.js').then(({ mark, sways }) => {
  const it = mark(document.querySelector('.site-top .site-brand'))
  document.addEventListener('mark', ({ detail: { mode, turn } }) => {
    if (mode) it?.set({ ...(sways[mode] ?? sways.rest), axis: 0 })
    if (turn) it?.turn(turn)
  }, true)
}, () => {})

// Links' stripes, made when one is pointed at or focused: under each line of its label (.ticked: one line, but where
// the label wraps) a row of ticks as wide as the line, one in each PITCH of it or a little more, never none (made again
// where its lines have changed since, a narrower screen's smaller type), each tick knowing how far along the label its
// middle is (--p, 0 to 1, on through the lines): bar.css runs a sine along them, and brings them in and takes them
// back a tick after another. A row gone back (its link let go, its ticks thinned to nothing, the first of them last:
// bar.css) is taken out, so none of its ticks stays on a layer of its own, held, under every link once pointed at
const PITCH = 6
const ticked = e => {
  const at = e.target.closest?.('a, button, label'), label = at && (at.matches('.ticked') ? at : at.querySelector('.ticked'))
  if (!label) return
  const lines = [...label.getClientRects()], counts = lines.map(r => Math.max(1, Math.floor(r.width / PITCH))), rows = [...label.querySelectorAll(':scope > .ticks')]
  // (a wrapped label is no one box for bar.css to hang a row from: each row under its own line, from the first line's corner)
  const places = lines.map(r => lines.length > 1 ? `left:${r.left - lines[0].left}px;top:${r.bottom - lines[0].top}px;width:${r.width}px` : '')
  if (rows.length === lines.length && rows.every((row, k) => row.childElementCount === counts[k] && row.place === places[k])) return
  const all = lines.reduce((sum, r) => sum + r.width, 0) || 1
  let done = 0
  const made = lines.map((r, k) => {
    const row = Object.assign(document.createElement('span'), { className: 'ticks', place: places[k], innerHTML: Array.from({ length: counts[k] }, (_, i) => `<i style="--p:${+((done + (i + .5) / counts[k] * r.width) / all).toFixed(3)}"></i>`).join('') })
    row.ariaHidden = 'true'
    row.style.cssText = places[k]
    done += r.width
    return row
  })
  for (const row of rows) row.remove()
  label.append(...made)
}
for (const type of ['pointerover', 'focusin']) addEventListener(type, ticked)
// (a row's first tick is the last to go: back at nothing, its link let go, the row is out. Let go before that tick had
// begun to come in, a pointer only passing over, its wait is called off and the row goes the same)
const gone = e => {
  if (e.propertyName !== 'scale' || !e.target.matches?.('.ticks > i:first-child')) return
  const tick = getComputedStyle(e.target)
  if (tick.animationPlayState === 'paused' && !parseFloat(tick.scale)) e.target.parentNode.remove()
}
for (const type of ['transitionend', 'transitioncancel']) addEventListener(type, gone)

// A rail's links to the parts of this page: the part being read marked (the last whose top has passed a line near the
// view's top, under a bar kept there: low enough for a long part, high enough that a short one under it isn't taken
// for the one read), and kept in the rail's own sight
const parts = [...document.querySelectorAll('.site-rail a[href*="#"]')].map(a => [a, new URL(a.href)])
  .filter(([, u]) => u.pathname === location.pathname && u.hash).map(([a, u]) => [a, document.getElementById(decodeURIComponent(u.hash.slice(1)))]).filter(([, el]) => el)
if (parts.length) {
  let frame = 0, marked
  const mark = () => {
    frame = 0
    // (at the page's end, its last part, whose top may never reach the line)
    const line = Math.min(innerHeight / 3, 140), shown = parts.filter(([, el]) => el.offsetParent), end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    const [a] = (end ? shown.at(-1) : shown.findLast(([, el]) => el.getBoundingClientRect().top <= line)) ?? shown[0] ?? []
    if (a === marked) return
    for (const [b] of parts) b === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')
    if (!(marked = a)) return
    // (the rail scrolled, never the page: a rail out of sight above stays where it is)
    const rail = a.closest('.site-rail'), r = rail.getBoundingClientRect(), b = a.getBoundingClientRect()
    if (b.top < r.top || b.bottom > r.bottom) rail.scrollTop += b.top - r.top - r.height / 2
    if (b.left < r.left || b.right > r.right) rail.scrollLeft += b.left - r.left - r.width / 2
  }
  addEventListener('scroll', () => frame ||= requestAnimationFrame(mark), { passive: true })
  addEventListener('resize', () => frame ||= requestAnimationFrame(mark))
  mark()
}

// How wide the window's scrollbar is (bar.css --bar), for the frame of the dark at the page's sides and top, at least
// as thick (--edge): the page's head reads it first (scripts/bar.mjs READS, the same line); here again where the window changes, a zoom too
// (off a box that keeps a scrollbar's room as the page does, not off the window, which on a phone is wider than a
// page with a thing run past it)
addEventListener('resize', () => { const root = document.documentElement, box = root.appendChild(document.createElement('div')); box.style.cssText = 'position:absolute;visibility:hidden;width:99px;height:99px;overflow:auto;scrollbar-gutter:stable'; root.style.setProperty('--bar', box.offsetWidth - box.clientWidth + 'px'); box.remove() })

// The page's top edge (bar.css .site-load, the header's first thing): a row of ticks while the page loads or works, the
// tools' progress bar's own (util/util.js ticks(), the one there is), light on the dark and dark on the sheet; then,
// done, a plain darker border along the page's top, as it stays. Loading, its share is the stages a page can tell, done
// out of all: the document read and its scripts run (this one runs once that is so), its fonts, all it asks for (the
// window's load), and on the home the embedded playground's sound in (audio-repl's data-ready); a page done within a
// moment (SHOW) never shows a tick, only the border. Later, the work the page reports: progress(p), a share; busy(),
// work with no figure, the ticks' slow wave, which claims none; done(). On the home the playground says its work (its
// progress event; its mark, working, where it says no figure): its share, busy, then done. Where motion is reduced: no wave and no
// sweep, the border at once; where the bar's script can't load, the border all the same
const strip = document.querySelector('.site-bar .site-load')
// (the module as the page has it, the one its head preloads: the tools' own, so a tool's page holds one of it)
if (strip) import(document.querySelector('link[rel="modulepreload"][href^="/util/util.js"]')?.getAttribute('href') ?? '/util/util.js').then(({ ticks }) => {
  // (SHOW: the moment a page loading waits, from when it was asked for, before its ticks are in sight; bar.css shows the
  // bare ticks then too, painted, while this script and its cells are still to come. WAIT: work's, before it shows)
  const SHOW = 400, WAIT = 200, still = matchMedia('(prefers-reduced-motion: reduce)').matches, list = strip.classList
  const turn = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-short')) || 240
  let settle = 0, reveal = 0
  if (still) list.add('done')
  else if (performance.now() < SHOW) { list.add('wait'); reveal = setTimeout(() => { reveal = 0; list.remove('wait') }, SHOW - performance.now()) }
  const meter = ticks(strip)
  const begin = () => { clearTimeout(settle); if (!reveal && (list.contains('wait') || list.contains('done'))) reveal = setTimeout(() => { reveal = 0; list.remove('wait', 'done') }, WAIT) }
  const progress = p => { begin(); meter.set(p) }
  const busy = () => progress(null)
  // (the share filled, then, once its ticks have filled, the border; never shown, the border at once)
  const done = () => {
    clearTimeout(reveal); reveal = 0
    meter.set(1)
    if (list.contains('wait')) return list.replace('wait', 'done')
    if (!list.contains('done')) settle = setTimeout(() => list.add('done'), still ? 0 : 3 * turn)
  }
  const repl = document.querySelector('audio-repl')
  const stages = [
    document.fonts?.ready,
    document.readyState === 'complete' ? null : new Promise(r => addEventListener('load', r, { once: true })),
    repl && !('ready' in repl.dataset) && new Promise(r => new MutationObserver((_, o) => { if ('ready' in repl.dataset) { o.disconnect(); r() } }).observe(repl, { attributes: true, attributeFilter: ['data-ready'] }))
  ].filter(Boolean)
  // (the load's own share, in sight as SHOW says, or never where motion is reduced: the border stands from the start)
  const all = stages.length + 1
  let told = 1
  meter.set(told / all)
  if (told === all) done()
  for (const stage of stages) stage.then(() => { told++; told < all ? meter.set(told / all) : done() })
  // (the playground's work: its own figures where it says them, a progress event on the element (repl/embed.js: { p } a
  // share, { p: null } busy, { done: true }; sent once work has gone on 200 ms); its sound arriving while the page loads
  // filling the load's last stage by its share. Where a playground says none, its mark: working, busy; then done)
  repl?.addEventListener('progress', ({ detail: d = {} }) => {
    if (told < all) { if (Number.isFinite(d.p)) meter.set((told + d.p) / all); return }
    d.done ? done() : Number.isFinite(d.p) ? progress(d.p) : busy()
  })
  document.addEventListener('mark', ({ detail: { mode } }) => { if (told < all || !mode) return; mode === 'work' ? busy() : done() }, true)
}, () => strip.classList.add('done'))

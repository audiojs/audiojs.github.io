// The audiojs site's chrome, on every page (bar.css; scripts/bar.mjs writes the header). The header's mark drawn live
// (audiojs/audio's logo/mark.js) as the playground's own is, flat, a sine through a cosine window: at rest it copies
// the pointer's sideways moves, and it moves as a playground embedded on the page does, turning while it works, at the
// sound's pace while it plays or records, with the caret while it scrubs (the element's mark events, caught on their
// way down to it); the still one stays where that can't load. No zero axis under it (the playground's own sways draw
// one while it plays or scrubs, under the sound it hears; this mark draws a held sine, not the sound, and the axis read
// as a grey bar across it: the owner, 17 Nov, "the logo has some gray bold 0-line. Can we not do that?"). And the
// links' ticks.
import('/audio/logo/mark.js').then(({ mark, sways }) => {
  // (the header's, and the foot's where a page has one: the same mark drawn the same way, so the two are one form (the
  // owner, 27 Nov: "Footer logo is still different from header logo": the foot's was the still); the tab's icon follows
  // the header's alone)
  const its = [mark(document.querySelector('.site-top .site-brand')), ...[...document.querySelectorAll('.foot .site-brand, .foot .install .mark')].map(a => mark(a, { favicon: false }))].filter(Boolean)
  document.addEventListener('mark', ({ detail: { mode, turn } }) => {
    for (const it of its) { if (mode) it.set({ ...(sways[mode] ?? sways.rest), axis: 0 }); if (turn) it.turn(turn) }
  }, true)
}, () => {})

// Links' stripes, made when one is pointed at or focused: under each line of its label (.ticked: one line, but where
// the label wraps) a row of ticks as wide as the line, one in each step of it (the label's own, --step: bar.css, a
// thin stripe's half a thick one's; PITCH where it says none) or a little more, never none (made again
// where its lines have changed since, a narrower screen's smaller type), each tick knowing how far along the label its
// middle is (--p, 0 to 1, on through the lines): bar.css runs a sine along them, and brings them in and takes them
// back a tick after another. A row gone back (its link let go, its ticks thinned to nothing, the first of them last:
// bar.css) is taken out, so none of its ticks stays on a layer of its own, held, under every link once pointed at
const PITCH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pulse')) || 8
const ticked = e => {
  // (a link's own label, and that of the row it stands in: [data-ticks], the home's menu's rows, a row its stripe under
  // its name wherever in it the pointer is, over a link of its own too)
  const within = q => { const at = e.target.closest?.(q); return at && (at.matches('.ticked') ? at : at.querySelector('.ticked')) }
  for (const label of new Set([within('a, button, label'), within('[data-ticks]')])) if (label) lay(label)
}
const lay = label => {
  const pitch = parseFloat(getComputedStyle(label).getPropertyValue('--step')) || PITCH
  const lines = [...label.getClientRects()], counts = lines.map(r => Math.max(1, Math.floor(r.width / pitch))), rows = [...label.querySelectorAll(':scope > .ticks')]
  // (a wrapped label is no one box for bar.css to hang a row from: each row under its own line, from the first line's corner)
  const places = lines.map(r => lines.length > 1 ? `left:${r.left - lines[0].left}px;top:${r.bottom - lines[0].top}px;width:${r.width}px` : '')
  if (rows.length === lines.length && rows.every((row, k) => row.childElementCount === counts[k] && row.place === places[k])) return
  // (a tick's place along the row, 0 to 1, by the steps it holds, on through its lines)
  const all = counts.reduce((sum, n) => sum + n, 0) * pitch
  let done = 0
  const made = lines.map((r, k) => {
    const row = Object.assign(document.createElement('span'), { className: 'ticks', place: places[k], innerHTML: Array.from({ length: counts[k] }, (_, i) => `<i style="--p:${+((done + (i + .5) * pitch) / all).toFixed(3)}"></i>`).join('') })
    row.ariaHidden = 'true'
    row.style.cssText = places[k]
    done += counts[k] * pitch
    return row
  })
  for (const row of rows) row.remove()
  label.append(...made)
}
for (const type of ['pointerover', 'focusin']) addEventListener(type, ticked)
// (a row's last tick is the last to go, as it was the last to come: back at nothing, its link let go, the row is out.
// Let go before that tick had begun to come in, a pointer only passing over, its wait is called off and the row goes
// the same. Not the page's top edge's: that row is its own to keep)
const gone = e => {
  if (e.propertyName !== 'scale' || !e.target.matches?.('.ticked > .ticks > i:last-child')) return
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
// as thick (--edge), and how wide the window is (--W, which that frame turns on: the window's own, where 100vw may
// be it less a kept scrollbar): the page's head reads both first (scripts/bar.mjs READS, the same line); here again where the window changes, a zoom too
// (off a box that keeps a scrollbar's room as the page does, not off the window, which on a phone is wider than a
// page with a thing run past it)
addEventListener('resize', () => { const root = document.documentElement, box = root.appendChild(document.createElement('div')); box.style.cssText = 'position:absolute;visibility:hidden;width:99px;height:99px;overflow:auto;scrollbar-gutter:stable'; root.style.setProperty('--bar', box.offsetWidth - box.clientWidth + 'px'); box.remove(); root.style.setProperty('--W', innerWidth + 'px') })

// The page's top edge (bar.css .site-load, the header's first thing): while the page loads or works, a stripe along its
// very top, the links' own (.ticks), as far along as the work is done; done, it goes off to its right as a link's does
// and the plain bar stays. Loading is one sweep (the owner, 20 Nov: "it loads strangely in 3 parts - can we make it
// load in 1 part? Also the first part (left) is loaded too quickly always"): no share is known of a page's load, so
// the stripe comes on from nothing at an even pace that slows as it nears its end (it never gets there on its own),
// and is whole when all the page waits for is in: its fonts, all it asks for (the window's load) and on the home the
// embedded playground's sound (audio-app's data-ready). A page done within a moment (SHOW) never shows it. Later, the
// work the page reports: on the home the playground's (its progress event: { p } a share, { p: null } busy, { done:
// true }; its mark, working, where it says no figure). Where motion is reduced, or no script runs: the plain bar
const strip = document.querySelector('.site-bar .site-load')
if (strip && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // (SHOW: how long a page loading waits, from when it was asked for, before its stripe is in sight. WAIT: work's.
  // NEAR: how far a load with no figure comes on its own; PACE: the time in which it comes two thirds of that)
  const SHOW = 400, WAIT = 200, NEAR = .9, PACE = 1800
  const turn = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-short')) || 240
  const row = strip.appendChild(Object.assign(document.createElement('span'), { className: 'ticks', ariaHidden: 'true' }))
  let n = 0, share = 0, shown = false, creep = 0, began = 0, wait = 0, out = 0, rest = 0
  // (a tick each whole step of the row, made again where the window's width changes; only while there is work: at
  // rest the row holds none, so no tick of it stays on a layer of its own)
  const lay = () => {
    const m = began || shown ? Math.max(1, Math.floor(row.clientWidth / PITCH)) : 0
    if (m === n) return
    n = m
    row.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--p:${+((i + .5) / n).toFixed(4)}"></i>`).join('')
    lit = 0
    paint()
  }
  // (what is lit comes on no faster than a link's stripe sweeps, the row's whole width in three of its turns: the owner,
  // 27 Nov, "pwm at the top sometimes is faster than the pwm wave animation, I think the speed must be limited by the
  // max pwm speed"; what goes, goes as bar.css takes it)
  let lit = 0, last = 0, run = 0
  const paint = () => {
    cancelAnimationFrame(run)
    const step = now => {
      const want = shown ? Math.round(share * n) : 0, most = Math.max(1, Math.ceil((now - last) * n / (3 * turn)))
      last = now, lit = want < lit ? want : Math.min(want, lit + most)
      for (let i = 0; i < n; i++) row.children[i].classList.toggle('on', i < lit)
      if (lit !== want) run = requestAnimationFrame(step)
    }
    last = performance.now() - 16, step(performance.now())
  }
  const set = p => { share = Math.min(1, Math.max(share, p)); paint() }
  // (with no figure: from where it stands toward NEAR, never there)
  const drift = () => { const from = share, at = performance.now(); cancelAnimationFrame(creep); const step = () => { set(from + (NEAR - from) * (1 - Math.exp(-(performance.now() - at) / PACE))); creep = requestAnimationFrame(step) }; if (from < NEAR) creep = requestAnimationFrame(step) }
  const begin = busy => { clearTimeout(out); clearTimeout(rest); if (!began) began = performance.now(), share = 0, lay(), wait = setTimeout(() => { shown = true; paint() }, WAIT); if (busy) drift(); else cancelAnimationFrame(creep) }
  // (whole, then off to the right: a tick after the one at its left, bar.css; never shown, nothing to take away)
  const done = () => {
    cancelAnimationFrame(creep); clearTimeout(wait)
    if (!began) return
    began = 0
    if (!shown) return lay()
    const left = n ? (n - lit) / n : 0
    share = 1; paint()
    out = setTimeout(() => { shown = false; share = 0; paint(); rest = setTimeout(lay, 5 * turn) }, (2 + 3 * left) * turn)
  }
  new ResizeObserver(lay).observe(row)
  // the page's own load, in sight from SHOW after it was asked for
  began = 1; wait = setTimeout(() => { shown = true; paint() }, Math.max(0, SHOW - performance.now())); drift()
  const repl = document.querySelector('audio-app')
  let loading = true
  Promise.all([
    document.fonts?.ready,
    document.readyState === 'complete' ? null : new Promise(r => addEventListener('load', r, { once: true })),
    repl && !('ready' in repl.dataset) && new Promise(r => new MutationObserver((_, o) => { if ('ready' in repl.dataset) { o.disconnect(); r() } }).observe(repl, { attributes: true, attributeFilter: ['data-ready'] }))
  ]).then(() => { loading = false; done() })
  // (the playground's work after that: its figures where it says them, busy where it says none)
  repl?.addEventListener('progress', ({ detail: d = {} }) => {
    if (loading) return
    if (d.done) return done()
    begin(!Number.isFinite(d.p))
    if (Number.isFinite(d.p)) share = 0, set(d.p)
  })
  document.addEventListener('mark', ({ detail: { mode } }) => { if (loading || !mode) return; mode === 'work' ? begin(true) : done() }, true)
}

// The home's menu, one menu with submenus (the owner, 30 Nov: "I feel like turning utils, packages and research into
// unfoldable is inevitable ... So instead of previews same-line give categories, like in packages ... Click on the
// category unfolds the section in black style ... Essentially it's one menu with submenus, that's it, simple"). A
// row whose part says it (data-door, the row's id: the tools', the research's, the packages') unfolds that part
// under itself, on the page's dark, the part's own head not shown (home/index.css): a category in the row pressed,
// the part with that category alone, the category lit; the row's name, or the row where no way of its own lies,
// the part whole ("I also think maybe we still could try full-preview dropdowns instead of leading to a separate
// page, then that would be safer": the name led to the part's page for two rounds). A category is a filter and no
// more: the one shown pressed again, the part whole; the row shuts by the row alone, its name or its ground outside
// the categories, whatever it shows (the owner, 1 Dec: "click on category must toggle filter, not collapse the row.
// Row collapses only by click outside, and toggle on category only toggles the filter. Same for library/editor tabs
// - but they don't toggle, they open the tab"; what was shown, pressed again, shut the row till then). Another view
// of the same row: the part changes in place, its room going to the other's height ("we dont have to fold/unfold,
// we can just change the height"). Another row's: the one open folds as the other opens, in
// one move ("can we do simultaneously, not one then the other? One animates out the other - in?"), and the row that
// folds is the blue's again at once, its part alone going ("keeping both black during reanimation is wrong -
// better jumb bg immediately, just animate folding"). With a key held, a way's own address as ever: it is written
// still, for who reads the page with no script and for a search engine.
// The part is not moved: it stays the sheet's own child, where every rule of its own holds, and is set over the room
// its row keeps under itself, as tall as the part (--kept on the row, --at on the part, kept right as the part or the
// window changes its size).
// A way to those parts' pages from elsewhere in the page's parts (a shelf's name in the tools unfolded, a category's
// in the packages) is taken here too: the row opened on what it names and brought to the window's top. Not the
// header's menu: its names lead to the sections' own pages, as on every page (the owner, 4 Dec: "I feel like top menu
// should lead to separate pages, not to the menu block"; taken on the page, the row unfolded, from 30 Nov till then).
// (The plugins' row unfolded the packages' own part by a view of its own for a round, 30 Nov; it has a part of its
// own now, a card a family: scripts/home-plugins.mjs.)
// A part may have modes in the place of categories: one thing said several ways, a radio each in the part
// (input[data-mode]), all of it in sight in whichever is chosen. The library's is so (the owner, 30 Nov: "The
// library modes should be switchable by tabs - active tab displays API in current mode. These should not be links
// to separate page ... currently active tab becomes api"): its row's tabs, /api, /cli, /mcp, /sdk, choose how its
// cases are said, a script, a terminal's lines, a request to an agent, the page's elements; one is always chosen,
// lit in the row while the part is open: a tab opens its mode, and the one chosen, pressed again, does nothing; the
// row's name, or the row, opens the part in the mode it has and shuts it.
// (The form before, five rows unfolding with a label at each row's end: .work/home/accordion/)
export default function accordion(over) {
  const sheet = over.closest('.sheet'), rows = []
  sheet.classList.add('folds')
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const held = e => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button
  const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  // what of a part a category names: a shelf of the tools', a category of the packages' or of the plugins', the
  // articles of a kind (a list that names its kinds, data-tags, and its entries of each, data-tag)
  const kinds = block => [...block.querySelectorAll('.shelf[data-shelf], .shelf[data-category], ol[data-tags] > li[data-tag]')]
  const kind = e => e.dataset.shelf ?? e.dataset.category ?? e.dataset.tag
  // (a part's modes, a radio each, and the one it is in)
  const modes = block => [...block.querySelectorAll('input[type="radio"][data-mode]')]
  const mode = block => (modes(block).find(m => m.checked) ?? modes(block)[0])?.dataset.mode ?? null
  // (a part where its row ends, the row keeping the part's height under itself; a part is laid from its opening
  // till its fold is over, its row the dark one only till the fold begins)
  const laid = r => r.block.hasAttribute('data-open')
  // (a part's height as it is laid, to the part of a pixel: what stands in columns is no whole number of them tall,
  // and kept to the whole pixel the row's room was half a pixel more than its part, a hair of the blue under it)
  const tall = e => e.getBoundingClientRect().height
  const lay = () => { for (const r of rows) if (laid(r)) {
    r.block.style.setProperty('--at', `${r.row.getBoundingClientRect().bottom - sheet.getBoundingClientRect().top}px`)
    if (!r.wait) r.row.style.setProperty('--kept', `${tall(r.block)}px`) } }
  const sizes = new ResizeObserver(lay)
  // A part with one of its categories alone, or whole (none named): the others not laid; the part says which
  // (data-only), and what lays itself by what it holds (the articles' rows and pages, home/index.js) is told
  const narrow = (r, tag) => {
    // (a part of modes: the mode named chosen, or the one it has kept; nothing of it hidden)
    if (r.moded) { const to = modes(r.block).find(m => m.dataset.mode === tag); if (to && !to.checked) to.checked = true, to.dispatchEvent(new Event('change', { bubbles: true }))
      return r.only = mode(r.block), r.block.dispatchEvent(new Event('narrow')) }
    r.only = tag
    // (a view, not a category: a mark the part's things may carry, said on the link that asks for it, data-view, as the
    // packages' plugins are, data-plugin: every category that holds one so marked, the others not laid; the part's own
    // stylesheet leaves out what in them is not)
    const view = tag != null && !kinds(r.block).some(e => kind(e) === tag) && r.cats?.some(c => c.tag === tag && c.a.dataset.view === tag)
    for (const e of kinds(r.block)) e.hidden = tag != null && (view ? !e.querySelector(`[data-${tag}]`) : kind(e) !== tag)
    if (tag == null) r.block.removeAttribute('data-only'); else r.block.setAttribute('data-only', tag)
    r.block.dispatchEvent(new Event('narrow'))
    // (what the part holds is another list now: each list of it scrolled sideways stands at its beginning, not
    // where the one before stood, nor where the browser would hold what was in sight: the packages whole after a
    // category of them opened 3360 px on, at that category's place among them)
    for (const list of r.block.querySelectorAll('.shelves, .tiles, .cards, ol[data-tags]')) list.scrollLeft = 0
  }
  // (what is shown, said and lit in its row while the row is open: a category, or the part whole by the row's name,
  // each the control of the part)
  const mark = r => { for (const c of r.cats) c.a.setAttribute('aria-expanded', String(r.on && c.tag === r.only))
    if (r.named) r.link.setAttribute('aria-expanded', String(r.on && (r.moded || r.only == null)))
    r.row.toggleAttribute('data-all', r.on && (r.moded || r.only == null)) }
  // (the menu's own room under its last row, the blue's foot: none while that row is open, "if we open last menu
  // item - there must not be blue line under it"; taken in as the part opens and given back as it folds, in the same
  // move, so what follows the menu goes one way only)
  const shelves = over.querySelector('.shelves'), last = r => { let n = r.row.nextElementSibling; while (n?.hidden) n = n.nextElementSibling; return !n }
  const foot = () => { const was = shelves.classList.contains('ends'); shelves.classList.remove('ends'); const high = getComputedStyle(shelves).paddingBottom; shelves.classList.toggle('ends', was); return high }
  // A row opened or shut over a moment ("The opening must be animated"): the room under it grows to its part's height
  // or goes, and the part is shown as far as that room has come, cut at its foot, over --dur-short with --ease-out,
  // the questions' own pace; turned round on its way from where it stands; at once where motion is reduced. The row
  // is the page's dark from the moment it opens to the moment it begins to fold
  const move = async (r, on) => {
    const mine = r.turn = (r.turn ?? 0) + 1, time = still() ? 0 : parseFloat(token('--dur-short')) || 240
    const from = laid(r) ? parseFloat(getComputedStyle(r.row).marginBottom) || 0 : 0
    for (const run of r.run ?? []) run.cancel()
    r.run = null, r.wait = false, r.block.style.clipPath = '', r.block.style.minHeight = '', r.on = on, mark(r)
    r.row.toggleAttribute('data-open', on)
    if (on && !laid(r)) {
      // (shown with no room yet, and a frame given to what lays itself out as it comes into sight, a part's own
      // rooms on the lattice, before its height is taken: taken at once, the room came 26 px short and jumped at its end)
      r.wait = true, r.row.style.setProperty('--kept', '0px'), r.block.style.clipPath = 'inset(0 0 100% 0)'
      r.block.setAttribute('data-open', ''); if (r.kept) r.block.hidden = false
      if (time) await new Promise(requestAnimationFrame)
      if (r.turn !== mine) return
      r.wait = false, r.block.style.clipPath = ''
    }
    const whole = tall(r.block), to = on ? whole : 0
    r.row.style.setProperty('--kept', `${whole}px`)
    const ends = last(r), under = ends ? [shelves.classList.contains('ends') ? '0px' : getComputedStyle(shelves).paddingBottom, on ? '0px' : foot()] : null
    const done = () => { for (const run of r.run ?? []) run.cancel(); r.run = null
      if (ends) shelves.classList.toggle('ends', r.on)
      if (!r.on) { r.block.removeAttribute('data-open'), r.row.style.removeProperty('--kept'), narrow(r, null); if (r.kept) r.block.hidden = true } }
    if (!time || from === to) return done()
    // (the room and the part's cut in step: the cut is a length of the part's own, --cut, that runs as the row's
    // margin does, a property each on the page's own thread, so no frame has one ahead of the other; a clip-path run
    // by itself may be drawn by the compositor ahead of a margin, and the menu's blue then showed between the row and
    // its part: the owner, 4 Dec, "I see flickering of dark to blue and back when we open menu items". And the open
    // row's dark lies under the room as far as it has come, --grown, so what a late cut would bare is the dark)
    const cut = high => `${Math.max(0, whole - high)}px`, pace = { duration: time, easing: token('--ease-out') || 'ease-out', fill: 'both' }
    r.block.style.clipPath = 'inset(0 0 var(--cut, 0px) 0)'
    const runs = r.run = [r.row.animate({ marginBottom: [`${from}px`, `${to}px`], '--grown': [`${from}px`, `${to}px`] }, pace), r.block.animate({ '--cut': [cut(from), cut(to)] }, pace), ...under ? [shelves.animate({ paddingBottom: under }, pace)] : []]
    await runs[0].finished.catch(() => {})
    if (r.run === runs) r.block.style.clipPath = '', done()
  }
  // Another view of the row that is open, a category or the whole: the part changes in place and the room under the
  // row goes to the other's height over the same moment, no fold between. The part keeps its ground down to the
  // taller of the two meanwhile, cut to the room as it goes, so nothing of the menu's blue shows under one that
  // grows shorter
  const turnTo = async (r, tag) => {
    const mine = r.turn = (r.turn ?? 0) + 1, time = still() ? 0 : parseFloat(token('--dur-short')) || 240
    const from = parseFloat(getComputedStyle(r.row).marginBottom) || 0
    for (const run of r.run ?? []) run.cancel()
    r.run = null, r.wait = true, r.row.style.setProperty('--kept', `${from}px`), r.block.style.clipPath = '', r.block.style.minHeight = `${from}px`
    narrow(r, tag), mark(r)
    const rest = to => { r.block.style.minHeight = '', r.block.style.clipPath = '', r.wait = false, r.row.style.setProperty('--kept', `${to}px`) }
    r.block.style.minHeight = ''; const first = tall(r.block); r.block.style.minHeight = `${Math.max(from, first)}px`, r.block.style.clipPath = `inset(0 0 ${Math.max(0, first - from)}px 0)`
    // (two frames given to what lays itself out as it comes into sight, a shelf's names padded to whole cells by
    // their observer, before the part's height is taken: after one, a shelf as tall as the one before it was taken
    // 4 px short, and the room went down by them and came back)
    if (time) await new Promise(next => requestAnimationFrame(() => requestAnimationFrame(next)))
    if (r.turn !== mine) return
    r.block.style.minHeight = ''; const to = tall(r.block), whole = Math.max(from, to)
    if (!time || from === to) return rest(to)
    r.block.style.minHeight = `${whole}px`
    const cut = high => `${Math.max(0, whole - high)}px`, pace = { duration: time, easing: token('--ease-out') || 'ease-out', fill: 'both' }
    r.block.style.clipPath = 'inset(0 0 var(--cut, 0px) 0)'
    const runs = r.run = [r.row.animate({ marginBottom: [`${from}px`, `${to}px`], '--grown': [`${from}px`, `${to}px`] }, pace), r.block.animate({ '--cut': [cut(from), cut(to)] }, pace)]
    await runs[0].finished.catch(() => {})
    if (r.run === runs) { for (const run of runs) run.cancel(); r.run = null, rest(to) }
  }
  let turn = 0
  // What is shown: a row's part, whole or one category of it, or nothing. Another view of the row open: its part in
  // place. Another row's: the one open folds as the other opens, at once. A row pressed stays where the hand is while
  // a row over it folds: the page follows it; a way taken from elsewhere brings the row to the window's top at the end
  const show = async (row, tag, to) => {
    const mine = ++turn, anchor = row && !to ? row.row.getBoundingClientRect().top : null
    let going = true
    const step = () => { lay()
      if (anchor != null) { const off = row.row.getBoundingClientRect().top - anchor; if (Math.abs(off) > .5) scrollBy({ top: off, behavior: 'instant' }) }
      if (going && mine === turn) requestAnimationFrame(step) }
    step()
    const open = rows.filter(r => r.on || r.run || r.wait)
    if (row?.on && open.every(r => r === row)) await turnTo(row, tag)
    else { if (row) narrow(row, tag)
      await Promise.all([...open.filter(r => r !== row).map(r => move(r, false)), ...row ? [move(row, true)] : []]) }
    going = false
    if (mine !== turn) return
    lay()
    // (what draws itself to its box's size, and the rows that measure theirs, are told the page has changed)
    dispatchEvent(new Event('resize'))
    if (row && to) to.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' })
  }
  // (a part its row's tabs alone open, data-tabs, the editor's: the row's name is a way of its own, the editor's
  // address, no control of the part, and no way to that address is taken on this page)
  for (const block of sheet.querySelectorAll(':scope > .part[data-door]')) {
    const row = document.getElementById(block.dataset.door), link = row?.querySelector('.words h3 a')
    if (!link) continue
    const named = !block.hasAttribute('data-tabs')
    if (named) link.setAttribute('aria-controls', block.id)
    rows.push({ row, block, link, named, kept: block.hidden, on: false, only: mode(block), moded: modes(block).length > 0, cats: [], run: null, wait: false }), sizes.observe(block)
  }
  // (a part's own height as it changes; where its row stands, as the window does: the rows over it are as tall as
  // the window makes them. Not the rows' own sizes: the room a row keeps is one of them)
  addEventListener('resize', lay)
  // Where a way leads on this page: the row whose name leads to that page, and the category of it the address
  // names (/util/#convert, /lab/?tag=drawing, /package/?tag=codecs), or none, the whole (/util/); a row by its
  // address less the category, so the plugins' (/package/?plugins, /package/?plugins&tag=effects) is not the
  // packages'. Any other way to those pages (a tool's own, /package/?q=) is the page's
  const less = u => { const q = new URLSearchParams(u.search); q.delete('tag'); return `${u.pathname}?${[...q.keys()].sort()}` }
  // (a row kept in the page and not shown, the plugins' while they are said on the packages, takes no way: its
  // address is the packages' page's then; its own categories are its part's controls all the same, for when the
  // menu's key shows it)
  const place = (url, laid = true) => { const u = new URL(url, location.href); if (u.origin !== location.origin) return
    const row = rows.find(r => r.named && (!laid || r.row.getClientRects().length) && less(new URL(r.link.href)) === less(u)), tag = u.searchParams.get('tag') ?? (u.hash.length > 1 ? decodeURIComponent(u.hash.slice(1)) : null)
    if (!row || (tag == null ? u.hash.length > 1 : !(row.moded ? modes(row.block).map(m => m.dataset.mode) : kinds(row.block).map(kind)).includes(tag))) return
    return { row, tag } }
  // (a row's categories, each the control of the row's part, as its name is)
  for (const r of rows) {
    // (a tab that says its mode itself, data-mode, is that mode's control whatever its address: the editor's, each
    // leading, with no script, to another site)
    r.cats = [...r.row.querySelectorAll('.run a[href]')].map(a => ({ a, to: r.moded && a.dataset.mode ? { row: r, tag: a.dataset.mode } : a.dataset.view ? { row: r, tag: a.dataset.view } : place(a.href, false) })).filter(c => c.to?.row === r).map(c => ({ a: c.a, tag: c.to.tag }))
    for (const c of r.cats) c.a.setAttribute('aria-controls', r.block.id)
    mark(r)
  }
  // From the row itself: one of its categories is a filter, on, and pressed again off, the part whole; a tab opens
  // its mode, and the one chosen does nothing; the row, by its name or its ground, opens (whole, or in the mode it
  // has: a part of modes has no whole) and shuts, whatever it shows. From elsewhere the row is opened on what the
  // way names and brought to the window's top, and what is open already stays
  const take = ({ row, tag }, own, cat) => {
    if (own && cat) return row.moded ? row.on && row.only === tag ? null : show(row, tag) : show(row, row.on && row.only === tag ? null : tag)
    if (own) return row.on ? show() : show(row, row.moded ? mode(row.block) : null)
    tag ??= row.moded ? mode(row.block) : null
    return row.on && row.only === tag ? null : show(row, tag, row.row) }
  const tabbed = a => { const row = (a.dataset.mode || a.dataset.view) && rows.find(r => r.cats.some(c => c.a === a)); return row ? { row, tag: a.dataset.mode ?? a.dataset.view } : null }
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || held(e) || e.defaultPrevented || a.closest('.site-bar')) return
    const to = tabbed(a) ?? place(a.href); if (!to) return
    e.preventDefault(), take(to, to.row.row.contains(a), to.row.cats.some(c => c.a === a)) })
  // (the row pressed where no way of its own lies is its name pressed: opened, or shut)
  for (const r of rows) r.row.addEventListener('click', e => { if (held(e) || e.defaultPrevented || e.target.closest('a[href], button')) return
    take({ row: r, tag: null }, true, false) })
}

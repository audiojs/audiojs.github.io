// The menu is an accordion (the owner, 30 Nov: "I kind of feel like if we make doors menu clickable-unfoldable into
// block header that would be nice ... Click on menu instead of leading to a separate page just turns the selected row
// black and displays proper maybe \"preview\" of the block content"; then, of the prototype, "So we need to proceed
// with accordion. The separate pages can exist, with better focus on collection, but no need for links to these from
// the main page"). A row pressed is not left for its page: it turns the page's dark, a part's head, and its part
// stands under it on the light, its own head not shown (home/index.css); another pressed, the first shuts; pressed
// again, it shuts. With a key held, the row's page as ever: its address is written still, for who reads the page with
// no script and for a search engine.
// A part says which row unfolds it (data-door, the row's id). It is not moved: it stays the sheet's own child, where
// every rule of its own holds, and is set over the room its row keeps under itself, as tall as the part (--kept on
// the row, --at on the part, kept right as the part or the window changes its size). A part kept and not shown as the
// page writes it (the library's, the editor's) is shown while its row is open.
// Nothing on the page leads off to the parts' own pages: a way to one of them is taken here: the header's menu
// (#tools…), a tab of the library's in its row or its part (/lib/#use-sh), a shelf of the tools' (/util/#convert), a
// category of the packages' (/package/?tag=codecs): its part opened, that place in it brought to the window's top
export default function accordion(over) {
  const sheet = over.closest('.sheet'), rows = []
  sheet.classList.add('folds')
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const held = e => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button
  const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  // (a part where its row ends, the row keeping the part's height under itself)
  const lay = () => { for (const r of rows) if (r.row.hasAttribute('data-open')) {
    r.block.style.setProperty('--at', `${r.row.getBoundingClientRect().bottom - sheet.getBoundingClientRect().top}px`)
    if (!r.wait) r.row.style.setProperty('--kept', `${r.block.offsetHeight}px`) } }
  const sizes = new ResizeObserver(lay)
  // A row opened or shut over a moment ("The opening must be animated"): the room under it grows to its part's height
  // or goes, and the part is shown as far as that room has come, cut at its foot, over --dur-short with --ease-out,
  // the questions' own pace; turned round on its way from where it stands; at once where motion is reduced
  const move = async (r, on) => {
    const mine = r.turn = (r.turn ?? 0) + 1, time = still() ? 0 : parseFloat(token('--dur-short')) || 240
    const from = r.row.hasAttribute('data-open') ? parseFloat(getComputedStyle(r.row).marginBottom) || 0 : 0
    for (const run of r.run ?? []) run.cancel()
    r.run = null, r.wait = false, r.block.style.clipPath = '', r.on = on, r.link.setAttribute('aria-expanded', String(on))
    if (on && !r.row.hasAttribute('data-open')) {
      // (shown with no room yet, and a frame given to what lays itself out as it comes into sight, a part's own
      // rooms on the lattice, before its height is taken: taken at once, the room came 26 px short and jumped at its end)
      r.wait = true, r.row.style.setProperty('--kept', '0px'), r.block.style.clipPath = 'inset(0 0 100% 0)'
      r.row.setAttribute('data-open', ''), r.block.setAttribute('data-open', ''); if (r.kept) r.block.hidden = false
      if (time) await new Promise(requestAnimationFrame)
      if (r.turn !== mine) return
      r.wait = false, r.block.style.clipPath = ''
    }
    const whole = r.block.offsetHeight, to = on ? whole : 0
    r.row.style.setProperty('--kept', `${whole}px`)
    const done = () => { for (const run of r.run ?? []) run.cancel(); r.run = null
      if (!r.on) { r.row.removeAttribute('data-open'), r.block.removeAttribute('data-open'); if (r.kept) r.block.hidden = true } }
    if (!time || from === to) return done()
    const cut = high => `inset(0 0 ${Math.max(0, whole - high)}px 0)`, pace = { duration: time, easing: token('--ease-out') || 'ease-out', fill: 'both' }
    const runs = r.run = [r.row.animate({ marginBottom: [`${from}px`, `${to}px`] }, pace), r.block.animate({ clipPath: [cut(from), cut(to)] }, pace)]
    await runs[0].finished.catch(() => {})
    if (r.run === runs) done()
  }
  let turn = 0
  // (a row pressed stays where the hand is while a row over it shuts: the page follows it; a way taken from elsewhere
  // brings its place to the window's top once the rows have come to rest)
  const open = (row, on, to) => {
    const mine = ++turn, anchor = to ? null : row.row.getBoundingClientRect().top
    const moved = rows.filter(r => (r === row && on) !== !!r.on).map(r => move(r, r === row && on))
    const step = () => { lay()
      if (anchor != null) { const off = row.row.getBoundingClientRect().top - anchor; if (Math.abs(off) > .5) scrollBy({ top: off, behavior: 'instant' }) }
      if (mine === turn && rows.some(r => r.run || r.wait)) requestAnimationFrame(step) }
    step()
    Promise.all(moved).then(() => { if (mine !== turn) return
      lay()
      // (what draws itself to its box's size, and the rows that measure theirs, are told the page has changed)
      dispatchEvent(new Event('resize'))
      if (on && to) to.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' }) })
  }
  for (const block of sheet.querySelectorAll(':scope > .part[data-door]')) {
    const row = document.getElementById(block.dataset.door), link = row?.querySelector('.words h3 a')
    if (!link) continue
    link.setAttribute('aria-controls', block.id), link.setAttribute('aria-expanded', 'false')
    const r = { row, block, link, kept: block.hidden, on: false, run: null, wait: false }
    rows.push(r), sizes.observe(block)
    link.addEventListener('click', e => { if (held(e)) return; e.preventDefault(); open(r, !r.on) })
  }
  // (a part's own height as it changes; where its row stands, as the window does: the rows over it are as tall as
  // the window makes them. Not the rows' own sizes: the room a row keeps is one of them)
  addEventListener('resize', lay)
  // where a way leads on this page: the place in a part an address names, and that part's row
  const place = url => { const u = new URL(url, location.href); if (u.origin !== location.origin) return
    const at = u.pathname === '/' && u.hash.length > 1 ? document.getElementById(decodeURIComponent(u.hash.slice(1)))
      : u.pathname === '/lib/' && u.hash.length > 1 ? document.getElementById(u.hash.slice(1))
      : u.pathname === '/util/' && u.hash.length > 1 ? document.querySelector(`#tools [data-shelf="${CSS.escape(u.hash.slice(1))}"]`)
      : u.pathname === '/package/' && u.searchParams.get('tag') ? document.querySelector(`#modules .shelf[data-category="${CSS.escape(u.searchParams.get('tag'))}"]`)
      : ['/lib/', '/util/', '/lab/', '/package/'].includes(u.pathname) && !u.search && !u.hash ? rows.find(r => r.link.pathname === u.pathname)?.block : null
    const row = at && rows.find(r => r.block.contains(at))
    return row && { row, at } }
  const take = ({ row, at }) => {
    // (a tab of the library's: chosen, the part opened on it)
    if (at.matches('input[type="radio"]')) at.checked = true, at.dispatchEvent(new Event('change', { bubbles: true }))
    open(row, true, at === row.block || at.matches('input') ? row.row : at) }
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || held(e) || e.defaultPrevented || rows.some(r => r.link === a)) return
    const to = place(a.href); if (!to) return
    e.preventDefault(), take(to) })
  // a part named in the address opens (#tools, #lab, a tab of the library's), as the page comes and as its fragment changes
  const named = () => { const to = location.hash.length > 1 && place(location.href); if (to) take(to) }
  addEventListener('hashchange', named), named()
}

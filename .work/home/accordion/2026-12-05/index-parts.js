// What home/index.js held for the accordion, cut from it on 5 Dec 2026, in the file's order: the research's
// slider in the articles' pages, the packages' part under its row (counts, a row's press, the kept columns, the
// two trees by measure), the unfolded lists' ends, the accordion's start.

    // (a list scrolled sideways is a slider, what the home's research row unfolds, home/index.css: no pages; its
    // entries flow down its rows, --rows, and on to the next column, in the cells that flow gives them; a stop at
    // the first of each page, as many columns as stand in sight, --per-row. An entry's row and its stop are said
    // here, data-row and data-stop: by :nth-child(of …) Chromium computed a rule over an entry and did not draw it)
    const cs = getComputedStyle(lab), list = getComputedStyle(shelf), slides = list.overflowX !== 'visible', down = slides ? parseInt(list.getPropertyValue('--rows')) || 1 : 0
    const per = slides ? items.length : parseInt(cs.getPropertyValue('--per-page')) || items.length, row = parseInt(cs.getPropertyValue('--per-row')) || 1

// ────
    items.forEach((li, i) => { const at = i % size
      // (a slider's entries: a page of them, its rows by its columns, read across and then down as a page is, the
      // pages one after another along the list; a page's first is where the list stops)
      if (slides) { const page = Math.floor(i / (down * across)), k = i % (down * across), row = Math.floor(k / across) + 1
        return li.dataset.row = row, li.style.gridArea = `${row} / ${page * across + k % across + 1}`, li.toggleAttribute('data-stop', k === 0) }
      li.removeAttribute('data-stop'); li.dataset.row = Math.floor(at / across) + 1; li.style.gridArea = `${li.dataset.row} / ${at % across + 1}` })

// ────
  // (the home's menu shows the articles of a kind alone, home/accordion.js: the list is those not hidden, laid again
  // from its first row)
  shelf.closest('.part').addEventListener('narrow', () => { items = [...shelf.children].filter(li => !li.hidden); size = across = shown = 0; lay() })

// ────
// (and in what a row of the home's menu unfolds with one category of it alone, home/accordion.js: the owner, 30 Nov,
// "I also think the plugins must be uncollapsed, I don't like uncollapse within submenu - just show content right
// away": every family's packages open there, no chevron, home/index.css; with no script they are folds as written)

// ────
const door = field?.closest('.sheet.night > [data-door]'), unfolded = field && (document.body.matches('.under') || !!door)
// (by an umbrella's name, in what the menu's packages row unfolds, how many packages stand under it. On the name as
// its own attribute, drawn by the stylesheet: the name's words stay its name. The owner, 30 Nov: "next to the package
// we can have a number (for umbrellas)")
if (door) {
  // (at its chevron, one control with it, where the part is whole: the owner, 1 Dec, "The number un umbrella - let'
  // place it near the chevron this way making chevron wider"; by its name where a category is alone and no chevron is)
  // (what the figure counts is its tooltip: the owner, 2 Dec, "The number with chevron must have a \"title\" like '24
  // sub-packages'"; the site's tooltip takes a title where it finds one, and keeps it as its own while it shows it)
  // (counted again as the part's view changes: among the plugins, a module's packages that hold a processor)
  const count = () => { const plugins = door.dataset.only === 'plugin'
    for (const li of field.querySelectorAll('li[data-module]')) { const n = plugins ? li.querySelectorAll('.kin li:has(> a[data-plugin])').length : kinds(li); if (!kinds(li)) continue
      const fold = li.querySelector(':scope > .fold > summary'), name = li.querySelector(':scope > a .name'), tip = `${n} ${plugins ? 'plugin' : 'subpackage'}${n === 1 ? '' : 's'}`
      n ? name.dataset.n = fold.dataset.n = n : (delete name.dataset.n, delete fold.dataset.n)
      fold.dataset.popoffTitle == null ? fold.title = tip : fold.dataset.popoffTitle = tip } }
  count(); door.addEventListener('narrow', count)
  // (only a module's name leads to its page there: a press anywhere else on its row, its picture, the room beside its
  // name, opens its packages or shuts them, as its chevron does, where it has any and the chevron is in sight; the
  // keys on its link lead on as a link does. "we need to make only package title clickable, the whole row by default
  // uncollapses, not leads to the new page")
  field.addEventListener('click', e => { const li = e.target.closest?.('li[data-module]')
    if (!li || !e.detail || e.target.closest('.name, summary, .kin, .plug, .floater')) return
    e.preventDefault()
    const fold = li.querySelector(':scope > .fold > summary'); if (fold?.getClientRects().length) fold.click() })
  // The part whole, every module in sight: an umbrella shut, its chevron at its row's end opening its packages under
  // it (the owner, 30 Nov: "The packages must be openable if there's an umbrella"; no way to them there till then);
  // one category of it alone: open as it comes, the same count and chevron at each row's end shutting it (4 Dec:
  // "these should be same components"; no chevron there till then). So each view begins as it is written, whatever
  // was opened
  const folds = [...field.querySelectorAll('.fold')], shelves = [...field.querySelectorAll(':scope > .shelf')]
  const fresh = () => { for (const fold of folds) settleFold(fold), fold.open = door.hasAttribute('data-only') }
  // The whole part's four columns are filled by the browser, a section whole in one, as tall as each other. So an
  // umbrella opened would have them filled anew, and a section under it gone to the next column. They are kept as
  // they stand with every umbrella shut: each column's sections are read off where they stand and given a box of
  // their own (.stack, four side by side: home/index.css), again where the part is as wide as it was not or shows
  // the whole after a category; a category alone, and a narrower window's row, have the sections the list's own
  // again. (A column begun by a forced break, break-before, held them in Chromium and WebKit and not in Firefox,
  // which has no such break in columns)
  let wide = 0
  const stacks = Array.from({ length: 4 }, () => Object.assign(document.createElement('div'), { className: 'stack' }))
  // (what is moved says so: the samples' marks are ranges of their text, laid again after a move, above)
  const moved = () => field.dispatchEvent(new Event('moved'))
  const loose = () => { if (!stacks[0].isConnected) return false; field.append(...shelves); for (const st of stacks) st.remove(); return true }
  const keep = () => { const box = field.getBoundingClientRect(); if (!box.width) return
    wide = box.width; const was = loose()
    if (door.hasAttribute('data-only') || getComputedStyle(field).columnCount !== String(stacks.length)) return was && moved()
    // (the columns balanced anew before they are read: WebKit keeps the balance of what the list held before, a
    // category alone with its umbrellas open, and filled two columns of the four with the whole, 1340 px where
    // it is 732; found 1 Dec, a filter taken off being a press on its category now)
    field.style.columns = 'auto'; field.offsetHeight; field.style.columns = ''
    let at = null, i = -1
    const of = shelves.map(sh => { const x = sh.getBoundingClientRect().left; if (at == null || x > at + 1) i++; at = x; return Math.min(i, stacks.length - 1) })
    shelves.forEach((sh, k) => stacks[of[k]].append(sh)); field.append(...stacks); moved() }
  // An umbrella's packages in two trees side by side, where there are four or more and the longest name of each
  // half stand beside one another in the list's room, a trunk's between them (the owner, 1 Dec: "any change we can display
  // multiple tree trunks under the opened package? I think there's enough space for two columns/trees"): the list is
  // told (data-two, --rows), and where the first tree ends and the second begins (data-end, data-top); home/index.css
  // lays it. The names are measured on a canvas in the list's own face: a shut fold's list has no box to read. The
  // list's room is read off its module's row: from its name's left edge to the row's right; a trunk's, from the
  // icon's middle to the name. Not in the row of two scrolled sideways, a narrower window's
  const pen = document.createElement('canvas').getContext('2d')
  const trees = () => { const columns = getComputedStyle(field).columnCount === String(stacks.length) || stacks[0].isConnected
    for (const fold of folds) { const list = fold.querySelector(':scope > .kin'), all = [...list.children], items = all.filter(k => getComputedStyle(k).display !== 'none'), li = fold.closest('li'), name = li.querySelector(':scope > a .name'), pic = li.querySelector(':scope > a .pic')
      for (const k of all) delete k.dataset.end, delete k.dataset.top
      delete list.dataset.two; list.style.removeProperty('--rows')
      // (a view that leaves some of them out, the plugins': the first and the last in sight are a trunk's two ends)
      if (items.length && items.length < all.length) items[0].dataset.top = '', items.at(-1).dataset.end = ''
      if (!columns || items.length < 4 || !name?.getClientRects().length) continue
      const c = getComputedStyle(list), box = li.getBoundingClientRect(), at = name.getBoundingClientRect().left, p = pic.getBoundingClientRect(), room = box.right - at, trunk = at - (p.left + p.width / 2)
      pen.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`
      const rows = Math.ceil(items.length / 2), need = half => Math.ceil(Math.max(...half.map(k => pen.measureText(k.querySelector('a').textContent).width)))
      if (need(items.slice(0, rows)) + trunk + need(items.slice(rows)) > room) continue
      list.dataset.two = '', list.style.setProperty('--rows', rows), items[rows - 1].dataset.end = '', items[rows].dataset.top = '' } }
  door.addEventListener('narrow', () => { fresh(); if (door.hasAttribute('data-only') && loose()) moved(); requestAnimationFrame(() => (keep(), trees())) })
  new ResizeObserver(() => { if (Math.abs(field.getBoundingClientRect().width - wide) >= 1) keep(), trees() }).observe(field)
  // (again once the face is in)
  document.fonts?.ready.then(trees)
  fresh()
}

// ────
    // (what the menu's rows unfold on the home, scrolled sideways too: the packages' list, the research's slider,
    // a row of the plugins' cards;
    // each says its own ends, .more and .less on itself, home/index.css fades them)
    .concat([...document.querySelectorAll('.sheet.night > #modules[data-door] .shelves, .sheet.night > #lab[data-door] ol, .sheet.night > #plugins[data-door] .cards')].map(row => ({ tray: row, row, blocks: [] })))

// ────
    // (and as a part shows another of its categories, home/accordion.js: a shelf as tall as the one before it changes
    // no size, and its row, not laid till now, had said nothing of its ends)
    for (const part of document.querySelectorAll('.sheet.night > .part[data-door]')) part.addEventListener('narrow', () => requestAnimationFrame(() => rows.forEach(s => (measure(s), seen(s)))))

// ────
// The menu's rows that unfold a part (home/accordion.js; the owner, 30 Nov: "Essentially it's one menu with submenus")
{ const over = document.querySelector('#over'); if (over) accordion(over) }


// The home's own few lines; its instrument is the playground, embedded (/audio/playground/embed.js), whose mark events
// move the header's mark (/bar.js, the site's chrome, with the links' ticks). A recipe pressed, made in the editor; a
// way down the page scrolled; npm i audio copied; the sheet's titles shown as tooltips; a tooltip of
// what is there under each word of what audiojs does; the comparison's marks gone through by the keys, its tools
// filtered by kind; a fold opened and shut, the FAQ's question or a module's packages, its room growing and going; the road's stripe.
const $ = s => document.querySelector(s)

// A pulse (home/index.css): the site's mark, one to each PITCH px, as thick as said; the road's stripe is a row of
// them, drawn here as one ground of hard stops where its box changes. A pulse's foot is softened over one of the
// screen's pixels, so a thickness between two pixels shows as one. EASE: how a row thins out, quickly thinner, then
// long thin
const PITCH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pulse')) || 8, EASE = 1.35
const px = v => +v.toFixed(2)
// (a pulse, in a ground's stops: from its place, as thick as said, the rest of its pitch bare; its foot soft)
const pulse = (ink, at, thick, soft) => `${ink} ${at}px ${px(Math.max(at, at + thick - soft))}px, transparent ${px(Math.min(at + PITCH, at + thick + soft))}px ${at + PITCH}px`

// The road's stripe (home/index.css): pulses along its stages, across them on a wide screen and down them
// on a phone: whole as far as the road is shipped (a pulse its pitch wide: one bar), then thinner pulse by pulse
// to nothing at the road's end. One ground for the whole road (--stripe), drawn where its box changes
const road = $('.road')
const pave = () => {
  const stages = [...road.children], down = stages[1].offsetTop > stages[0].offsetTop
  const at = el => down ? el.offsetTop : el.offsetLeft, end = down ? road.offsetHeight : road.offsetWidth
  const ahead = stages.find(stage => stage.dataset.state !== 'done'), done = ahead ? at(ahead) : end
  const soft = .5 / devicePixelRatio, stops = []
  for (let from = 0; from < end; from += PITCH) stops.push(from < done ? `var(--on-leaf) ${from}px ${from + PITCH}px` : pulse('var(--on-leaf)', from, PITCH * (1 - (from - done) / (end - done || 1)) ** EASE, soft))
  road.style.setProperty('--stripe', `linear-gradient(${down ? 180 : 90}deg, ${stops})`)
}
if (road) new ResizeObserver(pave).observe(road)

// A way down the page, the menu's or a link's in it: scrolled to, not jumped to. The page says so only while one is
// taken (home/index.css html.glide), so what a script scrolls stays at once
for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener('click', () => {
  const root = document.documentElement, done = () => root.classList.remove('glide')
  root.classList.add('glide')
  addEventListener('scrollend', done, { once: true })
  setTimeout(done, 1500)
})

// (a question the address names is open: the note's way to an answer of the FAQ, a link to one from elsewhere)
// (and a way of usage's, a tab, chosen: /library/#use-sh, the overview's way to the CLI)
const named = () => { const q = document.getElementById(location.hash.slice(1)); if (q?.matches('details')) q.open = true; if (q?.matches('#start input[type=radio]')) q.checked = true, q.dispatchEvent(new Event('change', { bubbles: true })) }
addEventListener('hashchange', named), named()

// The command that installs audio copied, wherever it stands (usage's library's panel); a copy said done on it for a
// moment, as wide while it says so. What the box holds is put back as it was, the nodes themselves
for (const box of document.querySelectorAll('.install')) box.onclick = async () => {
  // (its own line, less the prompt: audio's on the home, a package's on its dossier)
  box.line ??= box.textContent.replace(/^\s*\$\s*/, '').trim()
  await navigator.clipboard.writeText(box.line)
  box.held ??= [...box.childNodes]
  box.style.minWidth = `${box.offsetWidth}px`
  box.replaceChildren('Copied')
  clearTimeout(box.timer), box.timer = setTimeout(() => { box.replaceChildren(...box.held); box.style.minWidth = '' }, 1400)
}
// (the title's mark, the logo itself made large (index.html .title-mark): drawn live, flat as the header's, a mimic of
// the pointer, moving as the playground does as the header's does (bar.js), with no zero axis under it as there; the
// tab's icon stays the header's mark's. Its handle is the title, the mark and the word, as a wordmark's whole is its
// mark's (mark.js): the title's box, its left room the mark's own place, lies over the mark, so a pointer over the mark
// is the title's, and listened for on the mark alone it never came (the owner, 18 Nov: "Logo doesn't react to
// interactions as it used to"))
import('/audio/logo/mark.js').then(({ mark, sways }) => {
  const at = document.querySelector('.title-mark'), it = at && mark(at, { favicon: false, area: document.querySelector('#title') })
  if (it) document.addEventListener('mark', ({ detail: { mode, turn } }) => { if (mode) it.set({ ...(sways[mode] ?? sways.rest), axis: 0 }); if (turn) it.turn(turn) }, true)
}, () => {})
// On the sheet, a title is a tooltip: a tag over what it names, pointing at it, its first line the name, the rest what
// it holds
// (popoff, the copy the playground loads; home/index.css sets its look). Sooner than a control's: these are read, not
// pressed. The sheet alone: the playground's frame keeps its title, a frame's name. Not loaded, the titles stay the
// browser's own
const popoff = import('/audio/assets/popoff.js').then(m => m.default).catch(() => null)
popoff.then(start => start?.(document.querySelector('.sheet'), { delay: 150, side: 'top' }))
// (and the opening's note's: a word of it a fact, under the word, clear of the menu over it)
popoff.then(start => { const note = document.querySelector('#slogan .more'); if (note) start?.(note, { delay: 150, side: 'bottom' }) })

// What audiojs does, the opening's sentence: each word of it the way to its packages, as written, and, pointed at or
// focused, a line or two on what is there, over the word, its tip pointing down at it (popoff's hover card, set as its
// tooltips are: the word names its own by interestfor). The lines are written in the page (index.html .does), main
// facts with their links (the owner, 19 Nov: "Tooltips are too heavy there now, must be simpler ... a 1-2 line phrase
// with links"); the tables read off the page and the editor's edits made from them are gone. With no popoff the words
// stay links
const slogan = $('#slogan')
const make = (tag, props, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e }
popoff.then(start => { if (start && slogan) start(slogan, { delay: 150, hide: 250, tips: false }) })

// (motion reduced: a script's own scroll at once, no glide)
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Usage's code, marked by lighthigh (the owner's library: the CSS Custom Highlight API paints ranges of the text,
// nothing wrapped round a word), in three inks: what is audiojs's in the cyan (the name audio where it is called,
// imported or run, a module of audiojs (audio, audio/polyfill, an @audio package, a library of its) and what is imported
// from one, where it is called, the methods called, audio's Audio and the polyfill's AudioContext, the editor's element,
// the edit words of a command line and of the editor's chain), what recedes in the dark's third ink (a prompt, what a
// command prints, a comment, the punctuation), the rest the panel's own white. The words are read here (lex): a few
// lines of a few kinds, not a language. Loaded from esm.sh where the Highlight API is (scripts/vendor.mjs: what is
// published loads from there, pinned); with no script, or none of it, the code reads as written, all in the panel's white
const VERBS = /^(trim|normalize|save|check|compare|play|master|shrink|split|highpass|auto|stretch|pitch)$/
const OWN = /^['"](?:audio(?:[-/][\w-]+)?|@audio\/[\w-]+|web-audio-api(?:\/[\w-]+)?)['"]$/
const lex = {
  // a script, or the page that holds one: its words, its strings, its comments, its punctuation; the names it imports
  // from audiojs's modules read first
  js: text => {
    const named = new Set([...text.matchAll(/import\s+(?:(\w+)|\{([^}]*)\})\s+from\s+('[^'\n]*'|"[^"\n]*")/g)].filter(m => OWN.test(m[3])).flatMap(m => (m[1] ?? m[2]).split(',').map(n => n.trim().split(/\s+as\s+/).pop())))
    return [...text.matchAll(/(\/\/.*)|('[^'\n]*'|"[^"\n]*")|([A-Za-z_$][\w$]*(?:-[A-Za-z]\w*)*)|([()[\]{}.,;=<>/])/g)].flatMap(m => {
      const [all, comment, string, word, punct] = m, at = m.index, end = at + all.length, before = text.slice(0, at).trimEnd(), after = text.slice(end).trimStart()
      const audio = string ? OWN.test(string)
        : word && ((word === 'audio' || named.has(word)) && !before.endsWith('.') || word === 'audio-repl' || (/^Audio(Context)?$/.test(word) && /\bnew$/.test(before)) || (before.endsWith('.') && after.startsWith('(')))
      return audio ? [[at, end, 'audio']] : comment || punct ? [[at, end, 'quiet']] : []
    })
  },
  // a terminal's lines: a prompt, then a command (on to its next line after a \), what it prints, or a request said to
  // an agent (on to a blank line); in a command, audio run and the edit words after it, the \ receding
  sh: text => {
    const out = [], prompted = /^[$>] /m.test(text)
    let at = 0, was = 'cmd', cont = false, run = false
    for (const line of text.split('\n')) {
      const prompt = /^([$>]) /.exec(line)
      const kind = prompt ? (prompt[1] === '$' ? 'cmd' : 'ask') : !prompted || cont ? 'cmd' : was === 'ask' && line.trim() ? 'ask' : 'out'
      if (prompt) out.push([at, at + 1, 'quiet'])
      if (kind === 'out' && line.trim()) out.push([at + line.search(/\S/), at + line.length, 'quiet'])
      // (a command runs audio from its first line on, through the lines it is continued on)
      run = cont ? run : /(^|[\s"'])audio(\s|$)/.test(line)
      if (kind === 'cmd') for (const m of line.matchAll(/[^\s"']+/g)) {
        const w = m[0], start = at + m.index
        if (w === 'audio' || (run && VERBS.test(w))) out.push([start, start + w.length, 'audio'])
        else if (w === '\\') out.push([start, start + 1, 'quiet'])
      }
      cont = kind === 'cmd' && line.trimEnd().endsWith('\\')
      was = kind; at += line.length + 1
    }
    return out
  },
  // the editor's chain: its edits
  editor: text => [...text.matchAll(/\S+/g)].filter(m => VERBS.test(m[0])).map(m => [m.index, m.index + m[0].length, 'audio'])
}
const kindOf = code => { const pre = code.parentElement, says = pre.dataset.says ?? pre.closest('.demo')?.dataset.use; return says === 'editor' ? 'editor' : ['sh', 'mcp', 'app'].includes(says) ? 'sh' : 'js' }
if (window.CSS?.highlights && window.Highlight) import('https://esm.sh/lighthigh@1.0.1').then(({ default: highlight }) => {
  // (the inks the panels' own (home/index.css #code: the cyan and the third ink of the code's ground): a highlight's
  // var() reads them off the code it paints, in Chromium, Firefox and WebKit alike)
  const theme = { audio: 'var(--code-hot)', quiet: 'var(--code-quiet)' }
  for (const code of document.querySelectorAll(':is(#start, #uses) pre > code')) highlight(code, lex[kindOf(code)](code.textContent), { theme })
}).catch(() => {})
// (usage's code counted, nothing in it changed: a way's first panel the letters of its longest line, so a terminal's is
// as wide as that line on whole cells (home/index.css --chars); a file's code of two lines or more its numbers, one to a
// line, for the numbers' trial on the code's key to show beside it (home/variants/code-numbers.css), none on a
// terminal's)
for (const box of document.querySelectorAll('#start :is(pre, .run > .install)')) {
  const lines = box.textContent.split('\n'), code = box.querySelector(':scope > code')
  if (box.parentElement.matches('.run')) box.style.setProperty('--chars', Math.max(...lines.map(l => l.length)))
  if (code && lines.length > 1 && kindOf(code) === 'js') box.dataset.lines = lines.map((_, i) => i + 1).join('\n')
}
// (usage's tabs, where they are a row scrolled sideways: the one chosen, by a press or the keys, brought into sight in
// the row)
for (const way of document.querySelectorAll('#start .tabs input')) way.addEventListener('change', () => {
  const row = way.parentElement, tab = way.nextElementSibling, name = tab?.getClientRects().length ? tab : tab?.querySelector('h3')
  if (name && row.scrollWidth > row.clientWidth) name.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still() ? 'instant' : 'smooth' })
})

// Folds that open in their own time, the FAQ's questions (index.html .faq details): pressed, its room grows as it
// opens and is taken back as it shuts, its height running between the two (the site's short duration, its easing
// out); pressed again on the way, it turns round from where it stands. The sign turns at the press (home/index.css:
// .shutting while the room goes, the details open till it is gone). Still a details: the keys press it, the browser's
// search in the page opens it, with no script it opens as it does. Where motion is reduced, at once
const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

// The sheet on its dots (home/index.css, bar.css: the lattice): every room between blocks is whole cells, and each block
// whose height is its words' (WORDS: the blocks of words, the bands' heads, the rows that hold them) is padded at its
// foot to whole cells (--snap), so what stands under it, a rule, a band, a panel, the next words, stands on a dot row.
// Read as a block's size changes, by a ResizeObserver on its content box, which its padding is not in: the pad never
// changes what is watched, so a pass sets it and nothing comes back. A fold's words are padded at the press, before its
// room is measured, so the room grows to where it ends. With no script nothing is padded: the page whole, off its rows
const CELL = parseFloat(token('--dot')) || 16
const WORDS = [
  // the blocks of words, each clearing the dots under it (home/index.css, the same list)
  '.faq summary > span', '.faq details > p', '.eco .words', '.eco li[data-module]', '.eco .nothing', '.lab :is(h3, .when, .deck)',
  '.uses .say', '.uses .cases li > p', '.uses .refs', '.uses .words', '.utils .words > :is(h3, .asks)', '.utils .tiles .t-name', '.compare :is(.key, .from)',
  '.features li > div', '.numbers li > a', '.wild li > *',
  '.road :is(.stage, h3, li > p:last-child)', '.join .door',
  // and what holds words, padded the same: a part's band, usage's tabs and its code, an entry in the wild
  '.part > .wrap > .head:has(> h2)', '.uses label', '.uses pre', '.uses .run > .install', '.wild li'
].map(s => `.sheet ${s}`).join()
const pad = (el, tall) => {
  // (in 64ths of a pixel, the engines' own unit of layout, so no remainder runs on down the page)
  const was = parseFloat(el.style.getPropertyValue('--snap')) || 0, own = tall - was, want = Math.round((Math.ceil(own / CELL - .01) * CELL - own) * 64) / 64
  if (tall && Math.abs(want - was) > .01) el.style.setProperty('--snap', `${want}px`)
}
const lattice = new ResizeObserver(seen => { for (const e of seen) pad(e.target, e.borderBoxSize[0].blockSize) })
for (const el of document.querySelectorAll(WORDS)) lattice.observe(el)
const snap = root => { for (const el of root.querySelectorAll(WORDS)) pad(el, el.getBoundingClientRect().height) }

const settle = q => { q.run?.cancel(); q.run = null; q.classList.remove('shutting') }
const height = q => q.getBoundingClientRect().height
for (const q of document.querySelectorAll('.faq details')) q.querySelector(':scope > summary').addEventListener('click', e => {
  if (still()) return
  e.preventDefault()
  const from = height(q), opening = !q.open || q.classList.contains('shutting')
  settle(q)
  q.open = false
  const shut = height(q)
  q.open = true
  snap(q)
  q.classList.toggle('shutting', !opening)
  q.run = q.animate({ height: [`${from}px`, `${opening ? height(q) : shut}px`], overflow: ['clip', 'clip'] }, { duration: parseFloat(token('--dur-short')) || 240, easing: token('--ease-out') || 'ease-out' })
  q.run.onfinish = () => { q.run = null; if (!opening) q.open = false, q.classList.remove('shutting') }
})
// A module's packages, folded under its chevron (#modules .fold, a details that lays no box: its summary and its list
// are its row's), open the same way: pressed, the list's room grows under what the module does and is taken back as it
// shuts, the chevron turning at the press, a press on the way turning it round from where it stands. The row is whole
// cells shut and open (its list a cell a line), so the lattice lets it be while its room runs, where it would pad it a
// step at a time, and reads it again after
const settleFold = fold => { if (!fold.run) return; fold.run.cancel(); fold.run = null; fold.classList.remove('shutting'); lattice.observe(fold.closest('li')) }
for (const fold of document.querySelectorAll('#modules .fold')) fold.querySelector(':scope > summary').addEventListener('click', e => {
  if (still()) return
  e.preventDefault()
  const list = fold.querySelector(':scope > .kin'), li = fold.closest('li'), from = fold.open ? height(list) : 0, opening = !fold.open || fold.classList.contains('shutting')
  settleFold(fold)
  fold.open = true
  const whole = height(list)
  fold.classList.toggle('shutting', !opening)
  lattice.unobserve(li)
  fold.run = list.animate({ height: [`${from}px`, `${opening ? whole : 0}px`], overflow: ['clip', 'clip'] }, { duration: parseFloat(token('--dur-short')) || 240, easing: token('--ease-out') || 'ease-out' })
  fold.run.onfinish = () => { fold.run = null; if (!opening) fold.open = false, fold.classList.remove('shutting'); lattice.observe(li) }
})

// The articles by pages (index.html #lab; home/index.css .lab, .pager): as many to a page as the list says (--per-page:
// six, four on a phone), the last page what is left; its pages a press each at the head's side, before the way to all
// of them, the page in sight marked on its press (aria-current); the address untouched, the pages being a view of one
// list, which the lab's own page holds whole at one address. Every page laid in the same cells (--per-row across), a
// page out of sight inert and unseen in them, so the list stays a full page tall and nothing under it moves. A page
// changed by a press is said by a polite status line and the press keeps the focus: the next page is one more press
// away, and the list, named by the articles it shows, is the next thing read. Laid again where the width changes how
// many go to a page or a row, the first article in sight kept in sight. With no script every article shows, no pages
const shelf = $('#lab ol'), pager = $('#lab .pager')
if (shelf && pager) {
  const items = [...shelf.children], lab = shelf.closest('.lab'), pages = make('span', { className: 'pages' }), said = make('p', { className: 'vh' })
  said.setAttribute('role', 'status')
  pager.prepend(pages)
  lab.append(said)
  let size = 0, across = 0, shown = 0
  const show = (page, say) => {
    shown = page
    items.forEach((li, i) => { li.inert = Math.floor(i / size) !== page })
    for (const b of pages.children) if (+b.value === page) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current')
    const from = page * size + 1, to = Math.min(items.length, (page + 1) * size)
    shelf.setAttribute('aria-label', `${from === to ? `Article ${from}` : `Articles ${from} to ${to}`} of ${items.length}`)
    if (say) said.textContent = `Page ${page + 1} of ${pages.children.length}: ${from === to ? `article ${from}` : `articles ${from} to ${to}`} of ${items.length}`
  }
  const lay = () => {
    const cs = getComputedStyle(lab), per = parseInt(cs.getPropertyValue('--per-page')) || items.length, row = parseInt(cs.getPropertyValue('--per-row')) || 1
    if (per === size && row === across) return
    const first = shown * size, count = Math.ceil(items.length / per)
    size = per, across = row
    items.forEach((li, i) => { const at = i % size; li.dataset.row = Math.floor(at / across) + 1; li.style.gridArea = `${li.dataset.row} / ${at % across + 1}` })
    pages.replaceChildren(...count > 1 ? Array.from({ length: count }, (_, k) => make('button', { type: 'button', value: k }, [make('span', { className: 'vh', textContent: 'Page ' }), `${k + 1}`])) : [])
    show(Math.floor(first / size), false)
  }
  pages.addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.value !== shown) show(+b.value, true) })
  lay()
  new ResizeObserver(lay).observe(lab)
}

// The comparison's features unfolded, a row a group, a mark a feature: one stop for the keys among them all (the mark
// last reached), the arrows going from mark to mark as they stand: along a group's row and on into the next tool's,
// or to the same tool's row over or under, the mark nearest. A mark reached says what it is on a tag
// (home/index.css)
const groups = $('#compare .chart .feat')
groups?.addEventListener('keydown', e => {
  const at = e.target, by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key]
  if (!by || !at.matches('.sub .c .m')) return
  const cell = at.parentElement, row = cell.parentElement, rows = [...groups.querySelectorAll('.sub')], x = i => { const r = i.getBoundingClientRect(); return r.x + r.width / 2 }
  const along = e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? [...row.querySelectorAll(':scope > .c > .m')] : null
  const to = along ? along[along.indexOf(at) + by] : [...rows[rows.indexOf(row) + by]?.querySelectorAll(':scope > .c')[[...row.querySelectorAll(':scope > .c')].indexOf(cell)]?.children ?? []].reduce((near, i) => !near || Math.abs(x(i) - x(at)) < Math.abs(x(near) - x(at)) ? i : near, null)
  if (!to) return
  e.preventDefault()
  at.removeAttribute('tabindex')
  to.tabIndex = 0
  to.focus()
})

// The modules' floater (#modules .floater, a module's, written in the page hidden; its look home/index.css): what a
// module is, by the pointer as it moves over the module, as sprae's directives' preview is. The one of the module under
// the pointer shown, a fixed offset over the pointer and to its right, under it or to its left where the window has
// no room there, so never over the pointer nor past the window; it moves with the pointer, the next module's taking
// its place as the pointer crosses to it, and none once the pointer is off a module or the page scrolls under it. A
// module's link reached by the keys, its floater by the module, kept by it as the page scrolls. Where nothing hovers
// (a touch screen), none
const field = $('#modules .mods')
if (field && matchMedia('(hover: hover)').matches) {
  const OFF = 16, EDGE = 8
  let shown = null
  const place = (li, x, y) => {
    const floater = li?.querySelector(':scope > .floater') ?? null
    if (floater !== shown) { if (shown) shown.hidden = true; if (floater) floater.hidden = false; shown = floater }
    if (!floater) return
    const w = floater.offsetWidth, h = floater.offsetHeight
    const top = y - OFF - h >= EDGE ? y - OFF - h : Math.min(y + OFF, innerHeight - EDGE - h)
    const left = x + OFF + w <= innerWidth - EDGE ? x + OFF : Math.max(EDGE, x - OFF - w)
    floater.style.translate = `${Math.round(left)}px ${Math.round(top)}px`
  }
  // (a module is its link; a package under it, or the room between modules, none. The keys': the module whose link has
  // their focus, by its top left corner)
  const keyed = () => { const a = document.activeElement, r = a?.matches?.('li[data-module] > a:focus-visible') && field.contains(a) && a.getBoundingClientRect(); return r ? [a.parentElement, r.left, r.top] : [null] }
  field.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') place(e.target.closest('li[data-module] > a')?.parentElement, e.clientX, e.clientY) })
  field.addEventListener('pointerleave', () => place(...keyed()))
  addEventListener('scroll', () => place(...keyed()), { passive: true })
  field.addEventListener('focusin', () => place(...keyed()))
  field.addEventListener('focusout', e => { if (!field.contains(e.relatedTarget)) place(null) })
}

// The modules narrowed in place as the search in their head is typed into (each key, no page loaded; what is out
// hidden, home/index.css): a module kept whose name or what it does (its line and its floater's words) holds every
// word typed; else whose packages do, a package's name and what it does (its link's data-what) with its module's name,
// its fold opened and its tree narrowed to those alone; a category with none kept out of sight, and where nothing is
// kept a line says so. Cleared, every module and every package back, the folds the search opened shut again (one
// opened by a press left open). Enter, or the search's press, still goes to the catalogue at /package/?q= (the form's
// own, which is all there is with no script), the home's address left as it is
const search = $('#modules .head .find input'), nothing = $('#modules .nothing')
// The plugins, on the packages' own page (/package/?plugins, the menu's way to them: they have no page of their own
// yet): the packages whose manifest holds a processor (data-plugin, scripts/modules-page.mjs), the others taken out before anything reads the list, so the search, the folds and the counts are
// theirs; the page says so at its head and in its title, and the menu marks plugins, not packages
if (field && document.body.matches('.under') && new URLSearchParams(location.search).has('plugins')) {
  for (const li of field.querySelectorAll('li[data-module]:not([data-plugin])')) li.remove()
  for (const a of field.querySelectorAll('.kin a:not([data-plugin])')) a.closest('li').remove()
  for (const fold of field.querySelectorAll('.fold')) if (!fold.querySelector('.kin li')) fold.remove()
  let all = 0
  for (const c of field.querySelectorAll(':scope > .shelf')) {
    const n = c.querySelectorAll('li[data-module][data-own]').length + c.querySelectorAll('.kin li').length
    if (!n) { c.remove(); continue }
    all += n
    const count = c.querySelector('.words small'), name = c.querySelector('.words h3 a')
    if (count) count.firstChild.textContent = n
    if (name) name.href += '&plugins'
  }
  const title = $('#modules-title')
  if (title) title.firstChild.textContent = 'Plugins', title.querySelector('[data-modules]').textContent = all
  document.title = 'Plugins – audiojs'
  if (search) search.placeholder = 'Search the plugins', search.form.append(Object.assign(document.createElement('input'), { type: 'hidden', name: 'plugins' }))
  for (const a of document.querySelectorAll('.site-bar nav a')) a.getAttribute('href') === '/package/?plugins' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
}
if (search && field) {
  const modules = [...field.querySelectorAll('li[data-module]')].map(li => ({ li, fold: li.querySelector(':scope > .fold'), says: `${li.querySelector('.name').textContent} ${li.querySelector('.what')?.textContent ?? ''} ${li.querySelector('.floater p:not([class])')?.textContent ?? ''}`.toLowerCase(),
    kin: [...li.querySelectorAll('.kin li')].map(k => ({ k, says: `${k.textContent} ${k.querySelector('a').dataset.what} ${li.dataset.module}`.toLowerCase() })) }))
  const categories = [...field.querySelectorAll(':scope > .shelf')], opened = new Set()
  search.addEventListener('input', () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean), holds = s => words.every(w => s.includes(w))
    for (const m of modules) {
      const own = !words.length || holds(m.says), found = own ? [] : m.kin.filter(k => holds(k.says)), fold = m.fold
      m.li.hidden = !own && !found.length
      for (const k of m.kin) k.k.hidden = !own && !found.includes(k)
      if (fold && found.length && (!fold.open || fold.classList.contains('shutting'))) { settleFold(fold); fold.open = true; opened.add(fold) }
      else if (fold && !found.length && opened.delete(fold)) { settleFold(fold); fold.open = false }
    }
    for (const c of categories) c.hidden = !c.querySelector('li[data-module]:not([hidden])')
    nothing.hidden = !words.length || modules.some(m => !m.li.hidden)
  })
  // (on the modules' own page, /package/, the address says what is asked for: ?q= what was searched for, narrowed as
  // if typed in; ?tag= a category, the way a dossier or a category's name leads, brought to the window's top)
  const asked = new URLSearchParams(location.search), tag = asked.get('tag') && categories.find(c => c.dataset.category === asked.get('tag'))
  if (asked.get('q')) search.value = asked.get('q'), search.dispatchEvent(new Event('input'))
  if (tag && !field.closest('[hidden]')) tag.scrollIntoView()
}

// The tools' shelves, a row each scrolled sideways from the sheet's left edge to its right (home/index.css): where a
// row holds more than is in sight, a fade at the sheet's right edge says so (.more on its tray), gone at the row's end,
// and one at its left edge while the row is scrolled on (.less).
// Scrolled on, its tiles pass over the shelf's words (the owner, 18 Nov: "the rows would go to the very left, covering
// the category name (which fades out after the first tool overlapped on it)"): each block of them, the name and the
// searches, fades as the first tile comes over it and comes back as the row goes back, by where the row stands and
// nothing else, so a trackpad, a finger and the keys move it alike and it has no motion of its own, where motion is
// reduced too. It fades over the three cells the edge's fade is wide (--fade), from where the tile meets it; where the
// row's next snap comes sooner, those three cells end on that snap, beginning as much before the tile meets it, so
// that wherever the row comes to rest (a snap) a block is whole or gone. Faded at all it takes no pointer and no focus (inert). Where the words stand over the row
// (narrower than 1100 px) nothing fades. The keys move the row by the focus, the row following the tile focused. No
// drag: it would fight the tiles' links
{
  const rows = [...document.querySelectorAll('#tools .shelf')].map(s => ({ tray: s.querySelector('.tray'), row: s.querySelector('.tiles'), blocks: [...s.querySelectorAll('.words > *')].map(el => ({ el })) })).filter(s => s.row)
  // (how far the row goes before its first tile, at rest on the tray's left edge, meets each block's right edge, the
  // snaps a tile apart, before and after that, and so where the block's fade begins and how long it runs; read again
  // as the part's size changes)
  const measure = s => {
    const t = s.tray.getBoundingClientRect(), [a, b] = s.row.children, step = a && b ? b.getBoundingClientRect().left - a.getBoundingClientRect().left : 0
    const fade = parseFloat(getComputedStyle(s.tray).getPropertyValue('--fade')) || 3 * CELL
    for (const k of s.blocks) {
      const w = k.el.getBoundingClientRect(), meets = Math.max(0, t.left - w.right)
      k.from = null
      if (!(step > 0 && w.right <= t.left + .5 && w.top < t.bottom && w.bottom > t.top)) continue
      const before = Math.floor(meets / step) * step, gone = Math.min(meets + fade, before + step)
      k.from = Math.max(before, gone - fade), k.over = Math.max(1, gone - k.from)
    }
  }
  const seen = s => {
    const { tray, row } = s, over = row.scrollWidth - row.clientWidth, at = row.scrollLeft
    tray.classList.toggle('more', over > 1 && at < over - 1)
    tray.classList.toggle('less', at > 1)
    for (const k of s.blocks) {
      const under = k.from == null ? 0 : Math.min(1, Math.max(0, (at - k.from) / k.over))
      if (under) k.el.style.setProperty('--under', under.toFixed(3)); else k.el.style.removeProperty('--under')
      if (k.el.inert !== under > 0) k.el.inert = under > 0
    }
  }
  for (const s of rows) {
    s.row.addEventListener('scroll', () => seen(s), { passive: true })
    measure(s), seen(s)
  }
  if (rows.length) {
    const again = new ResizeObserver(() => rows.forEach(s => (measure(s), seen(s))))
    again.observe(document.querySelector('#tools'))
    for (const s of rows) for (const k of s.blocks) again.observe(k.el)
  }
}

// The cases and the opening's editor, one sound (the owner, 21 Nov: "the code reflects what's there in the hero example,
// - adding code ops adds them in the hero and vice-versa. Next, we can switch the example to next one"): the script of
// the case in sight is the editor's, <audio-repl>, a sound to the page as audio's <audio-sound> is (its parts under the
// code name it, index.html). An edit made in the editor is written in the case's code; what is typed in the code is
// the editor's a moment after the last key; a case chosen, its script as it was left is the editor's. Each case keeps
// its own script. With no script the cases read as written, and the editor opens on the first
// A case's second lines, the tools it does the work of and its recording's credit, said again in one sign's tooltip, an
// (i) after its name (the owner, 22 Nov: "secondary description of example (like matchering etc - this can go in (i)
// icon tooltip)"): in sight only where the cases stand in the opening (home/variants/uses-hero.css), which hides the
// two lines; the lines stay the page's own words, read here
for (const what of document.querySelectorAll('#uses .scene .what')) {
  const said = [what.querySelector('.like'), what.querySelector('.heard')].map(e => e?.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean)
  if (!said.length) continue
  const info = Object.assign(document.createElement('button'), { type: 'button', className: 'info', title: said.join('\n'), ariaLabel: `About this case: ${said.join('. ')}` })
  info.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-info"/></svg>'
  what.querySelector('h3').after(info)
}
{ const sound = document.querySelector('#sound'), scenes = document.querySelector('#uses .scenes')
  if (sound && scenes) {
    const codes = [...scenes.querySelectorAll('.scene')].map(sc => sc.querySelector('audio-code'))
    const picks = [...scenes.querySelectorAll('.cases > input')]
    const shown = () => codes[picks.findIndex(i => i.checked)]
    let soon = 0
    sound.addEventListener('input', () => { const c = shown(); if (c && c.value != null && c.value !== sound.code) c.value = sound.code })
    scenes.addEventListener('input', e => { if (e.target !== shown()) return; clearTimeout(soon); soon = setTimeout(() => { sound.code = e.target.value }, 300) })
    for (const pick of picks) pick.addEventListener('change', () => { clearTimeout(soon); const c = shown(); if (c?.value != null) sound.code = c.value })
  } }

// The numbers that age (#numbers): the years, counted from the day written by them (data-since) to today; the stars,
// asked of GitHub once the numbers are in sight (one request a visit: the organisation's public repositories, their
// stars added), the figure the build wrote standing till it answers and where it does not (the owner, 21 Nov: "2.5k
// stars - maybe, if live-updated")
{ const since = document.querySelector('#numbers [data-since]'), stars = document.querySelector('#numbers [data-stars]')
  if (since) { const from = new Date(`${since.dataset.since}T00:00Z`), now = new Date(), n = now.getUTCFullYear() - from.getUTCFullYear() - (now.getUTCMonth() < from.getUTCMonth() || now.getUTCMonth() === from.getUTCMonth() && now.getUTCDate() < from.getUTCDate() ? 1 : 0); if (n > 0) since.querySelector('b').textContent = n }
  if (stars) {
    const write = ({ stars: n, repos }) => {
      stars.querySelector('b').textContent = n < 1000 ? n : `${(n / 1000).toFixed(1)}k`
      stars.querySelector('.whole').textContent = `${repos} repositories`
      const tip = `${n.toLocaleString('en-US')} stars over ${repos} repositories\nnow, as GitHub says`
      stars.hasAttribute('title') ? stars.title = tip : stars.dataset.popoffTitle = tip
    }
    const seen = new IntersectionObserver(async entries => {
      if (!entries.some(e => e.isIntersecting)) return
      seen.disconnect()
      try {
        const kept = JSON.parse(sessionStorage.getItem('audiojs-stars') ?? 'null')
        const got = kept ?? await fetch('https://api.github.com/orgs/audiojs/repos?per_page=100&type=public', { headers: { accept: 'application/vnd.github+json' } }).then(r => r.ok ? r.json() : null).then(list => Array.isArray(list) && list.length ? { stars: list.reduce((n, r) => n + (r.stargazers_count ?? 0), 0), repos: list.length } : null)
        if (!got) return
        if (!kept) sessionStorage.setItem('audiojs-stars', JSON.stringify(got))
        write(got)
      } catch {}
    })
    seen.observe(stars)
  } }

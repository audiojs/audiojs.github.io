// The tools' pictures' workshop: every drawing of each tool, by hand and time, side by side, to compare and to pick
// one a tool.
//
//   hands.js   the hands, oldest first: a snapshot each (hands/<id>.js, its drawings by the tool's slug, and the
//              stylesheets of its time) or a file of the site read live as it stands (the pictures now, the icons)
//   hands/     the snapshots, copied from where they were recovered (each file says where at its head)
//
// To add a hand, or a candidate drawing for one tool: write hands/<id>.js,
//     export default { 'tuner': { viewBox: '0 0 200 120', svg: '<path class="br" d="…"/>' } }
// (one tool or many), put a stylesheet beside it if it needs its own, and add its line to hands.js, e.g.
//     { id: 'tuner-b', hand: 'wordless', when: '2026-11-17 10:00', css: ['/home/pictures/app.css'], set: 'app', src: 'hands/tuner-b.js' }
// A drawing equal to one already shown in the same hand (the same box, the same SVG but for spacing) is shown once, as
// standing from the first time to the last, in the stylesheet of the last.
import HANDS from './hands.js'

const $ = (s, el = document) => el.querySelector(s)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const norm = s => s.replace(/\s+/g, ' ').trim()
// what this browser keeps: the picks, the size, the hands hidden (none of it needed: the page works without)
const store = {
  get: (k, d) => { try { const v = localStorage.getItem('pictures-workshop:' + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set: (k, v) => { try { localStorage.setItem('pictures-workshop:' + k, JSON.stringify(v)) } catch {} }
}
const warn = msg => { const w = $('#warn'); w.hidden = false; w.textContent = (w.textContent ? w.textContent + ' ' : '') + msg }

// The tools by shelf: read off the home's tools part (scripts/util-pages.mjs writes it from SHELVES: the shelves'
// index, then the sheet, each tile naming its shelf), else as they stood on 16 Nov
const STOOD = [['Convert', [['convert-audio', 'Audio converter'], ['extract-audio', 'Extract audio from video'], ['video-audio', 'Remove or replace video audio'], ['midi-to-mp3', 'MIDI to MP3'], ['audio-to-midi', 'Audio to MIDI converter']]], ['Analyze', [['loudness', 'Loudness meter and normalizer'], ['lossless-check', 'Lossless audio checker'], ['key-bpm', 'Key and BPM finder'], ['tuner', 'Tuner'], ['spectrogram', 'Spectrogram'], ['measure', 'Room and speaker measurement'], ['latency', 'Audio latency test'], ['transcribe', 'Transcribe audio to text and subtitles']]], ['Edit', [['denoise', 'Noise remover'], ['dewow', 'Wow and flutter fixer'], ['pitch-tempo', 'Pitch and tempo changer'], ['desilence', 'Remove silence from audio'], ['vocal-remover', 'Vocal remover'], ['stem-splitter', 'Stem splitter'], ['prosody', 'Speech prosody editor']]], ['Make', [['metronome', 'Metronome'], ['recorder', 'Audio recorder'], ['tone-generator', 'Tone generator']]]]
const shelves = async () => {
  try {
    const doc = new DOMParser().parseFromString(await (await fetch('/', { cache: 'no-store' })).text(), 'text/html')
    const rows = [...doc.querySelectorAll('#tools .shelves h3 a')].map(h => [h.textContent.trim(),
      [...doc.querySelectorAll(`#tools .tiles li[data-shelf="${h.getAttribute('href').split('#')[1]}"] a[href^="/util/"]`)].map(a => [a.getAttribute('href').split('/')[2], a.querySelector('.t-name')?.textContent.trim()])])
    if (rows.length && rows.every(([n, ts]) => n && ts.length && ts.every(([s, t]) => s && t))) return rows
  } catch {}
  warn('The home\'s tools part could not be read; the tools are listed as they stood on 16 Nov.')
  return STOOD
}

// A stylesheet as a cell takes it: hover, focus or the cell's .go starts what moves (the cell is the button, not the
// link inside it), and what a narrow window changed changes in a narrow cell
const rewrite = css => css.replaceAll(':is(:hover, :focus-visible)', ':is(:hover, :focus-visible, .go)')
  .replace(/@media \(max-width: 720px\)/g, '@container pic (max-width: 230px)')
const BASE = `:host { display: block; }
.utils { container: pic / inline-size; }
a { display: block; color: var(--on-leaf); text-decoration: none; outline: none; }
a > svg { display: block; width: 100%; height: auto; overflow: visible; pointer-events: none; }
.icons { display: flex; align-items: flex-end; gap: 12%; }
.icons .big { width: 44%; height: auto; }
.icons .real { flex: none; width: 32px; height: 32px; }`
const sheet = (text) => { const s = new CSSStyleSheet(); s.replaceSync(text); return s }
const base = sheet(BASE)
const sheets = new Map()
const load = url => sheets.get(url) ?? sheets.set(url, fetch(url, { cache: 'no-store' }).then(r => { if (!r.ok) throw Error(`${url}: ${r.status}`); return r.text() }).then(t => sheet(rewrite(t)))).get(url)

// an <svg …>…</svg>'s box and inside
const inner = s => { const m = s?.match(/^<svg[^>]*?viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>$/); return m && { viewBox: m[1], svg: m[2] } }
const READ = {
  pictures: m => m.default.pictures,
  // the icons by their slug; a slug with none drawn gets the plain wave (the tone generator's own), so it is left out
  icons: (m, slugs) => { const none = m.icon('\0'); return Object.fromEntries(slugs.map(s => [s, m.icon(s)]).filter(([s, v]) => v !== none || s === 'tone-generator').map(([s, v]) => [s, inner(v)])) }
}
// the home's own rule over the live pictures (the device's cast), read off its stylesheet; as strong as the set's own
// rules and after them, as the home's is
const homeRule = async () => { try { const css = await (await fetch('/home/index.css', { cache: 'no-store' })).text(); const m = css.match(/\.utils \.tiles \.pic \{([^}]*)\}/); return m ? sheet(`[data-pics] .pic {${m[1]}}`) : null } catch { return null } }

// a drawing in a shadow root of its own, with its hand's stylesheets
const art = (h, { viewBox, svg }) => {
  const el = document.createElement('span'); el.className = 'art'
  const root = el.attachShadow({ mode: 'open' })
  root.adoptedStyleSheets = h.sheets
  root.innerHTML = h.kind === 'icon'
    ? `<div class="utils"><a><span class="icons"><svg class="icon big" viewBox="${esc(viewBox)}" aria-hidden="true">${svg}</svg><svg class="icon real" viewBox="${esc(viewBox)}" aria-hidden="true">${svg}</svg></span></a></div>`
    : `<div class="utils"${h.set ? ` data-pics="${esc(h.set)}"` : ''}><a><svg class="${esc(h.svg || 'pic')}" viewBox="${esc(viewBox)}" aria-hidden="true">${svg}</svg></a></div>`
  return el
}

// "2026-11-15 14:44" as "15 Nov 14:44"
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const day = w => w === 'now' ? 'now' : `${+w.slice(8, 10)} ${MONTHS[+w.slice(5, 7) - 1]} ${w.slice(11, 16)}`

const main = async () => {
  const rows = await shelves(), slugs = rows.flatMap(([, ts]) => ts.map(([s]) => s))
  const hands = [...HANDS].sort((a, b) => (a.when === 'now') - (b.when === 'now') || (a.when < b.when ? -1 : a.when > b.when ? 1 : 0))
  const cast = await homeRule()
  // each hand's drawings and stylesheets; a hand that fails to load is said so and left out
  await Promise.all(hands.map(async h => {
    try {
      const m = await import(h.live ? `${h.live}?t=${Date.now()}` : `./${h.src}`)
      h.pictures = h.live ? READ[h.read](m, slugs) : m.default
      h.lattice = m.lattice
      h.sheets = [base, ...await Promise.all(h.css.map(load)), ...(h.home && cast ? [cast] : [])]
    } catch (e) { h.pictures = {}; warn(`${h.id} did not load: ${e.message}.`) }
  }))
  // a tool's drawings, each once: the snapshots it stood in, in time
  const drawn = new Map(slugs.map(s => [s, []]))
  for (const h of hands) for (const [slug, p] of Object.entries(h.pictures)) {
    const list = drawn.get(slug); if (!list || !p) continue
    const key = `${h.hand}|${p.viewBox}|${norm(p.svg)}`, d = list.find(d => d.key === key)
    d ? d.in.push(h) : list.push({ key, hand: h.hand, in: [h], pic: p })
  }
  const picks = store.get('picks', {})
  const handNames = [...new Set(hands.map(h => h.hand))]
  const hidden = new Set(store.get('hidden', []).filter(n => handNames.includes(n)))

  // when it stood: from, and to (its time alone where it is the same day); the tag of the last snapshot it is in
  const label = d => {
    const a = d.in[0].when, z = d.in.at(-1).when, tag = d.in.at(-1).tag ? `, ${d.in.at(-1).tag}` : ''
    return (a === z ? day(a) : `${day(a)} to ${a.slice(0, 10) === z.slice(0, 10) ? z.slice(11, 16) : day(z)}`) + tag
  }
  const line = (slug, d) => `${slug}: ${d.hand}, ${label(d)} [${d.in[0].id}]`

  // a cell: the drawing as it last stood, in a shadow root with its stylesheets, over what it is
  const cell = (slug, d) => {
    const h = d.in.at(-1), b = document.createElement('button')
    b.type = 'button'; b.className = 'cell'; b.dataset.id = d.in[0].id; b.dataset.hand = d.hand
    b.setAttribute('aria-pressed', String(picks[slug] === d.in[0].id)); b.hidden = hidden.has(d.hand)
    b.title = d.in.map(h => `${h.id}: ${h.note || ''}`).join('\n')
    const a = art(h, d.pic), root = a.shadowRoot
    const cap = document.createElement('span'); cap.className = 'cap'
    cap.innerHTML = `<b>${esc(d.hand)}</b><span>${esc(label(d))}</span><code>${esc(d.in[0].id)}</code><span class="tag">Picked</span>`
    b.append(a, cap)
    // what moves, moves while the cell is pointed at or reached by the keys
    const go = on => root.querySelector('a').classList.toggle('go', on)
    b.addEventListener('pointerenter', () => go(true)); b.addEventListener('pointerleave', () => go(document.activeElement === b && b.matches(':focus-visible')))
    b.addEventListener('focus', () => go(b.matches(':focus-visible'))); b.addEventListener('blur', () => go(false))
    b.addEventListener('click', () => { picks[slug] === d.in[0].id ? delete picks[slug] : picks[slug] = d.in[0].id; store.set('picks', picks); show() })
    return b
  }

  const tools = $('#tools'), name = new Map(rows.flatMap(([, ts]) => ts))
  tools.replaceChildren(...rows.flatMap(([shelf, ts]) => {
    const h2 = document.createElement('h2'); h2.textContent = shelf
    return [h2, ...ts.map(([slug, title]) => {
      const sec = document.createElement('section'); sec.className = 'tool'; sec.id = slug; sec.setAttribute('aria-labelledby', `t-${slug}`)
      sec.innerHTML = `<header><h3 id="t-${esc(slug)}">${esc(title)}</h3><code>${esc(slug)}</code><p class="state"></p></header><div class="strip" role="group" aria-label="${esc(title)}: its drawings"></div>`
      $('.strip', sec).append(...drawn.get(slug).map(d => cell(slug, d)))
      return sec
    })]
  }))

  // the picks, said on each tool and counted at the top
  const all = slugs.filter(s => drawn.get(s).length)
  const show = () => {
    for (const slug of slugs) {
      const sec = document.getElementById(slug), d = drawn.get(slug).find(d => d.in[0].id === picks[slug])
      for (const c of sec.querySelectorAll('.cell')) c.setAttribute('aria-pressed', String(c.dataset.id === picks[slug]))
      $('.state', sec).innerHTML = d ? `Picked: <b>${esc(d.hand)}</b>, ${esc(label(d))}` : `${drawn.get(slug).length} drawings, none picked`
    }
    $('#count').textContent = `Picked ${all.filter(s => drawn.get(s).some(d => d.in[0].id === picks[s])).length} of ${all.length}`
  }
  show()

  // the hands, each shown or not
  $('#hands').append(...handNames.map(n => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', String(!hidden.has(n)))
    b.addEventListener('click', () => {
      hidden.has(n) ? hidden.delete(n) : hidden.add(n); store.set('hidden', [...hidden]); b.setAttribute('aria-pressed', String(!hidden.has(n)))
      for (const c of document.querySelectorAll(`.cell[data-hand="${CSS.escape(n)}"]`)) c.hidden = hidden.has(n)
    })
    return b
  }))

  // copy: a line a tool picked, slug: hand, when [id]
  const said = text => { $('#said').textContent = text; clearTimeout(said.t); said.t = setTimeout(() => $('#said').textContent = '', 3000) }
  $('#copy').addEventListener('click', async () => {
    const text = slugs.map(s => [s, drawn.get(s).find(d => d.in[0].id === picks[s])]).filter(([, d]) => d).map(([s, d]) => line(s, d)).join('\n')
    if (!text) return said('Nothing picked yet')
    try { await navigator.clipboard.writeText(text + '\n'); said(`Copied ${text.split('\n').length} lines`) }
    catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); said(ok ? 'Copied' : 'Could not copy') }
  })
  $('#reset').addEventListener('click', () => {
    if (!Object.keys(picks).length || !confirm('Clear every pick?')) return
    for (const k of Object.keys(picks)) delete picks[k]
    store.set('picks', picks); show(); said('Picks cleared')
  })

  // where each hand comes from
  $('#sources').append(...hands.flatMap(h => {
    const dt = document.createElement('dt'), dd = document.createElement('dd')
    dt.textContent = h.id; dd.textContent = `${h.hand}, ${day(h.when)}: ${h.note || ''}`
    return [dt, dd]
  }))

  // The sheet: one hand that draws every tool, each picture as many tracks wide as its size says (a track half a
  // column of the home's four) and drawn at the hand's one scale (workshop.css), else all one size, two tracks;
  // packed densely on rows of 4 px, each as many rows as it is tall (measured, so a name that wraps is counted)
  const whole = hands.filter(h => slugs.every(s => h.pictures[s]))
  // (a sheet out of sight has no height: its pieces are measured when it is shown)
  const fit = new ResizeObserver(es => {
    for (const { target: f } of es) {
      const hgt = f.getBoundingClientRect().height
      if (hgt) f.style.gridRowEnd = `span ${Math.ceil(hgt / parseFloat(getComputedStyle(f.parentNode).gridAutoRows))}`
    }
  })
  // A hand drawn as tiles of one squared paper (its module exports `lattice`, each picture its `span` in tracks): the
  // tiles on the page's dark, every one on the lattice (workshop.css), packed densely, in the shelves' order or the
  // nearest to it that closes flush at every width the sheet takes (flush()); the tool's name inside its tile, at its
  // foot
  // (a hand whose lattice keeps room for the name under a tile, `name` cells, is laid as the home lays it: a sheet
  // each shelf, its name at the left, the tools in the order the home's part has them, each name under its tile)
  const bagOf = (h, order) => {
    const bag = document.createElement('div'), { track: [tw, th], gap, name: room = 0 } = h.lattice, name = new Map(rows.flatMap(([, ts]) => ts))
    bag.className = `bag lattice${room ? ' named' : ''}`; bag.style.cssText = `--tw: ${tw}; --th: ${th}; --tg: ${gap}; --tn: ${room}`
    bag.append(...order.map(slug => {
      const p = h.pictures[slug], f = document.createElement('figure'), cap = document.createElement('figcaption')
      f.className = 'tile'; f.dataset.slug = slug; f.style.cssText = `--sx: ${p.span[0]}; --sy: ${p.span[1]}`
      cap.textContent = name.get(slug); f.append(art(h, p), cap)
      return f
    }))
    return bag
  }
  const tiles = h => {
    if (!h.lattice.name) return bagOf(h, flush(slugs, s => h.pictures[s].span))
    const all = document.createElement('div'); all.className = 'shelved'
    all.append(...rows.map(([shelf, ts]) => {
      const row = document.createElement('div'), head = document.createElement('h3'), tray = document.createElement('div')
      row.className = 'shelf'; head.textContent = shelf.toLowerCase(); tray.className = 'tray'; tray.append(bagOf(h, ts.map(([s]) => s)))
      row.append(head, tray)
      return row
    }))
    return all
  }
  const lay = id => {
    const h = whole.find(h => h.id === id) ?? whole.find(h => h.id === 'silhouette') ?? whole.at(-1)
    if (!h) return $('#sheet').replaceChildren('No hand draws every tool yet.')
    const lattice = !!h.lattice && slugs.every(s => h.pictures[s].span)
    $('#sheet').classList.toggle('dark', lattice)
    // (a hand of devices, one size: laid as the home lays it, a shelf a row, its tools three across, names under)
    if (h.devices) {
      const all = document.createElement('div'), name = new Map(rows.flatMap(([, ts]) => ts)); all.className = 'shelved devices'
      all.append(...rows.map(([shelf, ts]) => {
        const row = document.createElement('div'), head = document.createElement('h3'), bag = document.createElement('div')
        row.className = 'shelf'; head.textContent = shelf.toLowerCase(); bag.className = 'tray bag devices'
        bag.append(...ts.map(([slug]) => { const f = document.createElement('figure'), cap = document.createElement('figcaption'); f.className = 'device'; f.dataset.slug = slug; cap.textContent = name.get(slug); f.append(art(h, h.pictures[slug]), cap); return f }))
        row.append(head, bag)
        return row
      }))
      fit.disconnect(); $('#sheet').replaceChildren(all)
      for (const b of $('#sheet-of').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.hand === h.id))
      sheetHand = h.id; address()
      return
    }
    if (lattice) {
      fit.disconnect(); $('#sheet').replaceChildren(tiles(h))
      for (const b of $('#sheet-of').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.hand === h.id))
      sheetHand = h.id; address()
      return
    }
    const sized = slugs.every(s => SIZE[h.pictures[s].size])
    const box = s => h.pictures[s].viewBox.split(/[\s,]+/).map(Number)
    const piece = ([slug, title]) => {
      const p = h.pictures[slug], f = document.createElement('figure'), cap = document.createElement('figcaption')
      f.className = `piece ${sized ? p.size : 'm fill'}`; f.dataset.slug = slug
      if (sized) f.style.setProperty('--vw', box(slug)[2])
      cap.textContent = title; f.append(cap, art(h, p))
      return f
    }
    // one bag, not a shelf each (a shelf's last row is left half empty), the largest first: what is smaller fills
    // the holes beside it (the shelves' order packed it 10 to 17% taller, a row of one at its foot)
    const tools = rows.flatMap(([, ts]) => ts), area = s => box(s)[2] * box(s)[3]
    if (sized) tools.sort(([a], [b]) => SIZE[h.pictures[b].size] - SIZE[h.pictures[a].size] || area(b) - area(a))
    const bag = document.createElement('div'); bag.className = 'bag'; bag.append(...tools.map(piece))
    fit.disconnect(); $('#sheet').replaceChildren(bag)
    for (const f of bag.children) fit.observe(f)
    for (const b of $('#sheet-of').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.hand === h.id))
    sheetHand = h.id; address()
  }
  $('#sheet-of').append(...whole.map(h => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.hand = h.id; b.textContent = h.id
    b.title = `${h.hand}, ${day(h.when)}: ${h.note || ''}`
    b.addEventListener('click', () => { lay(h.id); store.set('sheet', h.id) })
    return b
  }))
  lay(sheetHand)
  document.body.dataset.ready = ''
}

// the sizes a hand may give its pictures, in tracks of the sheet
const SIZE = { s: 1, m: 2, l: 3, xl: 4 }

// Tiles packed as the grid packs them densely (each at the first place, row by row, where it fits): how many cells a
// sheet of so many tracks leaves empty. The tracks the sheet takes: 8, 6 narrower, 4 on a phone (workshop.css)
const TRACKS = [8, 6, 4]
const holes = (order, span, cols) => {
  const grid = [], free = (r, c, w, h) => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (grid[y]?.[x]) return false; return true }
  let area = 0
  for (const s of order) {
    const [w, h] = span(s); area += w * h
    if (w > cols) return Infinity
    for (let r = 0, done = false; !done; r++) for (let c = 0; c <= cols - w && !done; c++) if (free(r, c, w, h)) { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) (grid[y] ??= [])[x] = 1; done = true }
  }
  return grid.length * cols - area
}
// the order given, else the nearest to it (one tile moved, the least far) that leaves no hole at any of those widths
const flush = (order, span) => {
  const ok = o => TRACKS.every(t => !holes(o, span, t)), far = o => o.reduce((a, s, i) => a + Math.abs(i - order.indexOf(s)), 0)
  if (ok(order)) return order
  let best = null
  for (let a = 0; a < order.length; a++) for (let b = 0; b < order.length; b++) {
    const o = [...order]; o.splice(b, 0, ...o.splice(a, 1))
    if (ok(o) && (!best || far(o) < far(best))) best = o
  }
  return best ?? order
}

// the view, rows or the sheet, and the hand the sheet lays out: in the address (so a view can be sent), else as
// this browser last had them
const asked = new URLSearchParams(location.search)
let sheetHand = asked.get('hand') ?? store.get('sheet', 'silhouette')
const address = () => {
  const q = new URLSearchParams(location.search)
  if (document.body.dataset.view === 'sheet') { q.set('view', 'sheet'); q.set('hand', sheetHand) } else { q.delete('view'); q.delete('hand') }
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname)
}
const view = v => {
  document.body.dataset.view = v
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', String(b.dataset.view === v))
  address()
}
view(asked.get('view') === 'sheet' || (!asked.has('view') && store.get('view', 'rows') === 'sheet') ? 'sheet' : 'rows')
for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => { view(b.dataset.view); store.set('view', b.dataset.view) })

// the size: a tile's on the home's wide screen, or a phone's
const size = w => {
  document.body.dataset.size = w
  for (const b of document.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', String(b.dataset.size === String(w)))
}
size(store.get('size', innerWidth <= 720 ? 165 : 288))
for (const b of document.querySelectorAll('[data-size]')) b.addEventListener('click', () => { size(+b.dataset.size); store.set('size', +b.dataset.size) })

main().catch(e => warn(`The workshop did not load: ${e.message}`))

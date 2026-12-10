// The home's own few lines; its instrument is the playground, embedded (/audio/app/embed.js), whose mark events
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

// The foot's figure (index.html .foot .tape; home/index.css): the tape box's, two rows of the site's pulses, one in
// each 8 px as every stripe's, the lower row the upper's inverse, a sine running along them. A row its pulses, an
// element each, as many as the block's width holds, each saying where along the row it stands (--p, as a link's
// stripe's ticks do, bar.js): the stylesheet runs them; laid again where the block holds another number of them
const tape = $('.foot .tape')
const STEP = PITCH
// How many rows the block says (--rows, home/index.css: two, the owner's choice of 4 Dec), each the inverse of the one over it
// (.back, every second), its place and its height whole pixels so no seam shows between two. Under the pointer the
// block says where it is, along and down (--mx, --my, a frame at the most), and the stylesheet thickens the pulses
// near it ("They can also react to mouse movements"); gone as it leaves
const reel = () => { const n = Math.ceil(tape.clientWidth / STEP), rows = Math.max(1, Math.round(+getComputedStyle(tape).getPropertyValue('--rows')) || 2), h = tape.clientHeight
  if (!n || !h) return
  if (tape.dataset.pulses !== `${n} ${rows}`) { tape.dataset.pulses = `${n} ${rows}`
    for (const old of tape.querySelectorAll('.pulses')) old.remove()
    const cells = Array.from({ length: n }, (_, i) => `<i style="--p:${+((i + .5) / n).toFixed(3)}"></i>`).join('')
    tape.prepend(...Array.from({ length: rows }, (_, r) => Object.assign(document.createElement('span'), { className: r % 2 ? 'pulses back' : 'pulses', ariaHidden: 'true', innerHTML: cells }))) }
  tape.querySelectorAll('.pulses').forEach((row, r) => { const top = Math.round(r * h / rows)
    row.style.cssText = `top:${top}px;height:${Math.round((r + 1) * h / rows) - top}px;--r:${r};--q:${+((r + .5) / rows).toFixed(3)}` }) }
if (tape) { new ResizeObserver(reel).observe(tape)
  let at = null, due = 0
  const say = () => { due = 0; if (!at) return tape.style.removeProperty('--mx'), tape.style.removeProperty('--my')
    const box = tape.getBoundingClientRect(); tape.style.setProperty('--mx', ((at.clientX - box.left) / box.width).toFixed(3)); tape.style.setProperty('--my', ((at.clientY - box.top) / box.height).toFixed(3)) }
  const heard = e => { at = e.type === 'pointerleave' || e.type === 'pointercancel' ? null : e; due ||= requestAnimationFrame(say) }
  for (const type of ['pointermove', 'pointerleave', 'pointercancel']) tape.addEventListener(type, heard) }

// A way down the page, the menu's or a link's in it: scrolled to, not jumped to. The page says so only while one is
// taken (home/index.css html.glide), so what a script scrolls stays at once
for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener('click', () => {
  const root = document.documentElement, done = () => root.classList.remove('glide')
  root.classList.add('glide')
  addEventListener('scrollend', done, { once: true })
  setTimeout(done, 1500)
})

// (a question the address names is open: the note's way to an answer of the FAQ, a link to one from elsewhere)
const named = () => { const q = document.getElementById(location.hash.slice(1)); if (q?.matches('details')) q.open = true }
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

// What audiojs does, the opening's sentence: each word of it, pointed at or focused, a line or two on what is there,
// over the word, its tip pointing down at it (popoff's hover card, set as its tooltips are: the word names its own by
// interestfor). The lines are written in the page (index.html .does), main facts with their links (the owner, 19 Nov:
// "Tooltips are too heavy there now, must be simpler ... a 1-2 line phrase with links"). A word pressed acts on the
// opening's editor, below
const slogan = $('#slogan')
const make = (tag, props, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e }
popoff.then(start => { if (start && slogan) start(slogan, { delay: 150, hide: 250, tips: false }) })
// (a word's card clear of the sentence: popoff places it by its word, over it or, with no room there, under it, and
// by a word of one line that is over the words of the line before or after, which then cannot be read nor reached;
// more so since the sentence runs to three lines in one column, and on the header's line, a wide window's, has no
// room over it at all. So a card stands over the sentence's first line where there is room, else under its last,
// its tip turned to match: moved there once popoff has placed it, not shown till then)
if (slogan) {
  const lead = slogan.querySelector('.lead'), GAP = 8, EDGE = 8
  slogan.addEventListener('beforetoggle', e => { if (e.newState === 'open' && e.target.matches?.('.does')) e.target.style.translate = '', e.target.style.visibility = 'hidden' }, true)
  slogan.addEventListener('toggle', e => { const card = e.target; if (e.newState !== 'open' || !card.matches?.('.does')) return
    requestAnimationFrame(() => { const c = card.getBoundingClientRect(), l = lead.getBoundingClientRect(), over = l.top - GAP - c.height >= EDGE
      card.style.translate = `0 ${Math.round((over ? l.top - GAP - c.height : l.bottom + GAP) - c.top)}px`, card.dataset.side = over ? 'top' : 'bottom', card.style.visibility = '' }) }, true)
}
// The sentence's words act on the opening's editor, on the sound that is open, whatever it is (the owner, 4 Dec: "I
// think we should have kept actions for decode (open file), analyse (info window), edit (select main ops), play
// (play/stop), process (main effects/filters selector?), master (automastering), restore (autoenhancement - maybe
// call it enhance then?), deslop (autodeslop), more - selector of everything else"; they were there from 26 Nov to 1
// Dec, then cards alone: "I don't think we need actions by clicking on them"). A word pressed (data-act): decode
// asks for a file of the reader's own and opens it; analyze measures the sound and shows it all on a sheet over the
// page (home/measure.js, loaded at the press); play plays, or stops; more opens the editor's own list of every edit,
// by kind and by search (its Edit… button, pressed in its frame, which is this origin's: audio's app/index.html
// .chain-add). A word with a call (data-apply: master, enhance, deslop) has it written into the editor's script, after
// what is on its sound and before where it is saved, one step of its history: the editor's own way of an edit from
// the page, edit(), takes only the edits of its list, and these three are recipes. Edit and process are selectors:
// their cards' lists are the main edits by name, each a press (data-edit, a call as the editor's ops write one:
// audio's app/embed.js edit(), made as a row of its list makes it, a step of its chain); the word itself only shows
// its card. Where the editor is not there (no script, the element not defined) a press does nothing and the cards
// are read
{ const sound = $('#sound')
  // (the calls of a word: parted at the spaces outside any bracket or quote)
  const calls = text => { const out = ['']; let depth = 0, quote = ''
    for (const ch of text) {
      if (quote) { if (ch === quote) quote = '' } else if (ch === "'" || ch === '"') quote = ch
      else if (ch === '(') depth++
      else if (ch === ')') depth--
      if (ch === ' ' && !depth && !quote) out.push(''); else out[out.length - 1] += ch
    }
    return out.filter(Boolean) }
  const picker = make('input', { type: 'file', accept: 'audio/*,video/*', hidden: true, ariaLabel: 'A sound to open in the editor' })
  picker.onchange = () => { if (picker.files[0]) sound.open(picker.files[0]); picker.value = '' }
  const there = () => sound && customElements.get('audio-app')
  slogan?.addEventListener('click', e => {
    const made = e.target.closest?.('.does [data-edit]')
    if (made) return there() && typeof sound.edit === 'function' ? sound.edit(made.dataset.edit) : null
    const word = e.target.closest?.('.lead button'); if (!word || !there()) return
    const { act, apply } = word.dataset
    if (act === 'open') return (picker.isConnected || document.body.append(picker), picker.click())
    if (act === 'play') return sound.toggle()
    if (act === 'measure') return typeof sound.measure === 'function' ? import('/home/measure.js').then(m => m.measure(sound)) : null
    if (act === 'more') { const frame = sound.querySelector('iframe'); try { frame?.contentWindow.focus(); frame?.contentDocument.querySelector('.chain-add')?.click() } catch {} return }
    if (!apply) return
    // (an op renamed in audiojs/audio and not yet live there is written by the name the live editor knows: enhance was
    // auto till 28 Nov, and the editor that knows the new name is the one that came with measure(); auto stays an alias
    // in the library till audio 3, so this line goes with it)
    const known = call => typeof sound.measure === 'function' ? call : call.replace(/^enhance\(/, 'auto(')
    const code = sound.code.replace(/\s+$/, ''), at = code.search(/\n[ \t]*\.save\([^\n]*$/), put = calls(apply).map(c => `\n  .${known(c)}`).join('')
    sound.code = at < 0 ? code + put : code.slice(0, at) + put + code.slice(at)
  })
}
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
const VERBS = /^(trim|normalize|save|check|compare|play|master|shrink|split|highpass|auto|enhance|deslop|stretch|pitch)$/
const OWN = /^['"](?:audio(?:[-/][\w-]+)?|@audio\/[\w-]+|web-audio-api(?:\/[\w-]+)?)['"]$/
const lex = {
  // a script, or the page that holds one: its words, its strings, its comments, its punctuation; the names it imports
  // from audiojs's modules read first
  js: text => {
    const named = new Set([...text.matchAll(/import\s+(?:(\w+)|\{([^}]*)\})\s+from\s+('[^'\n]*'|"[^"\n]*")/g)].filter(m => OWN.test(m[3])).flatMap(m => (m[1] ?? m[2]).split(',').map(n => n.trim().split(/\s+as\s+/).pop())))
    return [...text.matchAll(/(\/\/.*)|('[^'\n]*'|"[^"\n]*")|([A-Za-z_$][\w$]*(?:-[A-Za-z]\w*)*)|([()[\]{}.,;=<>/])/g)].flatMap(m => {
      const [all, comment, string, word, punct] = m, at = m.index, end = at + all.length, before = text.slice(0, at).trimEnd(), after = text.slice(end).trimStart()
      const audio = string ? OWN.test(string)
        : word && ((word === 'audio' || named.has(word)) && !before.endsWith('.') || /^audio-[a-z]+$/.test(word) || (/^Audio(Context)?$/.test(word) && /\bnew$/.test(before)) || (before.endsWith('.') && after.startsWith('(')))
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
  editor: text => [...text.matchAll(/\S+/g)].filter(m => VERBS.test(m[0])).map(m => [m.index, m.index + m[0].length, 'audio']),
  // a page's markup (the owner, 2 Dec, of the frame's lines: "we need syntax highlighter"; read as a script till then,
  // which left a tag all in the panel's white): a tag's brackets, its attributes' names and what parts them recede,
  // their values stand in the white; audiojs's own in the cyan, its elements by name and an address at audio.js.org
  // up to its query; a script packed into an address recedes, a script in an attribute (script="…") and between two
  // tags is read as a script
  html: text => {
    const out = [], from = (marks, by) => marks.map(([a, b, k]) => [a + by, b + by, k])
    let last = 0
    for (const m of text.matchAll(/<!--[\s\S]*?-->|<(\/?)([A-Za-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
      if (m.index > last) out.push(...from(lex.js(text.slice(last, m.index)), last))
      last = m.index + m[0].length
      if (!m[2]) { out.push([m.index, last, 'quiet']); continue }
      const name = m.index + 1 + m[1].length, rest = name + m[2].length
      out.push([m.index, name, 'quiet'])
      if (/^audio-/.test(m[2])) out.push([name, rest, 'audio'])
      for (const a of m[3].matchAll(/([^\s=\/"']+)(\s*=\s*)?("[^"]*"|'[^']*')?|\//g)) {
        const at = rest + a.index
        if (!a[1]) { out.push([at, at + 1, 'quiet']); continue }
        const value = at + a[1].length + (a[2]?.length ?? 0)
        out.push([at, a[3] ? value + 1 : value, 'quiet'])
        if (!a[3]) continue
        const inner = a[3].slice(1, -1), open = value + 1, own = /^https:\/\/audio\.js\.org\/[^?#]*/.exec(inner), packed = inner.indexOf('#code=')
        if (a[1] === 'script') out.push(...from(lex.js(inner), open))
        if (own) out.push([open, open + own[0].length, 'audio'])
        if (packed >= 0) out.push([open + packed, open + inner.length, 'quiet'])
        out.push([open + inner.length, open + inner.length + 1, 'quiet'])
      }
      out.push([last - 1, last, 'quiet'])
    }
    if (last < text.length) out.push(...from(lex.js(text.slice(last)), last))
    return out
  }
}
const kindOf = code => { const says = code.parentElement.dataset.says; return says === 'editor' ? 'editor' : says === 'html' ? 'html' : ['sh', 'mcp', 'app'].includes(says) ? 'sh' : 'js' }
if (window.CSS?.highlights && window.Highlight) import('https://esm.sh/lighthigh@1.0.1').then(({ default: highlight }) => {
  // (the inks the panels' own (home/index.css #code: the cyan and the third ink of the code's ground): a highlight's
  // var() reads them off the code it paints, in Chromium, Firefox and WebKit alike)
  const theme = { audio: 'var(--code-hot)', quiet: 'var(--code-quiet)' }
  for (const code of document.querySelectorAll(':is(#uses, #editor) pre > code')) highlight(code, lex[kindOf(code)](code.textContent), { theme })
  // (a code whose text was written anew, the frame's lines as its options change: marked again)
  document.addEventListener('recode', e => { const code = e.target; if (code.matches?.('pre > code')) highlight(code, lex[kindOf(code)](code.textContent), { theme }) })
  // (a package's floater's sample, a script: "floater should not display weird outline around code - the syntax
  // should be properly highlighted". Marked again where the packages' sections have been moved in the page, each
  // column's into a box of its own, below: a highlight is ranges of the text, and a range in what is taken out of
  // the tree and put back falls shut)
  const samples = () => { for (const code of document.querySelectorAll('#modules .floater pre.use > code')) highlight(code, lex.js(code.textContent), { theme }) }
  samples(); document.querySelector('#modules .mods')?.addEventListener('moved', samples)
}).catch(() => {})
// (a script's lines counted on its panel, nothing in it changed: the numbers of a script of two lines or more, one to
// a line, which the panel shows beside it till the editor's own block has drawn its own (home/index.css); none on a
// terminal's lines)
for (const pre of document.querySelectorAll('#uses .code pre[data-says="js"]')) { const n = pre.textContent.split('\n').length; if (n > 1) pre.dataset.lines = Array.from({ length: n }, (_, i) => i + 1).join('\n') }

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
  '.faq summary > span', '.faq details > :is(p, .answer)', '.eco .words', '.eco li[data-module]', '.eco .nothing', '.lab :is(h3, .when, .deck)',
  '.utils .words > :is(h3, .asks)', ':is(.utils, .few) .tiles .t-name', '.utils .tiles .t-say', '.compare :is(.key, .from)',
  '.features li > div', '.numbers li > a', '.wild li > *',
  '.road :is(.stage, h3, li > p:last-child)', '.join .door',
  '.ways .scene h3', '.ways .what > :is(p:not(.builds), .custom, .snippet)', '.ways .get > :is(.refs, .states)', '.ways .cases', '.ways .how > :is(.say, pre)', '.ways .case > .say', '.ways figcaption',
  // and what holds words, padded the same: a part's band, an entry in the wild, a way of the editor's or the
  // library's and a case's code
  '.part > .wrap > .head:has(> :is(h1, h2))', '.wild li', '.ways .scene', '.ways .case > .code'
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
  const lab = shelf.closest('.lab'), pages = make('span', { className: 'pages' }), said = make('p', { className: 'vh' })
  const items = [...shelf.children]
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

// A floater (.floater, a module's or a menu row's, written in the page hidden; its look home/index.css): what the
// thing is, by the pointer as it moves over its link, as sprae's directives' preview is. The one of the link under
// the pointer shown, a fixed offset over the pointer and to its right, under it or to its left where the window has
// no room there, so never over the pointer nor past the window; it moves with the pointer, the next one's taking
// its place as the pointer crosses to it, and none once the pointer is off a link or the page scrolls under it. A
// link reached by the keys, its floater by it, kept as the page scrolls. Where nothing hovers (a touch screen), none.
// `link` the links that have one, each in its `of` (the module, the row), whose child the floater is
const floats = (field, link, of) => {
  if (!field || !matchMedia('(hover: hover)').matches) return
  const OFF = 16, EDGE = 8
  let shown = null
  const place = (item, x, y) => {
    // (its floater its child, or, where it stands in a row that is scrolled and masked, which would cut it, one it names)
    const floater = item ? item.querySelector(':scope > .floater') ?? document.getElementById(item.dataset.floater) : null
    if (floater !== shown) { if (shown) shown.hidden = true; if (floater) floater.hidden = false; shown = floater }
    if (!floater) return
    const w = floater.offsetWidth, h = floater.offsetHeight
    const top = y - OFF - h >= EDGE ? y - OFF - h : Math.min(y + OFF, innerHeight - EDGE - h)
    const left = x + OFF + w <= innerWidth - EDGE ? x + OFF : Math.max(EDGE, x - OFF - w)
    floater.style.translate = `${Math.round(left)}px ${Math.round(top)}px`
  }
  // (the thing is its link; what else is in it, or the room between two, none. The keys': the one whose link has
  // their focus, by its top left corner)
  const keyed = () => { const a = document.activeElement, r = a?.matches?.(':focus-visible') && field.contains(a) && a.closest(link) && a.getBoundingClientRect(); return r ? [a.closest(of), r.left, r.top] : [null] }
  field.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') place(e.target.closest(link)?.closest(of), e.clientX, e.clientY) })
  field.addEventListener('pointerleave', () => place(...keyed()))
  addEventListener('scroll', () => place(...keyed()), { passive: true })
  field.addEventListener('focusin', () => place(...keyed()))
  field.addEventListener('focusout', e => { if (!field.contains(e.relatedTarget)) place(null) })
}
const field = $('#modules .mods')
floats(field, 'li[data-module] > a', 'li[data-module]')
// (a module's plugin pill: by the pointer over it a table of its processors, each one's states; scripts/modules-page.mjs)
floats(field, 'li[data-module] > .plug', 'li[data-module] > .plug')
// (a plugins' card whole: its processors by name, scripts/home-plugins.mjs; by the keys, on its name)
floats($('#plugins .shelves'), '.cards > li', '.cards > li')

// The modules narrowed in place as the search in their head is typed into (each key, no page loaded; what is out
// hidden, home/index.css): a module kept whose name or what it does (its line and its floater's words) holds every
// word typed; else whose packages do, a package's name and what it does (its link's data-what) with its module's name,
// its fold opened and its tree narrowed to those alone; a category with none kept out of sight, and where nothing is
// kept a line says so. Cleared, every module and every package back, the folds the search opened shut again (one
// opened by a press left open). Enter, or the search's press, still goes to the catalogue at /package/?q= (the form's
// own, which is all there is with no script), the home's address left as it is
const search = $('#modules .head .find input'), nothing = $('#modules .nothing')
// (how many packages a module's fold holds)
const kinds = li => li.querySelectorAll('.kin li').length
const unfolded = field && document.body.matches('.under')
// A thing of the packages' list out of sight for one reason or the other, the search's (miss) or the filter's (out)
const put = (el, why, on) => { el.toggleAttribute(`data-${why}`, on); el.hidden = el.hasAttribute('data-miss') || el.hasAttribute('data-out') }
// On the packages' own page (4 and 5 Dec): an umbrella folded, its count at its chevron, what it counts its tooltip;
// opened, its packages a tree, two side by side where there are four or more ("opened trees must be 2-col"): the
// list's rows, where its first tree ends and its second begins, by those in sight (the plugins alone, where the
// filter says so; those a search found). A press on a module's row where no way of its own lies opens its packages
// or shuts them, as its chevron does (2 Dec, of what the home's row unfolded: "only package title clickable, the
// whole row by default uncollapses, not leads to the new page")
const tree = li => { const kin = li.querySelector('.kin'), fold = li.querySelector(':scope > .fold > summary'); if (!kin || !fold) return
  const all = [...kin.children], held = all.filter(k => !k.hasAttribute('data-out')), seen = held.filter(k => !k.hidden), plugins = held.length < all.length, n = held.length, rows = Math.ceil(seen.length / 2)
  for (const k of all) delete k.dataset.end, delete k.dataset.top
  delete kin.dataset.two; kin.style.removeProperty('--rows')
  put(fold.parentElement, 'out', !n)
  fold.dataset.n = n, fold.title = `${n} ${plugins ? 'plugin' : 'subpackage'}${n === 1 ? '' : 's'}`
  if (!seen.length) return
  seen[0].dataset.top = '', seen.at(-1).dataset.end = ''
  if (seen.length >= 4) kin.dataset.two = '', kin.style.setProperty('--rows', rows), seen[rows - 1].dataset.end = '', seen[rows].dataset.top = '' }
if (unfolded) {
  for (const li of field.querySelectorAll('li[data-module]')) tree(li)
  field.addEventListener('click', e => { const li = e.target.closest?.('li[data-module]')
    if (!li || !e.detail || e.target.closest('.name, summary, .kin, .plug, .floater')) return
    const fold = li.querySelector(':scope > .fold > summary'); if (fold?.getClientRects().length) e.preventDefault(), fold.click() })
}
// Its categories, a filter at its head (scripts/section-pages.mjs; the owner, 5 Dec: "Plugins page plugins link makes
// no sense. Better have filterable categories"): a category pressed, its packages alone; pressed again, all of them.
// The last, plugins, is no category but a mark a package may carry (data-plugin, scripts/modules-page.mjs: its
// manifest holds a processor): pressed, the modules that hold one, of whatever category, and under each its packages
// that do; with a category, that category's. The address says both (?tag=, ?plugins), and a way from elsewhere to
// either is the list so narrowed. A category's two lists are cut again by those in sight, the first the odd one.
// (The plugins a view of their own, one list in two columns with no categories, from 27 Nov till then:
// .work/home/modules/plugins-view-2026-11-27.js)
const sift = unfolded && $('#modules .head > .kinds')
if (sift) { const ways = [...sift.querySelectorAll('a')], shelves = [...field.querySelectorAll(':scope > .shelf')], mods = [...field.querySelectorAll('li[data-module]')]
  const lists = shelves.map(sh => [...sh.querySelectorAll('.cols > .list')]).filter(l => l.length === 2).map(l => ({ l, all: l.flatMap(list => [...list.children]), first: l[0].children.length }))
  const asked = () => { const q = new URLSearchParams(location.search), tag = q.get('tag'); return { tag: shelves.some(sh => sh.dataset.category === tag) ? tag : null, plugins: q.has('plugins') } }
  // (a category the plugins have none of is not asked for with them)
  const fits = ({ tag, plugins }) => ({ tag: plugins && tag && !shelves.find(sh => sh.dataset.category === tag)?.querySelector('li[data-module][data-plugin]') ? null : tag, plugins })
  const show = ({ tag, plugins }) => {
    for (const li of mods) { put(li, 'out', plugins && !li.hasAttribute('data-plugin'))
      for (const k of li.querySelectorAll('.kin li')) put(k, 'out', plugins && !k.querySelector('a[data-plugin]'))
      tree(li) }
    for (const { l, all, first } of lists) { const seen = all.filter(li => !li.hasAttribute('data-out')), cut = plugins ? all.indexOf(seen[Math.ceil(seen.length / 2)]) : first
      l[0].append(...all.slice(0, cut < 0 ? all.length : cut)); l[1].append(...all.slice(cut < 0 ? all.length : cut)) }
    for (const sh of shelves) put(sh, 'out', (!!tag && sh.dataset.category !== tag) || !sh.querySelector('li[data-module]:not([data-out])'))
    // (a category's figure by its name: its packages, or among the plugins those of them that hold a processor)
    for (const sh of shelves) { const n = sh.querySelector('.words small')?.firstChild; if (!n) continue
      sh.dataset.n ??= n.nodeValue
      n.nodeValue = plugins ? [...sh.querySelectorAll('li[data-module][data-plugin]')].reduce((sum, li) => sum + (li.hasAttribute('data-own') ? 1 : 0) + li.querySelectorAll('.kin a[data-plugin]').length, 0) : sh.dataset.n }
    for (const a of ways) { const on = a.dataset.view ? plugins : a.dataset.tag === tag; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')
      // (a category that holds no plugin, among the plugins: said, and no press)
      const none = plugins && !a.dataset.view && !shelves.find(sh => sh.dataset.category === a.dataset.tag)?.querySelector('li[data-module]:not([data-out])')
      none ? a.setAttribute('aria-disabled', 'true') : a.removeAttribute('aria-disabled') }
    field.dispatchEvent(new Event('moved'))
    search?.dispatchEvent(new Event('input')) }
  show(fits(asked()))
  sift.addEventListener('click', e => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); if (a.getAttribute('aria-disabled') === 'true') return
    const now = fits(asked()), next = fits(a.dataset.view ? { tag: now.tag, plugins: !now.plugins } : { tag: now.tag === a.dataset.tag ? null : a.dataset.tag, plugins: now.plugins })
    const q = new URLSearchParams(location.search); q.delete('tag'); q.delete('plugins'); if (next.tag) q.set('tag', next.tag)
    const said = [q.toString(), next.plugins ? 'plugins' : ''].filter(Boolean).join('&')
    history.replaceState(null, '', location.pathname + (said ? `?${said}` : '') + location.hash); show(next) })
}
// The lab's own page: its articles by kind, a filter at its head's side (scripts/section-pages.mjs; the owner, 4 Dec,
// "having filter by tags in the header"): a kind pressed, its articles alone, the address saying it (?tag=); the one
// shown pressed again, every one (5 Dec: "No \"all\" is needed in categories filter"). An entry says its row among
// those in sight (data-row), so the first row has no rule over it whatever is shown
{ const list = document.querySelector('body.under #lab ol'), nav = document.querySelector('body.under #lab .head > .kinds')
  if (list && nav) { const kinds = [...nav.querySelectorAll('a')], per = () => +getComputedStyle(list).getPropertyValue('--per-row') || +getComputedStyle(list.closest('.lab')).getPropertyValue('--per-row') || 1
    const show = tag => { const known = kinds.some(a => a.dataset.tag === tag) ? tag : null; let i = 0
      for (const li of list.children) { li.hidden = !!known && li.dataset.tag !== known; if (!li.hidden) li.dataset.row = Math.floor(i++ / per()) + 1 }
      for (const a of kinds) (a.dataset.tag ?? null) === known ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')
      return known }
    show(new URLSearchParams(location.search).get('tag'))
    nav.addEventListener('click', e => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault(); const url = new URL(location), tag = show(a.dataset.tag === url.searchParams.get('tag') ? null : a.dataset.tag); tag ? url.searchParams.set('tag', tag) : url.searchParams.delete('tag'); history.replaceState(null, '', url) })
    addEventListener('resize', () => show(new URLSearchParams(location.search).get('tag'))) } }
if (search && field) {
  const modules = [...field.querySelectorAll('li[data-module]')].map(li => ({ li, fold: li.querySelector(':scope > .fold'), says: `${li.querySelector('.name').textContent} ${li.querySelector('.what')?.textContent ?? ''} ${li.querySelector('.floater p:not([class])')?.textContent ?? ''}`.toLowerCase(),
    kin: [...li.querySelectorAll('.kin li')].map(k => ({ k, says: `${k.textContent} ${k.querySelector('a').dataset.what} ${li.dataset.module}`.toLowerCase() })) }))
  const categories = [...field.querySelectorAll(':scope > .shelf')], opened = new Set()
  search.addEventListener('input', () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean), holds = s => words.every(w => s.includes(w))
    for (const m of modules) {
      const own = !words.length || holds(m.says), found = own ? [] : m.kin.filter(k => holds(k.says)), fold = m.fold
      put(m.li, 'miss', !own && !found.length)
      for (const k of m.kin) put(k.k, 'miss', !own && !found.includes(k))
      if (fold && found.length && (!fold.open || fold.classList.contains('shutting'))) { settleFold(fold); fold.open = true; opened.add(fold) }
      else if (fold && !found.length && opened.delete(fold)) { settleFold(fold); fold.open = false }
    }
    for (const c of categories) put(c, 'miss', !c.querySelector('li[data-module]:not([hidden])'))
    if (unfolded) for (const m of modules) tree(m.li)
    nothing.hidden = !words.length || modules.some(m => !m.li.hidden && !m.li.closest('.shelf').hidden)
  })
  // (on the modules' own page, /package/, the address says what is asked for: ?q= what was searched for, narrowed as
  // if typed in; ?tag= a category, the way a dossier or a category's name leads, shown alone: the filter's, above)
  const asked = new URLSearchParams(location.search)
  if (asked.get('q')) search.value = asked.get('q'), search.dispatchEvent(new Event('input'))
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
// drag: it would fight the tiles' links.
// The menu's rows (#over .tray: the library's tabs, the editor's ways, a part's categories) are scrolled the same
// where they hold more than stands in sight: nothing fades there, its tiles pass over the row's words on a ground
// of their own (home/index.css: "a fade over gradient, not controlling the opacity of the description"); how far
// its room stands from the content's left edge, its row's own, is measured here (--in), the row's columns being its
// own at each width: the row's box is the content's and the fade's width past it ("The fade out should start right
// _after_ the content, not inside of it")
// (a row's categories end where the last of them does: their last column as wide as its words, not a column's nine
// cells, so the row scrolled to its end stops with the last category on the content's right edge: the owner, 30 Nov,
// "when we scroll the list to the right, there is blank space remaining ... the scroll must stop at last item
// touching the edge of the content area". Two to a column, the packages' three, home/index.css)
// (read again where a row's lines change their number: a row's tabs are one line, and two on a phone)
{ const columns = () => { for (const run of document.querySelectorAll('#over .run.cols')) { const before = Math.ceil(run.children.length / getComputedStyle(run).gridTemplateRows.split(' ').length) - 1
    run.style.gridTemplateColumns = before > 0 ? `repeat(${before}, var(--tile)) max-content` : 'max-content' } }
  columns(); matchMedia('(max-width: 719px)').addEventListener('change', columns) }
{
  const rows = [...document.querySelectorAll('#tools .shelf')].map(s => ({ tray: s.querySelector('.tray'), row: s.querySelector('.tiles'), blocks: [...s.querySelectorAll('.words > *')].map(el => ({ el })) }))
    .concat([...document.querySelectorAll('#over .tray')].map(tray => ({ tray, row: tray.querySelector('.run'), blocks: [], own: true }))).filter(s => s.row)
  // (how far the row goes before its first tile, at rest on the tray's left edge, meets each block's right edge, the
  // snaps a tile apart, before and after that, and so where the block's fade begins and how long it runs; read again
  // as the part's size changes)
  const measure = s => {
    if (s.own) s.tray.style.setProperty('--in', `${s.in = Math.max(0, s.tray.getBoundingClientRect().left - s.tray.closest('.shelf').getBoundingClientRect().left)}px`)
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
    // (the menu's: the fade at the content's left edge only once a tile is cut there; before that it lay over the
    // row's own name, no tile near it)
    tray.classList.toggle('less', at > (s.own ? s.in : 1))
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
    for (const part of document.querySelectorAll('#tools, #over')) again.observe(part)
    for (const s of rows) for (const k of s.blocks) again.observe(k.el)
  }
}

// A case of the library, opened in the editor (the owner, 24 Nov: "it must be unlinked from the hero - there might be
// some button maybe opening the example in repl"; in the corner at its code's foot, 4 Dec): each case's way on (.open)
// is given the editor's address with that case's script as it stands, typed-in changes with it, as the editor's own
// links carry one: deflated, base64url (audio's app/embed.js pack, read by app/editor/tabs.js). Written again as
// its code changes; the last asked for stands. With no script, or no CompressionStream, the way leads to the editor alone
const pack = async script => {
  const bytes = new Uint8Array(await new Response(new Blob([script]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
if (self.CompressionStream) for (const scene of document.querySelectorAll('#uses .case')) {
  const way = scene.querySelector(':scope > .open'), code = scene.querySelector('audio-code')
  if (!way || !code) continue
  let turn = 0
  const point = async () => { const mine = ++turn, packed = await pack(code.value ?? code.querySelector('pre')?.textContent ?? ''); if (mine === turn) way.href = `/audio/app/#code=${packed}` }
  scene.addEventListener('input', point), point()
}

// The editor in use, recorded (#editor, its web way: a video, home/editor/web.mp4, scripts/editor-shots.mjs): played
// while it is in sight, from its beginning each time it comes, stopped while it is not (another way chosen, the row
// shut, scrolled away), so nothing of it is fetched till the way is opened; a press on it, or Space or Enter with the
// keys on it, pauses and plays it (the owner, 4 Dec, of a line under it with a button, Pause, before what it showed
// and whose recording: "The description under the image with pause button is not needed, it's pointless"; what it
// shows is its own name, for a screen reader). Its own controls are for where no script runs. Where motion is reduced
// it does not begin by itself: a press plays it
{ const film = document.querySelector('#editor .scene[data-way="web"] video')
  if (film) { const calm = matchMedia('(prefers-reduced-motion: reduce)'); let held = calm.matches
    const press = () => { held = !film.paused; held ? film.pause() : film.play().catch(() => {}) }
    film.controls = false; film.tabIndex = 0
    film.addEventListener('click', press)
    film.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(), press() })
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) return film.pause()
      if (!held) film.currentTime = 0, film.play().catch(() => {}) }, { threshold: .25 }).observe(film) } }

// The editor in a page of one's own, the frame's options (#editor, its embed way; the owner, 1 Dec: "Embed should
// not feature component, it should be the iframe ... Ideally with customizer"): the options chosen write the frame,
// live, and the lines that put it in a page, an iframe, its script packed into its address as the editor's links
// carry one, its panel and its picture in the address' query (?panel=, ?display=: read by the editor embedded,
// app/editor/config.js). The frame is made once that way is in sight, not before: it is the whole editor. The lines
// stand under the options that write them, to select and copy as any text (4 Dec: "the embed iframe code can come
// under the editing options widget, copy button is not needed"; under the frame, with a button, Copy, till then).
// With no CompressionStream the lines stay as written
{ const way = document.querySelector('#editor .scene[data-way="embed"]'), form = way?.querySelector('.custom'), frame = way?.querySelector('.frame'), lines = way?.querySelector('.snippet > code')
  if (form && frame && lines && self.CompressionStream) {
    const SCRIPT = "audio('/samples/music/classical/cello-sonata-largo.mp3')", HOME = frame.dataset.src
    const said = () => Object.fromEntries(new FormData(form))
    const address = async ({ panel, display }) => `?embed&panel=${panel}&display=${display}#code=${await pack(SCRIPT)}`
    let shown = false, turn = 0
    const write = async () => { const mine = ++turn, o = said(), at = await address(o)
      if (mine !== turn) return
      lines.textContent = `<iframe src="https://audio.js.org${HOME}${at.replace(/&/g, '&amp;')}"\n  height="${o.height}" style="width: 100%; border: 0"\n  allow="microphone; autoplay; clipboard-write"\n  title="audio editor"></iframe>`
      lines.dispatchEvent(new Event('recode', { bubbles: true }))
      frame.style.setProperty('--tall', `${o.height}px`)
      if (!shown) return
      // (a frame anew: an address that differs by its fragment alone would not load again)
      frame.replaceChildren(Object.assign(document.createElement('iframe'), { src: HOME + at, ariaLabel: 'audio editor: the frame as the lines under it give it', allow: 'microphone; autoplay; clipboard-write' })) }
    frame.hidden = false
    form.addEventListener('change', write)
    new IntersectionObserver((seen, io) => { if (seen.some(e => e.isIntersecting)) io.disconnect(), shown = true, write() }).observe(frame)
    write()
  } }

// The editor's elements, each run where it is chosen (#editor, its elements way; the owner, 2 Dec: "we have
// selectable elements, code and demo of these"): the chosen element's lines, as the page shows them, are put into the
// page under themselves, so what is read is what runs, in one place. Made once that way is in sight and again as
// another element is chosen; what plays is stopped as it gives way or goes out of sight. Not there till the elements
// are defined (audio's elements/index.js, the page's head): with no script, or none of them, the lines alone
{ const way = document.querySelector('#editor .scene[data-way="elements"]'), live = way?.querySelector('.live'), stage = live?.querySelector('.stage')
  if (stage) customElements.whenDefined('audio-clip').then(() => {
    let seen = false
    const hush = () => { for (const sound of stage.querySelectorAll('audio-clip, audio-app')) try { sound.pause?.() } catch {} }
    const run = () => { const lines = way.querySelector(`.el[data-el="${way.querySelector('.cases input:checked')?.id.slice(3)}"] > code`)
      hush(); if (seen && lines) stage.innerHTML = lines.textContent }
    live.hidden = false
    way.querySelector('.cases').addEventListener('change', run)
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? stage.childElementCount || run() : hush() }).observe(live)
  }) }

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

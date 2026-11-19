// Figures for "Naming a sound". The fixed ones draw the readings readings.mjs wrote (readings.json): what the playground
// said of each sound, and what each listener heard. The last one names the reader's own sound with the packages as
// published, fetched only once a sound is given.
import { panel, css } from '../kit.js'
import { kindOf } from './kind.js'
import { heard, joined, source, calledAt, NAMED } from './listen.js'
import { SOUNDS, RATE } from './sounds.js'

const R = await (await fetch(new URL('readings.json', import.meta.url))).json()
const BY = Object.fromEntries(R.sounds.map(s => [s.key, s]))
const FILES = { blackbird: new URL('../../home/blackbird.mp3', import.meta.url), speech: new URL('../words-under-the-waveform/speech.mp3', import.meta.url) }
const CREDIT = {
  blackbird: 'Diana Tudor, <a href="https://xeno-canto.org/1059970">xeno-canto XC1059970</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, an excerpt',
  speech: 'NASA, <a href="https://www.nasa.gov/podcasts/houston-we-have-a-podcast/artemis-iii-training/">Houston We Have a Podcast 434</a>, public domain'
}
const SVG = 'http://www.w3.org/2000/svg'
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e }
const svg = (tag, attrs = {}, text) => { const e = document.createElementNS(SVG, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e }
const plates = name => document.querySelectorAll(`[data-fig="${name}"]`)
const pct = v => `${Math.round(100 * v)}%`
const two = v => v.toFixed(2)
// a sound's name without its article, capitalized, for a row of a list
const bare = name => name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase())
const secs = ms => ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`

// ── sounds: made here or decoded by the browser, at RATE ───────────────────────────────────────────────────────────
const decode = bytes => new OfflineAudioContext(1, 1, RATE).decodeAudioData(bytes).then(b => ({ channels: Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c)), rate: b.sampleRate }))
const loaded = new Map()
const samples = key => loaded.get(key) ?? loaded.set(key, SOUNDS[key] ? Promise.resolve({ channels: [SOUNDS[key].make()], rate: RATE }) : fetch(FILES[key]).then(r => r.arrayBuffer()).then(decode)).get(key)
const mono = ({ channels }) => channels.length === 1 ? channels[0] : Float32Array.from(channels[0], (_, i) => channels.reduce((s, c) => s + c[i], 0) / channels.length)

// one sound plays at a time; its button says Stop while it does
let ac = null, playing = null
function stop() {
  if (!playing) return
  playing.node.onended = null
  try { playing.node.stop() } catch {}
  playing.button.textContent = 'Play'
  playing.button.setAttribute('aria-pressed', 'false')
  playing = null
}
function play(button, { channels, rate }) {
  const again = playing?.button === button
  stop()
  if (again) return
  ac ??= new AudioContext()
  const buffer = new AudioBuffer({ numberOfChannels: channels.length, length: Math.max(1, channels[0].length), sampleRate: rate })
  channels.forEach((c, i) => buffer.copyToChannel(c, i))
  const node = new AudioBufferSourceNode(ac, { buffer })
  node.connect(ac.destination)
  node.onended = () => playing?.node === node && stop()
  ac.resume().then(() => node.start())
  button.textContent = 'Stop'
  button.setAttribute('aria-pressed', 'true')
  playing = { button, node }
}
const playButton = (label, get) => {
  const b = el('button', 'play', 'Play')
  Object.assign(b, { type: 'button' })
  b.setAttribute('aria-pressed', 'false')
  b.setAttribute('aria-label', `Play ${label}`)
  b.onclick = async () => play(b, await get())
  return b
}

// draw now, and again (a frame later, so no drawing happens inside the observer) when the plate's width changes
function live(plate, draw) {
  let w = plate.clientWidth
  new ResizeObserver(() => { if (plate.clientWidth !== w) { w = plate.clientWidth; requestAnimationFrame(draw) } }).observe(plate)
  draw()
}

// A waveform on a panel canvas: lowest to highest per column, the stretches heard in ink, the rest dimmer; a rule at
// the middle, so silence draws a line
function wave(canvas, x, rate, spans, h = 40) {
  const { ctx, W, H, dpr, T } = panel(canvas, h), n = x.length, mid = H / 2
  ctx.fillStyle = css(T.rule)
  ctx.fillRect(0, Math.round(mid - dpr / 2), W, Math.max(1, Math.round(dpr)))
  const on = c => spans.some(([p, q]) => c / W * n / rate >= p && c / W * n / rate < q)
  for (let c = 0; c < W; c++) {
    let lo = 0, hi = 0
    for (let i = Math.floor(c * n / W), end = Math.floor((c + 1) * n / W); i < end; i++) { if (x[i] < lo) lo = x[i]; if (x[i] > hi) hi = x[i] }
    if (hi - lo < 1e-4) continue
    ctx.fillStyle = css(on(c) ? T.ink : T.ink3)
    ctx.fillRect(c, mid - hi * mid, 1, Math.max(dpr, (hi - lo) * mid))
  }
}

// who said the word: the level, the first listener (its shares), the tagger (its class and mean score), or nobody
function said(r) {
  if (r.kind === 'silence') return 'by level: every sample under −70 dBFS'
  if (r.word?.by === 'first' || (r.shares && !r.tags && r.kind)) return `the first listener: ${['speech', 'music', 'noise'].filter(k => r.shares[k] >= .005).map(k => `${k} ${pct(r.shares[k])}`).join(', ')}`
  if (r.kind && r.word?.class) return `the tagger: ${r.word.class} ${two(r.word.score)}`
  return `nobody: no class of ${NAMED} or more with a word here`
}
const wordOf = r => r.kind || 'no word'

// ── FIG 1.1 · nine sounds and the word each gets ──────────────────────────────────────────────────────────────────
for (const plate of plates('sounds')) {
  const keys = ['blackbird', 'speech', 'tone', 'noise', 'silence', 'band', 'vowels', 'chime', 'drums'], rows = []
  for (const key of keys) {
    const r = BY[key], row = el('div', 'k-row'), what = el('div', 'k-what'), canvas = el('canvas', 'k-wave'), out = el('div', 'k-said')
    const name = r.name.replace(/^A /, 'a ').replace(/^An /, 'an ')
    what.append(el('b', '', r.name), el('small', '', `${r.seconds} s`))
    if (CREDIT[key]) what.lastChild.insertAdjacentHTML('beforeend', ` · ${CREDIT[key]}`)
    out.append(el('span', r.kind ? 'k-word' : 'k-word k-none', wordOf(r)), el('small', '', said(r)))
    row.append(playButton(name, () => samples(key)), what, canvas, out)
    plate.append(row)
    rows.push({ key, r, canvas })
  }
  live(plate, () => rows.forEach(async ({ key, r, canvas }) => { const s = await samples(key); wave(canvas, mono(s), s.rate, r.heard) }))
}

// ── FIG 3.1 · a programme, as the first listener reads it ─────────────────────────────────────────────────────────
const PARTS = { speech: 'speech', band: 'a band', blackbird: 'a blackbird', tone: 'a tone', noise: 'noise' }
async function programme() {
  const p = R.programme, parts = await Promise.all(p.parts.map(async ({ key, start, end }) => mono(await samples(key)).subarray(0, Math.round((end - start) * RATE))))
  return joined(parts)
}
for (const plate of plates('programme')) {
  const host = el('div', 'k-svg'), readout = el('div', 'readout'), p = R.programme, total = p.parts.at(-1).end
  let x = null
  const bar = el('div', 'k-bar')
  bar.append(playButton('the programme', async () => ({ channels: [x ??= await programme()], rate: RATE })))
  plate.append(bar, host, readout)
  readout.innerHTML = `<span>speech <b>${pct(p.shares.speech)}</b></span><span>music <b>${pct(p.shares.music)}</b></span><span>noise <b>${pct(p.shares.noise)}</b></span><span>the first listener's word <b>none</b></span><span>the tagger's best <b>${p.tags[0].name} ${two(p.tags[0].score)}</b>, under ${NAMED}: no word</span>`
  live(plate, async () => {
    x ??= await programme()
    // what each part is, over it, in the first of two rows where it does not run into the label before it (10 px mono:
    // about 6.4 px a character); a rule at each cut
    const W = Math.max(280, host.clientWidth), px = t => t / total * W, ends = [-Infinity, -Infinity], labels = p.parts.map(({ key, start }) => {
      const x = px(start) + 3, row = ends[0] < x ? 0 : 1
      ends[row] = x + PARTS[key].length * 6.4 + 6
      return { text: PARTS[key], x, row }
    })
    const rows = labels.some(l => l.row) ? 2 : 1, top = 10 + 12 * rows, h = 76, mid = top + h / 2, H = top + h + 70
    const g = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': 'A programme of five sounds, its waveform, and the first listener’s segments bracketed under it' })
    for (const { text, x, row } of labels) g.append(svg('text', { x, y: 12 + 12 * row, class: 'tick' }, text))
    for (const { start } of p.parts) if (start) g.append(svg('line', { x1: px(start), x2: px(start), y1: 2, y2: top + h, class: 'cut' }))
    let d = ''
    for (let c = 0; c < W; c++) {
      let lo = 0, hi = 0
      for (let i = Math.floor(c * x.length / W), e = Math.floor((c + 1) * x.length / W); i < e; i++) { if (x[i] < lo) lo = x[i]; if (x[i] > hi) hi = x[i] }
      d += `M${c + .5} ${(mid - hi * h / 2).toFixed(1)}V${(mid - lo * h / 2 + .5).toFixed(1)}`
    }
    g.append(svg('path', { d, class: 'wave' }))
    // the first listener's segments, bracketed under
    const yb = top + h + 22
    for (const [kind, a, b] of p.segments) {
      g.append(svg('path', { d: `M${px(a) + 1} ${yb - 6}V${yb}H${px(b) - 1}V${yb - 6}`, class: 'line' }))
      g.append(svg('text', { x: px(a) + 4, y: yb + 15, class: 'mark' }, kind))
    }
    for (let t = 0; t <= total; t += W < 500 ? 10 : 5) g.append(svg('text', { x: Math.min(W - 12, px(t) + 2), y: H - 4, class: 'tick' }, `${t} s`))
    host.replaceChildren(g)
  })
}

// ── FIG 4.1 · the tagger, patch by patch ───────────────────────────────────────────────────────────────────────────
for (const plate of plates('patches')) {
  const P = R.patches, r = BY[P.sound], top = el('canvas', 'k-wave'), readout = el('div', 'readout'), rows = []
  const means = P.classes.map((_, k) => P.scores.reduce((s, row) => s + row[k], 0) / P.scores.length)
  const from = source(r.tags, r.kind)?.name
  plate.append(top)
  P.classes.forEach((name, k) => {
    const row = el('div', 'k-class'), label = el('div', 'k-label'), strip = el('canvas', 'k-strip')
    const tag = r.tags.find(t => t.name === name)
    label.append(el('span', name === from ? 'k-from' : '', name), el('span', 'k-mean', `${tag?.named ? `“${tag.named}” · ` : ''}mean ${two(means[k])}`))
    row.append(label, strip)
    plate.append(row)
    rows.push({ name, k, strip })
  })
  plate.append(readout)
  const idle = `<span>${P.scores.length} patches, one every <b>${P.hop} s</b></span><span>a cell as bright as its score, 0 to 1</span><span>the word <b>${r.kind}</b>, from the row in colour</span>`
  readout.innerHTML = idle
  const draw = async () => {
    const s = await samples(P.sound)
    wave(top, mono(s), s.rate, r.heard, 48)
    for (const { name, k, strip } of rows) {
      const { ctx, W, H, T } = panel(strip, 12), w = W / P.scores.length
      ctx.fillStyle = css(name === from ? T.accent : T.ink)
      P.scores.forEach((row, i) => { ctx.globalAlpha = row[k]; ctx.fillRect(Math.round(i * w), 0, Math.max(1, Math.round((i + 1) * w) - Math.round(i * w) - 1), H) })
      ctx.globalAlpha = 1
    }
  }
  live(plate, draw)
  plate.addEventListener('pointermove', e => {
    const box = top.getBoundingClientRect(), i = Math.floor((e.clientX - box.left) / box.width * P.scores.length)
    if (i < 0 || i >= P.scores.length) return
    const best = P.classes.map((name, k) => [name, P.scores[i][k]]).sort((a, b) => b[1] - a[1]).slice(0, 3)
    readout.innerHTML = `<span>patch ${i + 1}: <b>${(i * P.hop).toFixed(2)}–${(i * P.hop + P.span).toFixed(2)} s</b></span>${best.map(([n, v]) => `<span>${n} <b>${two(v)}</b></span>`).join('')}`
  })
  plate.addEventListener('pointerleave', () => { readout.innerHTML = idle })
}

// ── FIG 5.1 · the bar ─────────────────────────────────────────────────────────────────────────────────────────────
const GROUPS = [
  ['Made', ['tone', 'fixture', 'noise', 'silence', 'band', 'vowels', 'chime', 'drums']],
  ['Recorded, on this site', ['blackbird', 'speech']],
  ['Instruments (EBU SQAM)', ['violin', 'clarinet', 'bassoon', 'harp', 'glockenspiel', 'celesta', 'accordion', 'guitar_sarasate', 'piano_schubert', 'wind_ensemble_stravinsky']],
  ['Music', ['trumpet', 'brahms', 'nutcracker', 'jazz']],
  ['Places (DEMAND)', ['river', 'park', 'field', 'washing', 'hallway']]
]
// the word at a bar: as the playground says it (silence by level, the first listener's where it has one), or the tagger's alone
const at = (r, bar, alone) => !alone && r.kind === 'silence' ? 'silence' : !alone && r.word.by === 'first' ? r.kind : calledAt(r.tags, bar)
for (const plate of plates('bar')) {
  const host = el('div', 'k-svg'), readout = el('div', 'readout'), state = { who: 'both', bar: NAMED }
  plate.append(host, readout)
  const draw = () => {
    const W = Math.max(280, host.clientWidth), narrow = W < 560, L = narrow ? 0 : Math.min(250, W * .32), word = narrow ? 0 : 112, track = W - L - word - 12
    const x = v => L + 6 + v * (track - 12), alone = state.who === 'alone'
    const g = svg('svg', { width: W, role: 'img', 'aria-label': 'Each sound’s best classes as the tagger scored them, the bar, and the word said' })
    let y = 18, changed = []
    for (const v of [0, .25, .5, .75, 1]) g.append(svg('text', { x: x(v), y: 10, class: 'tick', 'text-anchor': 'middle' }, v))
    const rows = svg('g')
    for (const [title, keys] of GROUPS) {
      const present = keys.filter(k => BY[k])
      if (!present.length) continue
      y += 18
      rows.append(svg('text', { x: 0, y, class: 'head' }, title))
      y += 8
      for (const key of present) {
        const r = BY[key], w = at(r, state.bar, alone), from = (alone || r.word.by === 'second') && w ? source(r.tags.map(t => ({ ...t, score: t.score * NAMED / state.bar })), w)?.name : null
        if (w !== at(r, NAMED, alone)) changed.push(`${bare(r.name)}: ${w || 'no word'}`)
        const h = narrow ? 34 : 22, mid = y + h - 7
        rows.append(svg('text', { x: 0, y: narrow ? y + 11 : mid + 4, class: 'name' }, bare(r.name)))
        rows.append(svg('text', { x: W, y: narrow ? y + 11 : mid + 4, class: w ? (from ? 'mark' : 'name') : 'none', 'text-anchor': 'end' }, w || 'no word'))
        rows.append(svg('line', { x1: x(0), x2: x(1), y1: mid, y2: mid, class: 'axis' }))
        for (const t of [...r.tags].reverse()) {
          const dot = svg('circle', { cx: x(t.score), cy: mid, r: t.name === from ? 4 : 2.6, class: t.name === from ? 'from' : t.named ? 'named' : 'other' })
          dot.append(svg('title', {}, `${t.name} ${two(t.score)}${t.named ? `: “${t.named}”` : ''}`))
          rows.append(dot)
        }
        y += h
      }
    }
    g.append(svg('line', { x1: x(state.bar), x2: x(state.bar), y1: 14, y2: y + 4, class: 'bar' }), rows)
    g.setAttribute('viewBox', `0 0 ${W} ${y + 8}`); g.setAttribute('height', y + 8)
    host.replaceChildren(g)
    const told = R.sounds.filter(r => (alone || r.word.by === 'second') && at(r, state.bar, alone)).length
    readout.innerHTML = `<span>bar <b>${two(state.bar)}</b></span><span>words from the tagger <b>${told}</b> of ${R.sounds.length}</span><span>changed from ${NAMED}: <b>${changed.join(', ') || 'none'}</b></span>`
  }
  controls(plate, [['who', 'Who names', [['both', 'as the playground'], ['alone', 'the tagger alone']], 'both'], ['bar', 'Bar', 'range', { range: [.3, .8, .05], value: NAMED }]], state, draw)
  live(plate, draw)
}

// controls under a plate, as the lab's figures have them: segmented buttons and a range, each change drawing again
function controls(plate, spec, state, draw) {
  const bar = el('div', 'controls')
  for (const [key, label, options, initial] of spec) {
    if (options === 'range') {
      const [min, max, step] = initial.range, input = Object.assign(el('input'), { type: 'range', min, max, step, value: initial.value })
      const row = el('label', '', `${label} `), out = el('output', '', two(initial.value))
      input.oninput = () => { state[key] = +input.value; out.textContent = two(+input.value); draw() }
      row.append(input, out)
      bar.append(row)
      continue
    }
    const g = el('span', 'group', `${label} `), pills = el('span')
    pills.dataset.name = key
    for (const [value, text] of options) {
      const b = el('button', '', text)
      b.type = 'button'
      b.setAttribute('aria-pressed', value === initial)
      b.onclick = () => { state[key] = value; pills.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw() }
      pills.append(b)
    }
    g.append(pills)
    bar.append(g)
  }
  plate.after(bar)
}

// ── FIG 7.1 · your own sound, named by the packages as published ──────────────────────────────────────────────────
// jsDelivr's builds, pinned: in esm.sh's, @audio/neural-denoise's weights (guard.bin, beside its module) are asked of a
// path that has none (404); jsDelivr serves a package's module where its own files sit beside it
const LISTENERS = {
  first: { url: 'https://cdn.jsdelivr.net/npm/@audio/neural-denoise@0.7.0/+esm', name: 'the first listener (@audio/neural-denoise 0.7.0)' },
  second: { url: 'https://cdn.jsdelivr.net/npm/@audio/neural-tag@0.1.0/+esm', name: 'the tagger (@audio/neural-tag 0.1.0)' }
}
const modules = {}
const listener = key => modules[key] ??= import(LISTENERS[key].url).catch(e => { delete modules[key]; throw e })
const reason = e => String(e?.message ?? e).replace(/^Error: /, '').replace(/\.+$/, '').slice(0, 220)

for (const plate of plates('yours')) {
  const fig = plate.closest('figure'), drop = el('p', 'k-drop', 'Drop a sound here, or choose one below.'), result = el('div', 'k-result')
  const head = el('div', 'k-head'), canvas = el('canvas', 'k-wave'), segs = el('div', 'k-svg'), word = el('div', 'k-big'), who = el('p', 'k-who')
  const shares = el('div', 'k-shares'), tags = el('ol', 'k-tags'), notes = el('div', 'k-notes'), readout = el('div', 'readout')
  result.append(head, canvas, segs, word, who, shares, tags, notes, readout)
  result.hidden = true
  plate.append(drop, result)
  // the picks, under the plate: a sound of this page's, a file, or none
  const bar = el('div', 'controls'), pick = el('select'), file = Object.assign(el('input'), { type: 'file', accept: 'audio/*,video/*', className: 'hidden' })
  const choose = el('label', 'action', 'Choose a file'), clear = Object.assign(el('button', 'action', 'Clear'), { type: 'button' })
  pick.append(new Option('Pick a sound…', ''), ...['blackbird', 'speech', 'tone', 'noise', 'silence', 'band', 'vowels', 'chime', 'drums'].map(k => new Option(BY[k].name, k)))
  pick.setAttribute('aria-label', 'A sound of this page’s')
  choose.append(file)
  bar.append(pick, choose, clear)
  plate.after(bar)

  let run = 0, shown = null
  const reset = () => { run++; stop(); shown = null; result.hidden = true; drop.hidden = false; pick.value = ''; file.value = ''; fig.dataset.state = 'empty' }
  const note = (text, cls = '') => notes.append(el('p', cls, text))
  const draw = () => {
    if (!shown) return
    wave(canvas, shown.x, shown.rate, shown.spans, 56)
    const W = Math.max(280, segs.clientWidth), dur = shown.x.length / shown.rate, px = t => t / dur * W
    const g = svg('svg', { viewBox: `0 0 ${W} 30`, width: W, height: 30, role: 'img', 'aria-label': 'The first listener’s segments' })
    for (const { p, list } of shown.segments ?? []) for (const { kind, start, end } of list) {
      const a = px(p + start), b = px(p + end)
      g.append(svg('path', { d: `M${a + 1} 2V8H${b - 1}V2`, class: 'line' }))
      if (b - a > 44) g.append(svg('text', { x: a + 4, y: 22, class: 'mark' }, kind))
    }
    segs.replaceChildren(g)
  }
  let width = 0
  new ResizeObserver(() => { if (plate.clientWidth !== width) { width = plate.clientWidth; requestAnimationFrame(draw) } }).observe(plate)

  async function name(label, get) {
    const id = ++run, t0 = performance.now()
    stop()
    fig.dataset.state = 'listening'
    drop.hidden = true; result.hidden = false
    head.replaceChildren(el('b', '', label))
    word.textContent = '…'; word.className = 'k-big k-wait'; who.textContent = 'decoding'
    shares.replaceChildren(); tags.replaceChildren(); notes.replaceChildren(); readout.replaceChildren(); segs.replaceChildren()
    let s
    try { s = await get() } catch (e) {
      if (id !== run) return
      word.textContent = 'no sound'; word.className = 'k-big k-none'; who.textContent = ''
      note(`This browser could not decode it: ${reason(e)}`, 'k-fail')
      fig.dataset.state = 'failed'
      return
    }
    if (id !== run) return
    const parts = heard(s.channels, s.rate)
    shown = { x: mono(s), rate: s.rate, spans: parts.map(({ p, q }) => [p, q]) }
    head.append(playButton(label, () => s))
    draw()
    who.textContent = 'listening'
    const failed = {}, time = {}
    const timed = async (key, f) => { const a = performance.now(); try { return await f() } finally { time[key] = (time[key] ?? 0) + performance.now() - a } }
    // each listener, loaded on first use (silence asks neither); one that cannot be loaded is left out, and a line says so
    const lists = []
    const segments = async (x, rate) => {
      if (failed.first) return []
      try {
        if (!lists.length) who.textContent = 'the first listener is listening'
        const m = await timed('first', () => listener('first')), list = await timed('first', () => m.segments(x, rate))
        lists.push(list)
        return list
      } catch (e) { failed.first = e; return [] }
    }
    const tag = async (x, rate) => {
      who.textContent = 'the first listener has no word: asking the tagger'
      try {
        const m = await timed('second', () => listener('second'))
        return await timed('second', () => m.tag(x, rate, { top: Infinity, progress: ({ loaded, total }) => id === run && total && (who.textContent = `fetching the tagger's model: ${(loaded / 1e6).toFixed(1)} of ${(total / 1e6).toFixed(1)} MB`) }))
      } catch (e) { failed.second = e; throw e }
    }
    const said = await kindOf(parts.map(p => p.x), s.rate, { segments, tag })
    if (id !== run) return
    shown.segments = lists.length === parts.length ? parts.map(({ p }, i) => ({ p, list: lists[i] })) : null
    draw()
    const ms = performance.now() - t0
    word.textContent = said.kind || 'no word'
    word.className = said.kind ? 'k-big' : 'k-big k-none'
    const from = said.tags && source(said.tags, said.kind)
    who.textContent = said.kind === 'silence' ? 'by level: every sample under −70 dBFS; neither listener asked'
      : said.shares && !said.tags && said.kind ? 'by the first listener; the tagger not asked'
      : said.tags && said.kind ? `by the tagger${from ? `: ${from.name} ${two(from.score)}` : ''}`
      : said.tags ? `nobody: no class of ${NAMED} or more with a word here`
      : failed.second ? 'nobody: the first listener has no word, and the tagger could not be asked' : 'nobody: no listener could say'
    if (said.shares) for (const k of ['speech', 'music', 'noise']) {
      if (!said.shares[k]) continue
      const part = el('span', `k-share k-${k}`)
      part.style.flexGrow = said.shares[k]
      part.title = `${k} ${pct(said.shares[k])}`
      if (said.shares[k] >= .12) part.textContent = `${k} ${pct(said.shares[k])}`
      shares.append(part)
    }
    for (const t of said.tags ?? []) {
      const li = el('li', t === from ? 'k-from' : ''), meter = el('span', 'k-meter'), fill = el('i')
      fill.style.width = `${Math.max(0, Math.min(1, t.score)) * 100}%`
      meter.append(fill)
      li.append(el('span', 'k-tag', t.name), meter, el('span', 'k-score', two(t.score)))
      tags.append(li)
    }
    if (failed.first) note(`The first listener could not be loaded: ${reason(failed.first)}. The tagger was asked alone.`, 'k-fail')
    if (failed.second) note(`The tagger could not be loaded: ${reason(failed.second)}.`, 'k-fail')
    if (said.shares && !said.tags && said.kind) note('The tagger was not asked: the first listener had a word.')
    readout.innerHTML = `<span>the word in <b>${secs(ms)}</b></span>${time.first ? `<span>the first listener <b>${secs(time.first)}</b></span>` : ''}${time.second ? `<span>the tagger <b>${secs(time.second)}</b></span>` : ''}<span>heard <b>${parts.length === 1 ? 'whole' : parts[1].p === parts[0].q ? `whole, in ${parts.length} parts` : `${parts.length} stretches of 10 s`}</b></span>`
    fig.dataset.state = failed.first || failed.second ? 'failed' : 'named'
  }

  pick.onchange = () => { if (!pick.value) return reset(); file.value = ''; const k = pick.value; name(BY[k].name, () => samples(k)) }
  file.onchange = () => { const f = file.files[0]; if (!f) return; pick.value = ''; name(f.name, () => f.arrayBuffer().then(decode)) }
  clear.onclick = reset
  plate.addEventListener('dragover', e => { e.preventDefault(); plate.classList.add('k-over') })
  plate.addEventListener('dragleave', () => plate.classList.remove('k-over'))
  plate.addEventListener('drop', e => {
    e.preventDefault(); plate.classList.remove('k-over')
    const f = e.dataTransfer.files[0]
    if (f) { pick.value = ''; name(f.name, () => f.arrayBuffer().then(decode)) }
  })
  reset()
}

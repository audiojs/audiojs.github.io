// Figures for "What a generated track carries". Each draws the readings readings.mjs wrote (readings.json): the two
// sets a track a point, what each track's top is made of, the lines a decoder leaves, and one track to hear as it was
// generated and remastered. Drawn at the plate's own width, so a label is the size it is written at on any screen.
const R = await (await fetch(new URL('readings.json', import.meta.url))).json()
const SVG = 'http://www.w3.org/2000/svg'
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e }
const svg = (tag, attrs = {}, text) => { const e = document.createElementNS(SVG, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e }
const plates = name => document.querySelectorAll(`[data-fig="${name}"]`)
const median = v => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] }
const pct = (v, p) => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))] }
const minus = v => String(v).replace('-', '−')
// a plate drawn again whenever its width changes
const sized = (plate, draw) => { let was = 0; new ResizeObserver(() => { const w = plate.clientWidth; if (w && w !== was) { was = w; draw(w) } }).observe(plate); draw(plate.clientWidth || 640) }
// a group of buttons, one pressed
function choice(name, options, pressed, pick) {
  const g = el('span'); g.dataset.name = name
  for (const [key, label] of options) { const b = el('button', '', label); b.type = 'button'; b.setAttribute('aria-pressed', key === pressed); b.onclick = () => { for (const o of g.children) o.setAttribute('aria-pressed', o === b); pick(key) }; g.append(b) }
  return g
}

// ── fig 2.1: the two sets, a track a point ───────────────────────────────────────────────────────────────────────────
const MEASURES = {
  flat10: ['Top’s flatness', '', 2, 'Spectral flatness of 5 to 10 kHz, the 10th percentile of the louder frames. White noise reads 0.56'],
  high: ['6 to 12 kHz', 'dB', 1, 'The band’s level over the 0.5 to 2 kHz band’s'],
  pres: ['2 to 6 kHz', 'dB', 1, 'The band’s level over the 0.5 to 2 kHz band’s'],
  lra: ['Loudness range', 'LU', 1, 'EBU Tech 3342, over the middle 120 s'],
  width: ['Side over mid', 'dB', 1, 'The side signal’s level over the mid’s. A track of one channel has none'],
  loudness: ['Loudness', 'LUFS', 1, 'Integrated, ITU-R BS.1770']
}
for (const plate of plates('sets')) {
  let key = 'flat10'
  const box = el('div', 'd-svg'), controls = el('div', 'controls'), readout = el('div', 'readout')
  controls.append(choice('measure', Object.entries(MEASURES).map(([k, m]) => [k, m[0]]), key, k => { key = k; draw(plate.clientWidth) }))
  plate.append(box, controls, readout)
  const draw = w => {
    const [label, unit, digits, about] = MEASURES[key], W = Math.max(280, w - 36), left = W < 520 ? 0 : 96, H = 150, rows = [['generated', 'Generated', 46], ['real', 'By people', 106]]
    // the axis is the bulk's: from the 8th percentile of all the points to the highest, on round steps; a point under it
    // stands at its left edge (its own value in its title)
    const all = [...R.sets.generated, ...R.sets.real].map(t => t[key]).filter(v => v != null), raw = Math.max(...all) - pct(all, .08) || 1
    const step = [1, 2, 5, 10, 20, 50].map(m => m * 10 ** Math.floor(Math.log10(raw / 4))).find(s => raw / s <= 5) ?? raw / 4, lo = Math.floor(pct(all, .08) / step) * step, hi = Math.ceil(Math.max(...all) / step) * step, span = hi - lo || 1
    const x = v => left + 12 + (Math.max(lo, v) - lo) / span * (W - left - 24), s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': `${label}: each generated track and each track by people a point` })
    const real = R.sets.real.map(t => t[key]).filter(v => v != null)
    // the spread tracks by people keep: their 10th to 90th percentile
    s.append(svg('rect', { class: 'kept', x: x(pct(real, .1)), y: 18, width: Math.max(1, x(pct(real, .9)) - x(pct(real, .1))), height: H - 44 }))
    for (let v = lo; v <= hi + step / 2; v += step) s.append(svg('line', { class: 'axis', x1: x(v), x2: x(v), y1: H - 26, y2: H - 21 }), svg('text', { class: 'tick', x: x(v), y: H - 8, 'text-anchor': v === lo ? 'start' : v > hi - step / 2 ? 'end' : 'middle' }, `${minus(+v.toFixed(2))}${v > hi - step / 2 && unit ? ` ${unit}` : ''}`))
    s.append(svg('line', { class: 'axis', x1: left + 12, x2: W - 12, y1: H - 26, y2: H - 26 }))
    for (const [set, name, y] of rows) {
      const vals = R.sets[set].filter(t => t[key] != null), m = median(vals.map(t => t[key]))
      if (left) s.append(svg('text', { class: 'name', x: 0, y: y + 4 }, name))
      else s.append(svg('text', { class: 'head', x: 12, y: y - 16 }, name))
      // (points that share a place stand over each other: three rows of them)
      const seen = new Map()
      for (const t of vals) {
        const px = Math.round(x(t[key]) / 7), n = seen.get(px) ?? 0; seen.set(px, n + 1)
        const c = svg('circle', { class: set === 'real' ? 'dot real' : 'dot', cx: x(t[key]), cy: y + [0, -8, 8, -16, 16][n % 5], r: 3.5 })
        c.append(svg('title', {}, `${t.name}${t.by ? `, ${t.by}` : ''}: ${minus(t[key].toFixed(digits))}${unit ? ` ${unit}` : ''}`)); s.append(c)
      }
      s.append(svg('line', { class: 'mid', x1: x(m), x2: x(m), y1: y - 22, y2: y + 22 }), svg('text', { class: 'mark', x: x(m) + 5, y: y - 15 }, minus(m.toFixed(digits))))
    }
    box.replaceChildren(s)
    const g = R.sets.generated.map(t => t[key]).filter(v => v != null); let more = 0, n = 0
    for (const a of g) for (const b of real) { n++; more += a > b ? 1 : a === b ? .5 : 0 }
    readout.replaceChildren(el('span', '', about), Object.assign(el('span'), { innerHTML: `Generated higher in <b>${Math.round(100 * more / n)} %</b> of pairs` }), el('span', '', 'The band: what tracks by people keep, 10th to 90th percentile'), ...(all.some(v => v < lo) ? [el('span', '', 'A point at the left edge lies under the axis')] : []))
  }
  sized(plate, draw)
}

// ── fig 3.1: what the top is made of ─────────────────────────────────────────────────────────────────────────────────
for (const plate of plates('top')) {
  const box = el('div', 'd-svg'); plate.append(box)
  const legend = el('div', 'readout'); legend.innerHTML = '<span><i class="d-key tones"></i>Tones</span><span><i class="d-key noise"></i>Noise</span><span><i class="d-key attacks"></i>Attacks</span><span>Shares of the power over 4.5 kHz, by <code>deconstruct()</code></span>'
  plate.append(legend)
  sized(plate, w => {
    const W = Math.max(280, w - 36), cols = W < 640 ? 1 : 2, gap = 28, cw = (W - gap * (cols - 1)) / cols, name = Math.min(170, cw * .42), row = 16
    const sets = [['Generated', [...R.tops.generated].sort((a, b) => b.noise - a.noise)], ['By people', [...R.tops.real].sort((a, b) => b.noise - a.noise)]]
    const tall = cols === 2 ? Math.max(...sets.map(s => s[1].length)) : sets.reduce((n, s) => n + s[1].length, 0) + 2, H = 24 + tall * row + (cols === 1 ? 24 : 0)
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': 'Each track’s power over 4.5 kHz in three parts: tones, noise, attacks' })
    let y0 = 0
    sets.forEach(([title, tracks], i) => {
      const x0 = cols === 2 ? i * (cw + gap) : 0, bar = cw - name - 8, m = median(tracks.map(t => t.noise))
      if (cols === 1 && i) y0 += 24
      s.append(svg('text', { class: 'head', x: x0, y: y0 + 11 }, `${title}: noise ${Math.round(100 * m)} % in the middle of the set`))
      tracks.forEach((t, k) => {
        const y = y0 + 22 + k * row, g = svg('g')
        const label = svg('text', { class: 'name', x: x0, y: y + 10 }, t.name.length > name / 6.6 ? t.name.slice(0, Math.floor(name / 6.6) - 1) + '…' : t.name)
        let x = x0 + name + 8
        for (const part of ['tones', 'noise', 'attacks']) { const wd = Math.max(0, t[part] * bar); g.append(svg('rect', { class: `part ${part}`, x, y: y + 1, width: Math.max(0, wd - 1), height: row - 4 })); x += wd }
        g.append(svg('title', {}, `${t.name}${t.by ? `, ${t.by}` : ''}: tones ${Math.round(100 * t.tones)} %, noise ${Math.round(100 * t.noise)} %, attacks ${Math.round(100 * t.attacks)} %`))
        s.append(label, g)
      })
      if (cols === 1) y0 += 22 + tracks.length * row
    })
    box.replaceChildren(s)
  })
}

// ── fig 4.1: the lines a decoder leaves ──────────────────────────────────────────────────────────────────────────────
for (const plate of plates('lines')) {
  const box = el('div', 'd-svg'), readout = el('div', 'readout'); plate.append(box, readout)
  const t = R.lines.suno.tallest
  readout.innerHTML = `<span>The averaged spectrum less its lower hull, 5 to 16 kHz, in steps of 25 Hz</span><span>In the accent: the steps at multiples of 200 Hz</span><span>The tallest of Suno’s here, at ${(t.hz / 1000).toFixed(1)} kHz: <b>${minus(t.line.toFixed(0))} dBFS</b>, in a band that holds <b>${minus(t.band.toFixed(0))} dBFS</b> of music</span>`
  sized(plate, w => {
    const W = Math.max(280, w - 36), rows = [['suno', R.lines.suno], ['udio', R.lines.udio], ['real', R.lines.real]], h = 84, H = rows.length * (h + 26) + 22, top = 10
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': 'Peaks of the averaged spectrum over its lower hull, 5 to 16 kHz: a track from Suno, one from Udio, one by a person' })
    const x = f => (f - 5000) / 11000 * W
    rows.forEach(([key, l], i) => {
      const y0 = i * (h + 26) + 18, y = v => y0 + h - Math.min(top, v) / top * h
      s.append(svg('text', { class: 'head', x: 0, y: y0 - 6 }, `${l.name}, ${l.by}`), svg('line', { class: 'axis', x1: 0, x2: W, y1: y0 + h, y2: y0 + h }))
      // a step that holds a multiple of 200 Hz in the accent, the others in the plate's second ink: in every plot alike
      let on = '', off = ''
      l.residue.forEach((v, k) => { const f = l.from + k * l.step, px = x(f + l.step / 2), bar = `M${px.toFixed(1)} ${(y0 + h).toFixed(1)}V${y(v).toFixed(1)}`; if (f % 200 === 0) on += bar; else off += bar })
      s.append(svg('path', { class: 'line', d: off }), svg('path', { class: 'line hot', d: on }))
      s.append(svg('text', { class: 'tick', x: W, y: y0 + 4, 'text-anchor': 'end' }, `${top} dB`))
    })
    for (let f = 5000; f <= 16000; f += W < 520 ? 2000 : 1000) s.append(svg('text', { class: 'tick', x: x(f), y: H - 4, 'text-anchor': f === 5000 ? 'start' : f === 16000 ? 'end' : 'middle' }, `${f / 1000} kHz`))
    box.replaceChildren(s)
  })
}

// ── fig 6.1: one track, as generated and remastered, at one level ────────────────────────────────────────────────────
for (const plate of plates('hear')) {
  const S = R.sounds[0], quiet = Math.min(S.loudness.before, S.loudness.after)
  const takes = [{ key: 'before', label: 'As generated', url: new URL(S.before, import.meta.url), lufs: S.loudness.before }, { key: 'after', label: 'Remastered', url: new URL(S.after, import.meta.url), lufs: S.loudness.after }]
  let ctx = null, heard = 'before', playing = false, started = 0, offset = 0, raf = 0
  const head = el('div', 'd-head'), play = el('button', 'play', 'Play'), name = el('div', 'd-what'), bar = el('div', 'd-bar'), fill = el('i'), time = el('span', 'd-time', '0:00')
  play.type = 'button'
  name.innerHTML = `<b></b><small></small>`; name.firstChild.textContent = S.title; name.lastChild.innerHTML = `${S.credit.replace('Wikimedia Commons', `<a href="${S.page}">Wikimedia Commons</a>`)}`
  bar.append(fill); head.append(play, name, bar, time)
  const said = el('p', 'd-said'), list = el('ol', 'd-stages')
  for (const g of S.stages) { const li = el('li'); li.append(el('code', '', g.call), el('span', '', g.why[0].toUpperCase() + g.why.slice(1))); list.append(li) }
  const controls = el('div', 'controls')
  const show = () => { plate.dataset.heard = heard; said.textContent = heard === 'before' ? 'As it came from the generator.' : 'Through deslop(): the two stages under this, as it planned them for this track.' }
  controls.append(choice('version', takes.map(t => [t.key, t.label]), heard, k => { heard = k; show(); if (playing) level() }), el('span', 'hint', 'Both at one level: the louder is turned down to the other'))
  plate.append(head, said, list, controls)
  const len = () => takes[0].buffer?.duration ?? S.seconds
  const position = () => playing ? (offset + Math.max(0, ctx.currentTime - started)) % len() : offset
  const level = () => { const now = ctx.currentTime; for (const t of takes) { const g = t.key === heard ? 10 ** ((quiet - t.lufs) / 20) : 0; t.gain.gain.cancelScheduledValues(now); t.gain.gain.setValueAtTime(t.gain.gain.value, now); t.gain.gain.linearRampToValueAtTime(g, now + .02) } }
  const paint = () => { const p = position(); fill.style.width = `${100 * p / len()}%`; time.textContent = `0:${String(Math.floor(p)).padStart(2, '0')}`; if (playing) raf = requestAnimationFrame(paint) }
  const stop = () => { if (playing) offset = position(); for (const t of takes) { try { t.node?.stop() } catch {} t.node = null } playing = false; cancelAnimationFrame(raf); play.textContent = 'Play'; paint() }
  async function start() {
    ctx ??= new AudioContext(); await ctx.resume()
    play.textContent = 'Loading'
    await Promise.all(takes.map(async t => { t.buffer ??= await ctx.decodeAudioData(await (await fetch(t.url)).arrayBuffer()) }))
    const at = ctx.currentTime + .03
    for (const t of takes) { t.node = new AudioBufferSourceNode(ctx, { buffer: t.buffer, loop: true }); t.gain = new GainNode(ctx, { gain: t.key === heard ? 10 ** ((quiet - t.lufs) / 20) : 0 }); t.node.connect(t.gain).connect(ctx.destination); t.node.start(at, offset % t.buffer.duration) }
    started = at; playing = true; play.textContent = 'Pause'; paint()
  }
  play.onclick = () => playing ? stop() : start().catch(e => { play.textContent = 'Play'; said.textContent = `It did not play: ${e.message}` })
  bar.onpointerdown = e => { const r = bar.getBoundingClientRect(), was = playing; stop(); offset = Math.max(0, Math.min(len() - .01, len() * (e.clientX - r.left) / r.width)); paint(); if (was) start() }
  show()
}

// ── the plans' table: what was planned for each of the fourteen ──────────────────────────────────────────────────────
for (const body of document.querySelectorAll('[data-rows="plans"]')) {
  for (const p of R.plans) {
    const tr = el('tr'), shaped = p.stages.filter(s => !s.startsWith('.normalize'))
    tr.append(el('td', '', p.name), el('td', '', `${p.style}, ${p.made}`), el('td', 'n', p.flat.toFixed(2)))
    const td = el('td'); if (shaped.length) for (const s of shaped) td.append(el('code', '', s), document.createElement('br')); else td.append(el('span', 'none', 'the level alone'))
    tr.append(td); body.append(tr)
  }
}
for (const e of document.querySelectorAll('[data-reading]')) {
  const g = R.tops.generated.map(t => t.noise), r = R.tops.real.map(t => t.noise)
  const says = { 'noise-generated': `${Math.round(100 * median(g))} %`, 'noise-real': `${Math.round(100 * median(r))} %`, made: R.made, audio: R.audio }
  if (says[e.dataset.reading]) e.textContent = says[e.dataset.reading]
}

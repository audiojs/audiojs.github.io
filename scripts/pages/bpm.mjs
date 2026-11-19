// BPM finder: the tempo of a song, a loop or a beat, read by @audio/beat (spectral-flux onsets, a comb over their
// autocorrelation, beats placed by dynamic programming), each 10-second stretch on its own so a change of tempo shows;
// the beats drawn over the waveform and played as a click with the file; tap tempo. The analysis runs in a worker. The
// pure functions below are exported for scripts/pages/bpm.test.mjs and serialized into the worker and the page by
// their source text, one source for all three.
import { drop, src, pkg } from '../page-helpers.mjs'

const BEAT = src('@audio/beat', '3.1.0')

// ── pure functions (self-contained: each is copied into the worker and the page with String(fn)) ──

// The reading's settings: stretches of `win` s, `hop` s apart; a stretch has a beat where its clarity is `clear` or
// more; two tempos are one within `tol` of each other; a tempo holds where `run` stretches in a row read it; a sound
// under `min` s has too few beats; a stretch of beats under `fit` s keeps the comb's whole BPM, too few beats to draw a
// line through
export const O = { win: 10, hop: 2.5, clear: 0.3, tol: 0.04, run: 3, min: 2, fit: 6 }

// The onset strength less its mean over the `q` frames around it, what falls under that mean set to nothing: Davies and
// Plumbley's adaptive threshold (TASLP 2007, §II-B: 16 frames of 11.6 ms), so a slow swell is no onset
export function rectify(odf, q) {
  const n = odf.length, out = new Float64Array(n), c = new Float64Array(n + 1), h = q >> 1
  for (let i = 0; i < n; i++) c[i + 1] = c[i] + odf[i]
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - h), b = Math.min(n, i + h + 1); out[i] = Math.max(0, odf[i] - (c[b] - c[a]) / (b - a)) }
  return out
}
// How much of `x` repeats `lag` frames later: its autocorrelation there over its autocorrelation at none, its mean
// taken out first, the best within a frame either side (a beat falls between frames); 0 where nothing repeats, 1 for a
// pulse repeating exactly
export function clarity(x, lag) {
  const n = x.length
  if (!(lag > 0) || lag + 2 >= n) return 0
  let m = 0
  for (let i = 0; i < n; i++) m += x[i] / n
  const ac = k => { let s = 0; for (let i = 0; i + k < n; i++) s += (x[i] - m) * (x[i + k] - m); return s / (n - k) }
  const r0 = ac(0)
  if (!(r0 > 0)) return 0
  let best = 0
  for (let d = -1; d <= 1; d += 0.5) { const t = lag + d, k = Math.floor(t), f = t - k; best = Math.max(best, (ac(k) * (1 - f) + ac(k + 1) * f) / r0) }
  return Math.min(1, best)
}
// A tempo in the octave of `ref`: doubled or halved where it lies within 6 % of an octave of it, else as it is
export function fold(bpm, ref) {
  if (!(bpm > 0) || !(ref > 0)) return bpm
  const k = Math.round(Math.log2(ref / bpm))
  return k && Math.abs(Math.log2(ref / bpm) - k) < Math.log2(1.06) ? bpm * 2 ** k : bpm
}
// The line through beat times (s) about `period` s apart: each beat numbered by the beats between it and the one before,
// those more than a quarter period off the line left out and the line drawn again; `fixed` keeps the period and finds
// where the line starts. { t0, period }
export function fit(beats, period, fixed = false) {
  let pts = [], k = 0
  beats.forEach((t, i) => { if (i) k += Math.max(1, Math.round((t - beats[i - 1]) / period)); pts.push([k, t]) })
  let t0 = beats[0], p = period
  for (let round = 0; round < 4 && pts.length > 1; round++) {
    let mx = 0, my = 0, sxy = 0, sxx = 0
    for (const [x, y] of pts) { mx += x / pts.length; my += y / pts.length }
    for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2 }
    if (!fixed && sxx) p = sxy / sxx
    t0 = my - p * mx
    const kept = pts.filter(([x, y]) => Math.abs(y - t0 - p * x) < p / 4)
    if (kept.length === pts.length || kept.length < 2) break
    pts = kept
  }
  return { t0, period: p }
}
// The middle value
export function median(a) { const s = [...a].sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2 }

// The beat of a mono sound, by @audio/beat (`B`, the module): its tempo over the whole and in every stretch of `o.win` s,
// how clear each stretch's beat is, the stretches that agree on a tempo grouped into parts, and in each part an even grid
// of beats drawn through the beats the package places. { kind: 'beat' | 'none' | 'short' | 'silent', … }
export function analyse(mono, fs, B, o) {
  const { spectralFlux, combTempo, beatTrack, ODF } = B, seconds = mono.length / fs
  if (seconds < o.min) return { kind: 'short', seconds }
  const sf = spectralFlux(mono, { fs })
  if (!sf.nFrames) return { kind: 'silent', seconds }
  const n = sf.nFrames, rate = fs / sf.hopSize
  // (the package stamps an onset frame with the time it starts; the onset it holds sits at its middle)
  const late = sf.frameSize / 2 / fs
  const part = (a, b) => ({ fs, [ODF]: { ...sf, odf: sf.odf.subarray(a, b), nFrames: b - a } })
  const near = (a, b) => Math.abs(Math.log(a / b)) < Math.log(1 + o.tol)
  // the grid of a stretch or a part, from frame a to b: the line through the beats the package places there (one it
  // put at 0 is its own reach back to the start, not a beat it found); where they are too few, or the line strays over
  // 3 % from the comb's whole BPM, that BPM's period through them
  const line = (a, b, bpm) => {
    const beats = [...beatTrack(null, { ...part(a, b), bpm }).beats].filter(t => t > 0)
    if (beats.length < 2) return { t0: beats[0] ?? 0, period: 60 / bpm }
    const l = fit(beats, 60 / bpm, (b - a) / rate < o.fit || beats.length < 4)
    return Math.abs(l.period * bpm / 60 - 1) > 0.03 ? fit(beats, 60 / bpm, true) : l
  }
  const x = rectify(sf.odf, Math.round(0.186 * rate)), W = Math.min(n, Math.round(o.win * rate)), H = Math.round(o.hop * rate)
  const ref = combTempo(null, part(0, n)).bpm, starts = []
  for (let s = 0; s + W < n; s += H) starts.push(s)
  starts.push(n - W)
  const wins = starts.map(s => {
    const e = s + W, { bpm } = combTempo(null, part(s, e)), c = bpm ? clarity(x.subarray(s, e), rate * 60 / bpm) : 0
    return { s, e, at: (s + e) / 2 / rate + late, bpm: c >= o.clear ? fold(60 / line(s, e, bpm).period, ref) : bpm, c }
  })
  const clear = wins.filter(w => w.c >= o.clear)
  if (!clear.length || clear.length < wins.length / 4) return { kind: 'none', seconds, clarity: Math.max(...wins.map(w => w.c)), stretches: wins.length, clear: clear.length }
  // stretches in a row that agree on a tempo are a run; a run of fewer than `o.run` stretches (15 s) is let go, a misread
  // or a passing figure, unless none is longer, and runs on either side of it that agree are one
  const runs = []
  for (const w of clear) { const r = runs.at(-1); r && near(w.bpm, r.bpm) ? (r.wins.push(w), r.bpm = median(r.wins.map(v => v.bpm))) : runs.push({ bpm: w.bpm, wins: [w] }) }
  const long = runs.filter(r => r.wins.length >= o.run), kept = []
  for (const r of long.length ? long : [runs.reduce((a, b) => b.wins.length > a.wins.length ? b : a)]) {
    const last = kept.at(-1)
    last && near(last.bpm, r.bpm) ? (last.wins.push(...r.wins), last.bpm = median(last.wins.map(v => v.bpm))) : kept.push({ ...r, wins: [...r.wins] })
  }
  // a part runs from its first stretch's start to its last one's end, or to halfway to the next part's first stretch
  const mid = (a, b) => Math.round((a.s + a.e + b.s + b.e) / 4)
  const parts = kept.map((r, i) => {
    const a = i ? mid(kept[i - 1].wins.at(-1), r.wins[0]) : r.wins[0].s, b = i < kept.length - 1 ? mid(r.wins.at(-1), kept[i + 1].wins[0]) : r.wins.at(-1).e
    const l = line(a, b, r.bpm)
    return { from: a ? a / rate + late : 0, to: b < n ? b / rate + late : seconds, t0: l.t0 + a / rate + late, period: l.period, bpm: 60 / l.period }
  })
  // the tempo over time: every stretch of the parts, in the octave of the part that lasts longest
  const main = parts.reduce((a, b) => b.to - b.from > a.to - a.from ? b : a), curve = kept.flatMap(r => r.wins).map(w => [w.at, fold(w.bpm, main.bpm)])
  const tempos = curve.map(c => c[1])
  return { kind: 'beat', seconds, bpm: main.bpm, clarity: median(clear.map(w => w.c)), steady: parts.length === 1, parts, curve, lo: Math.min(...tempos), hi: Math.max(...tempos), stretches: wins.length, clear: clear.length }
}
// The beats of a part counted at `k` times its tempo (½, 1, 2) between its ends; at the sound's start, a beat found a
// little before 0 is the one at 0
export function grid(part, k = 1) {
  const p = part.period / k, out = [], lo = part.from || -p / 4
  for (let t = part.t0 - Math.floor((part.t0 - lo) / p) * p; t < part.to; t += p) out.push(Math.max(0, t))
  return out
}
// The tempo of taps (ms, in order), as the metronome keeps it (scripts/pages/metronome.mjs tapTempo): the median gap of
// the last eight since a pause longer than `gap` ms; with it how many taps count and how far the tempo of each gap
// strays from their mean (the standard deviation, BPM). null under two taps
export function tapped(taps, gap = 2000) {
  let from = 0
  for (let i = 1; i < taps.length; i++) if (taps[i] - taps[i - 1] > gap) from = i
  const t = taps.slice(Math.max(from, taps.length - 8)), d = t.slice(1).map((x, i) => x - t[i])
  if (!d.length) return null
  const each = d.map(g => 60000 / g), mean = each.reduce((a, b) => a + b, 0) / each.length
  return { bpm: 60000 / median(d), taps: t.length, spread: Math.sqrt(each.reduce((a, b) => a + (b - mean) ** 2, 0) / each.length) }
}
// A tempo to a tenth of a BPM, a whole one without its .0
export function fmtBpm(x) { return (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '') }

const PURE = [rectify, clarity, fold, fit, median, analyse, grid, tapped, fmtBpm].map(String).join('\n')
const ref = n => `<sup><a href="#r${n}">${n}</a></sup>`

export default {
  slug: 'bpm', order: 51,
  name: 'BPM finder', short: 'The tempo of a song or a loop, its beats on the waveform, a click on them; tap tempo',
  title: 'BPM finder: find the tempo of a song, or tap it in',
  description: 'Find the BPM of a song, a loop or a beat in your browser: the tempo with its half and double, the beats drawn on the waveform, a click on them to check by ear, the tempo over time. Or tap the tempo in. Nothing is uploaded.',
  lead: 'Drop a song, a loop or a beat: its tempo, its beats on the waveform, a click on them to check it by ear. Or tap the tempo in.',
  powered: ['@audio/beat'], repo: 'https://github.com/audiojs/beat',
  body: drop('Drop a song, a loop or a beat here') + `
    <style>
      .report > div:has(> .v.tempo) { grid-column: 1 / -1; }
      .report .v.tempo { font-size: clamp(56px, 13vw, 96px); letter-spacing: -.04em; line-height: 1; }
      .report .v.tempo small { font-size: var(--fs-md); }
      .report .v.none { font-size: var(--fs-lg); }
      .report .lv { display: inline-flex; margin-top: 4px; border: 1px solid var(--c-rule); border-radius: 6px; overflow: hidden; background: var(--c-paper); }
      .report .lv button { min-width: 3.4em; padding: 8px 10px; border: 0; background: transparent; color: var(--c-ink); font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; }
      .report .lv button + button { border-left: 1px solid var(--c-rule); }
      .report .lv button small { margin: 0 0 0 .25em; color: inherit; opacity: .7; }
      .report .lv button[aria-pressed=true] { background: var(--c-ink); color: var(--c-paper); }
      .beats { padding: 16px 20px 20px; }
      .beats .wave { position: relative; height: 128px; cursor: pointer; touch-action: pan-y; }
      .beats .over { position: relative; height: 36px; margin-top: 10px; cursor: pointer; touch-action: pan-y; }
      .beats .curve { position: relative; height: 44px; margin-top: 10px; }
      .beats canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
      .beats .over:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; border-radius: 2px; }
      .beats .label { display: flex; justify-content: space-between; gap: 12px; margin-top: 4px; font-size: var(--fs-xs); font-weight: 500; color: var(--c-mute); font-variant-numeric: tabular-nums; }
      .beats .ctl { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin-top: 16px; font-size: var(--fs-sm); font-weight: 500; }
      .beats .ctl .btn { min-width: 6.5em; justify-content: center; }
      .beats .ctl label { display: inline-flex; align-items: center; gap: 8px; }
      .beats .ctl input { width: 18px; height: 18px; margin: 0; accent-color: var(--c-ink); }
      .beats .time { margin-left: auto; color: var(--c-mute); font-variant-numeric: tabular-nums; }
      #tapper h2 { font-size: var(--fs-md); font-weight: 700; letter-spacing: -.01em; }
      #tapper .big small { font-size: var(--fs-md); font-weight: 600; letter-spacing: 0; color: var(--c-mute); margin-left: .2em; }
      #tapper .big.idle { color: var(--c-rule); }
      #tapper #tap { min-width: 9em; min-height: 56px; justify-content: center; font-size: var(--fs-md); touch-action: manipulation; user-select: none; -webkit-user-select: none; }
      #tapper #tap.hit { opacity: .7; }
      #tapper .keys { margin: 18px 0 0; font-size: var(--fs-xs); color: var(--c-mute); }
      #tapper kbd { font: inherit; padding: 0 .35em; border: 1px solid var(--c-rule); border-radius: 3px; }
    </style>
    <section class="live" id="tapper" aria-labelledby="tapper-h">
      <h2 id="tapper-h">Tap tempo</h2>
      <div class="big idle" id="tapv" aria-live="polite">–</div>
      <div class="sub" id="taps">Tap along on the beat, twice or more</div>
      <div class="actions"><button class="btn" id="tap" type="button">Tap</button></div>
      <p class="keys"><kbd>Space</kbd> or <kbd>T</kbd> taps too; a pause of 2 s starts over</p>
    </section>`,
  worker: `
const lib = import('${BEAT}')
const O = ${JSON.stringify(O)}
${PURE}
export default async function process(a) { return analyse(a.channelData[0], a.sampleRate, await lib, O) }
`,
  tool: { busy: 'Finding the beat…' },
  script: `
    ${PURE}
    const run = workerRunner(PROCESS)
    const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

    // ── tap tempo: the button pressed, or Space or T outside a field; the reading kept until a tap after a pause ──
    const tapEl = $('tap'), tapV = $('tapv'), tapsEl = $('taps')
    let taps = [], pause = 0
    function tap(at) {
      taps = [...taps, at].slice(-16)
      const r = tapped(taps)
      tapEl.classList.add('hit'); setTimeout(() => tapEl.classList.remove('hit'), 80)
      clearTimeout(pause); pause = setTimeout(() => { if (taps.length > 1) tapsEl.textContent += '. Paused: the next tap starts over' }, 2000)
      if (!r) { tapV.innerHTML = '–'; tapV.classList.add('idle'); tapsEl.textContent = 'One tap: keep going'; return }
      tapV.classList.remove('idle')
      tapV.innerHTML = Math.round(r.bpm) + '<small>BPM</small>'
      tapsEl.textContent = r.taps < 4 ? r.taps + ' taps: a few more' : 'Last ' + r.taps + ' taps, ±' + fmtBpm(r.spread) + ' BPM tap to tap'
    }
    tapEl.addEventListener('pointerdown', e => { if (e.button === 0) tap(e.timeStamp) })
    tapEl.addEventListener('click', e => { if (e.detail === 0) tap(e.timeStamp) })
    // (T anywhere but where it is typed; Space where it presses nothing else)
    addEventListener('keydown', e => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.key !== ' ' && e.key !== 't' && e.key !== 'T')) return
      if (e.target.closest?.('input, select, textarea, [contenteditable]')) return
      if (e.key === ' ' && e.target.closest?.('button, a, summary, [role=slider], [tabindex]')) return
      e.preventDefault(); tap(e.timeStamp)
    })

    // ── a sound played with a click on its beats: the file and the clicks on one audio clock, the clicks laid AHEAD s
    // ahead every TICK ms ──
    const AHEAD = 0.15, TICK = 25
    let ctx = null
    function player(a, onTick) {
      let buf = null, src = null, out = null, at = 0, from = 0, timer = 0, raf = 0, next = 0, beats = [], click = true, starting = false
      const pos = () => src ? Math.min(a.duration, from + Math.max(0, ctx.currentTime - at)) : from
      function blip() {
        const n = Math.round(0.03 * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0)
        for (let i = 0; i < n; i++) d[i] = 0.6 * Math.sin(2 * Math.PI * 1800 * i / ctx.sampleRate) * Math.exp(-i / ctx.sampleRate / 0.006)
        return b
      }
      let tick = null
      function lay() {
        const end = ctx.currentTime + AHEAD
        while (next < beats.length && at + beats[next] - from < end) {
          const when = at + beats[next] - from
          if (click && when >= ctx.currentTime) { const s = ctx.createBufferSource(); s.buffer = tick; s.connect(out); s.start(when) }
          next++
        }
      }
      function frame() { onTick(pos()); if (src) raf = requestAnimationFrame(frame) }
      function stop(keep = true) {
        if (!src) return
        from = keep ? pos() : 0
        src.onended = null; src.stop(); src.disconnect(); out.disconnect(); src = out = null
        clearInterval(timer); cancelAnimationFrame(raf); onTick(from)
      }
      async function play() {
        if (src || starting) return
        // (made and resumed in the press itself: Safari lets a page's sound start only there)
        if (!ctx) { if (navigator.audioSession) navigator.audioSession.type = 'playback'; ctx = new AudioContext({ latencyHint: 'interactive' }) }
        const resumed = ctx.resume()
        buf ??= (() => { const b = ctx.createBuffer(a.channels, a.channelData[0].length, a.sampleRate); a.channelData.forEach((c, i) => b.copyToChannel(c, i)); return b })()
        tick ??= blip()
        starting = true
        try { await resumed } finally { starting = false }
        if (from >= a.duration - 0.05) from = 0
        out = ctx.createGain(); out.connect(ctx.destination)
        src = ctx.createBufferSource(); src.buffer = buf; src.connect(out)
        at = ctx.currentTime + 0.05; src.start(at, from)
        src.onended = () => { stop(false); onEnd() }
        next = beats.findIndex(t => t >= from); if (next < 0) next = beats.length
        lay(); timer = setInterval(lay, TICK); raf = requestAnimationFrame(frame)
      }
      let onEnd = () => {}
      return {
        play, stop, pos, get playing() { return !!src }, set ended(f) { onEnd = f },
        seek(t) { const was = !!src; stop(); from = Math.max(0, Math.min(a.duration, t)); onTick(from); if (was) play() },
        beats(b) { beats = b; if (src) { next = beats.findIndex(t => t >= pos() + AHEAD); if (next < 0) next = beats.length } },
        click(on) { click = on },
      }
    }

    // ── the result: the report, and the waveform with its beats, an overview to move in, the tempo over time ──
    // the highest sample in each of a sound's slices of 1/RES s and the lowest, over the sound's peak: what the waveform
    // is drawn from, as tall as the box at its loudest
    const RES = 200
    function peaks(mono, fs) {
      const per = fs / RES, m = Math.ceil(mono.length / per), lo = new Float32Array(m), hi = new Float32Array(m)
      let top = 0
      for (let j = 0; j < m; j++) { let a = 0, b = 0; for (let i = Math.floor(j * per), e = Math.min(mono.length, Math.floor((j + 1) * per)); i < e; i++) { const v = mono[i]; if (v < a) a = v; if (v > b) b = v } lo[j] = a; hi[j] = b; top = Math.max(top, b, -a) }
      if (top) for (let j = 0; j < m; j++) { lo[j] /= top; hi[j] /= top }
      return { lo, hi }
    }
    // a box's canvas at the screen's pixels, cleared (sized again only where the box has changed)
    function canvasOf(box) {
      const c = box.querySelector('canvas'), r = box.getBoundingClientRect(), k = devicePixelRatio || 1, w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k))
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
      const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, 0, 0)
      return { g, w: r.width, h: r.height }
    }
    // a span of the waveform, from t0 to t1 s, over the box's width, h tall from top
    function wave(g, w, h, pk, t0, t1, ink, top = 0) {
      g.fillStyle = ink
      for (let x = 0; x < w; x++) {
        const a = Math.floor((t0 + (t1 - t0) * x / w) * RES), b = Math.max(a + 1, Math.floor((t0 + (t1 - t0) * (x + 1) / w) * RES))
        let lo = 0, hi = 0
        for (let j = a; j < b && j < pk.hi.length; j++) { if (pk.lo[j] < lo) lo = pk.lo[j]; if (pk.hi[j] > hi) hi = pk.hi[j] }
        const y0 = top + h / 2 - hi * h / 2, y1 = top + h / 2 - lo * h / 2
        g.fillRect(x, y0, 1, Math.max(1, y1 - y0))
      }
    }
    function view(a, mono, r) {
      const dur = a.duration, pk = peaks(mono, a.sampleRate), beat = r.kind === 'beat'
      let k = 1, beats = beat ? r.parts.flatMap(q => grid(q, k)) : [], at = 0
      const box = el('div', { class: 'beats' })
      box.innerHTML = '<div class="wave" aria-hidden="true"><canvas></canvas></div>'
        + '<div class="over" role="slider" tabindex="0" aria-label="Where to play from"><canvas></canvas></div>'
        + (beat && r.curve.length > 2 ? '<div class="curve" aria-hidden="true"><canvas></canvas></div><div class="label"><span>Tempo over time</span><span>' + (r.steady && r.hi - r.lo < 0.15 ? fmtBpm(r.bpm) + ' BPM throughout' : fmtBpm(r.lo) + ' to ' + fmtBpm(r.hi) + ' BPM') + '</span></div>' : '')
        + '<div class="ctl"><button class="btn" type="button" aria-pressed="false">Play</button>'
        + (beat ? '<label><input type="checkbox" checked> Click on the beats</label>' : '') + '<span class="time"></span></div>'
      const [waveEl, overEl, curveEl] = ['.wave', '.over', '.curve'].map(s => box.querySelector(s)), playEl = box.querySelector('.ctl .btn'), timeEl = box.querySelector('.time')
      const p = player(a, t => { at = t; draw() })
      p.beats(beats)
      p.ended = () => { playEl.textContent = 'Play'; playEl.setAttribute('aria-pressed', 'false') }
      // the waveform's window: as many seconds as its width shows a beat apart clearly, the play position a quarter in
      const span = w => Math.min(dur, Math.max(4, Math.min(10, w / 90)))
      function draw() {
        if (!box.isConnected) return
        const ink = css('--on-leaf-3'), hot = css('--leaf-hot'), strong = css('--on-leaf'), rule = css('--leaf-rule')
        {
          // (each beat a line behind the sound, so a hit off its beat shows beside it, and a tick over it)
          const { g, w, h } = canvasOf(waveEl), s = span(w), t0 = Math.max(0, Math.min(dur - s, at - s / 4)), x = t => Math.round((t - t0) / s * w), seen = beats.filter(b => b >= t0 && b <= t0 + s)
          g.fillStyle = hot; g.globalAlpha = 0.4
          for (const b of seen) g.fillRect(Math.max(0, x(b) - 1), 10, 2, h - 10)
          g.globalAlpha = 1
          for (const b of seen) g.fillRect(Math.max(0, x(b) - 1), 0, 2, 7)
          wave(g, w, h - 10, pk, t0, t0 + s, ink, 10)
          g.fillStyle = strong; g.fillRect(x(at), 0, 1, h)
          overEl.dataset.from = t0; overEl.dataset.to = t0 + s
        }
        {
          const { g, w, h } = canvasOf(overEl)
          wave(g, w, h, pk, 0, dur, ink)
          g.fillStyle = rule; g.fillRect(+overEl.dataset.from / dur * w, 0, (+overEl.dataset.to - +overEl.dataset.from) / dur * w, h)
          g.fillStyle = strong; g.fillRect(Math.round(at / dur * w), 0, 1, h)
        }
        if (curveEl) {
          const { g, w, h } = canvasOf(curveEl), lo = Math.min(r.lo, r.bpm) * 0.96, hi = Math.max(r.hi, r.bpm) * 1.04, y = v => h - 3 - (v - lo) / (hi - lo) * (h - 6)
          g.strokeStyle = strong; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath()
          r.curve.forEach(([t, v], i) => { const X = t / dur * w; i && r.curve[i - 1] && t - r.curve[i - 1][0] < 3 ? g.lineTo(X, y(v)) : g.moveTo(X, y(v)) })
          g.stroke()
          g.fillStyle = strong; g.fillRect(Math.round(at / dur * w), 0, 1, h)
        }
        timeEl.textContent = fmtTime(at) + ' / ' + fmtTime(dur)
        overEl.setAttribute('aria-valuemin', 0); overEl.setAttribute('aria-valuemax', dur.toFixed(1)); overEl.setAttribute('aria-valuenow', at.toFixed(1)); overEl.setAttribute('aria-valuetext', fmtTime(at) + ' of ' + fmtTime(dur))
      }
      playEl.addEventListener('click', () => {
        if (p.playing) { p.stop(); playEl.textContent = 'Play'; playEl.setAttribute('aria-pressed', 'false'); return }
        p.play(); playEl.textContent = 'Pause'; playEl.setAttribute('aria-pressed', 'true')
      })
      box.querySelector('.ctl input')?.addEventListener('change', e => p.click(e.target.checked))
      // a press on the overview plays from there; on the waveform, from that point of its window
      overEl.addEventListener('pointerdown', e => { const b = overEl.getBoundingClientRect(); p.seek((e.clientX - b.left) / b.width * dur) })
      waveEl.addEventListener('pointerdown', e => { const b = waveEl.getBoundingClientRect(); p.seek(+overEl.dataset.from + (e.clientX - b.left) / b.width * (+overEl.dataset.to - +overEl.dataset.from)) })
      overEl.addEventListener('keydown', e => {
        const to = { ArrowLeft: at - 5, ArrowRight: at + 5, Home: 0, End: dur }[e.key]
        if (to === undefined) return
        e.preventDefault(); p.seek(to)
      })
      // (drawn on the next frame: a redraw that moved the box inside the observer's own call would loop it)
      new ResizeObserver(() => requestAnimationFrame(draw)).observe(box)
      // half and double: the beats and the click follow the tempo the person counts
      const level = x => {
        k = x; beats = r.parts.flatMap(q => grid(q, k)); p.beats(beats); draw()
        const t = document.getElementById('bpm-v'); if (t) t.textContent = fmtBpm(+fmtBpm(r.bpm) * k)
        for (const b of document.querySelectorAll('#panel .lv button')) b.setAttribute('aria-pressed', String(+b.dataset.k === k))
      }
      return { box, p, level }
    }

    // ── the file: the decoded sound mixed to one channel, read in the worker; the report and the view of it ──
    let shown = null
    function report(r) {
      if (r.kind === 'silent') return [{ k: 'Tempo', v: 'No sound', cls: 'none', note: 'The file is silent: there is no beat to find.' }]
      if (r.kind === 'short') return [{ k: 'Tempo', v: 'Too short', cls: 'none', note: 'A tempo needs a few beats; this sound lasts ' + r.seconds.toFixed(1) + ' s. Tap the tempo below if you hear one.' }]
      if (r.kind === 'none') return [
        { k: 'Tempo', v: 'No steady beat', cls: 'none' },
        { k: 'Beat clarity', v: Math.round(r.clarity * 100) + '<small>%</small>', note: (r.clear ? 'Only ' + r.clear + ' of its ' + r.stretches + ' stretches of 10 s reach' : r.stretches > 1 ? 'None of its ' + r.stretches + ' stretches of 10 s reaches' : 'It does not reach') + ' the beat clarity of 30 % this page asks of a beat, so no tempo is given: a number here would be a guess. Speech, birdsong and field recordings read so. Tap the tempo below if you hear one.' },
      ]
      const lv = [0.5, 1, 2].map(x => '<button type="button" data-k="' + x + '" aria-pressed="' + (x === 1) + '">' + fmtBpm(+fmtBpm(r.bpm) * x) + (x === 1 ? '' : '<small>' + (x < 1 ? '½' : '×2') + '</small>') + '</button>').join('')
      // (over time only where there is more than one stretch of 10 s to compare)
      return [
        { k: 'Tempo', v: '<span id="bpm-v">' + fmtBpm(r.bpm) + '</span><small>BPM</small>', cls: 'tempo' },
        { k: 'Count it as', v: '<span class="lv" role="group" aria-label="Count it at half, as found, or at double">' + lv + '</span>', cls: 'list' },
        { k: 'Beat clarity', v: Math.round(r.clarity * 100) + '<small>%</small>' },
        ...(r.stretches > 1 ? [{ k: 'Over time', v: r.steady ? 'Steady' : 'Changes', ...(r.steady ? {} : { note: r.parts.map(q => fmtBpm(q.bpm) + ' from ' + fmtTime(q.from)).join(', then ') }) }] : []),
      ]
    }
    tool({
      ...TOOL,
      async process(a, o, ui) {
        const n = a.channelData[0].length, mono = new Float32Array(n)
        for (const ch of a.channelData) for (let i = 0; i < n; i++) mono[i] += ch[i] / a.channelData.length
        const r = await run({ channelData: [mono], sampleRate: a.sampleRate }, o, ui)
        shown?.p.stop()
        shown = r.kind === 'silent' ? null : view(a, mono, r)
        return { report: report(r), ...(shown ? { viz: shown.box } : {}) }
      },
    })
    // the result's sound stops when the result goes: Another file pressed, another file in, the same one read again
    const panel = $('panel'), vizRow = panel.querySelector('.viz')
    const watch = new MutationObserver(() => { if (panel.hidden || vizRow.hidden) shown?.p.stop() })
    for (const n of [panel, vizRow]) watch.observe(n, { attributes: true, attributeFilter: ['hidden'] })
    panel.addEventListener('click', e => { const b = e.target.closest('.lv button'); if (b) shown?.level(+b.dataset.k) })`,
  faq: [
    ['How does it find the tempo?', 'It measures how much the spectrum rises from one frame to the next, every 512 samples (11.6 ms at 44.1 kHz: spectral flux), finds the beat period at which those onsets repeat most (a comb over their autocorrelation, after Davies and Plumbley), and places the beats where the onsets are strongest (dynamic programming, after Ellis). The tempo shown is the even grid that best fits those beats, to a tenth of a BPM. Each 10-second stretch, every 2.5 seconds, is read the same way: that is the tempo over time.'],
    ['Why is it half or double what I expect?', 'A beat can be counted at more than one speed: a groove at 87 BPM with hi-hats on every eighth note also fits 174, and drum and bass at 174 is often felt at 87. The detector leans towards tempos near 120 and can land on either. The half and the double stand beside the tempo: press the one you count, and the marks and the click follow it.'],
    ['How sure is it?', 'Two things say it. Beat clarity is how much of the sound\'s onset strength repeats one beat later. The click tracks and drum loops this page is tested on read 64 to 83 %, five songs with drums 37 to 79 %, a recorded interview and a blackbird\'s song 15 % at most. Where fewer than a quarter of the stretches reach 30 %, the page gives no tempo rather than a guess. Over time says whether the tempo holds through the track. Then check by ear: play the file with the click on, and a wrong tempo runs away from the music within a few bars.'],
    ['Does it follow a change of tempo?', 'A change that holds, as from 100 to 140 BPM halfway through a track, reads as Changes: each part\'s tempo, where it starts to within a couple of seconds, and an even grid of beats of its own. A gradual speeding up shows in the tempo over time as a slope and is cut into steadier parts, each with an even grid. Rubato is not followed beat by beat.'],
    ['Does it find the time signature or the first beat of the bar?', 'No. Nothing here measures how many beats make a bar or which beat is the first: every beat is marked alike. Count the bar yourself against the click.'],
    ['How does tap tempo work?', 'Tap the button, or press Space or T, on the beat. The tempo is the median gap of your last eight taps, so one early or late tap does not move it; the ± figure is how far the tempo of each gap strays. A pause of two seconds starts over. Tap along while the file plays to set your count beside the page\'s.'],
    ['Is my music uploaded?', 'No. The file is decoded and analysed in this tab, by @audio/beat, which loads from esm.sh; the sound never leaves your device.'],
  ],
  seo: `
    <style>.seo ol.refs { margin-top: 12px; padding-left: 1.4em; font-size: var(--fs-xs); color: var(--c-mute); } .seo sup { line-height: 0; } .seo sup a { text-decoration: none; color: var(--c-accent); font-weight: 600; }</style>
    <h2>A BPM finder that shows its beats</h2>
    <p>A tempo on its own is hard to trust. This page draws the beats it found over the sound's waveform and plays them as a click with the file, so a wrong reading shows and is heard: marks that slide off the hits, a click that drifts from the drums. It runs ${pkg('@audio/beat')} in your browser: ${pkg('@audio/onset')} measures the onsets as spectral flux${ref(1)}, ${pkg('@audio/beat-tempo')} finds the beat period with a comb over their autocorrelation${ref(2)}${ref(3)}, and ${pkg('@audio/beat-track')} places the beats by dynamic programming${ref(4)}. The tempo is the even grid that fits those beats best, to a tenth of a BPM, so a loop made at 127.5 reads 127.5.</p>
    <h3>Half and double time</h3>
    <p>Every tempo detector meets the same question: is it 87 or 174, 70 or 140? Both are in the music; which one is the tempo depends on how you count. The page gives its reading with the half and the double beside it. Press the one you count: the beat marks and the click change with it.</p>
    <h3>Tempo over time</h3>
    <p>The sound is also read in stretches of 10 seconds, 2.5 seconds apart. Where they agree, the tempo is steady and one grid of beats runs through the track; where a run of stretches holds another tempo, the page says the tempo changes, gives each part's tempo and lays each part its own grid. Stretches with no clear beat, an intro or a break, are left out of the line.</p>
    <p>The key of the same song, its Camelot code and its chords: the <a href="/util/key-bpm/">Key finder</a>.</p>
    <h3>Limits</h3>
    <ul>
      <li>Music without a steady pulse (free time, rubato, much ambient music) has no single tempo. Where fewer than a quarter of its 10-second stretches reach a beat clarity of 30 %, the page says so and gives no number.</li>
      <li>The time signature and the first beat of the bar are not measured.</li>
      <li>Tempo is searched between 60 and 200 BPM; slower or faster music reads at its double or half, which the buttons give.</li>
      <li>A held chord of pure sine tones, a test signal with no attack at all, can read as a beat: the spectrum of steady tones still flickers from frame to frame at a fixed rate.</li>
    </ul>
    <h3>References</h3>
    <ol class="refs">
      <li id="r1">S. Dixon, “Onset Detection Revisited,” <i>Proc. DAFx</i> 2006: spectral flux.</li>
      <li id="r2">M. E. P. Davies, M. D. Plumbley, “Context-Dependent Beat Tracking of Musical Audio,” <i>IEEE TASLP</i> 15(3), 2007: the comb over the autocorrelation, the Rayleigh weighting of the period, the adaptive threshold this page measures beat clarity after.</li>
      <li id="r3">E. D. Scheirer, “Tempo and Beat Analysis of Acoustic Musical Signals,” <i>JASA</i> 103(1), 1998.</li>
      <li id="r4">D. P. W. Ellis, “Beat Tracking by Dynamic Programming,” <i>Journal of New Music Research</i> 36(1), 2007.</li>
    </ol>`,
}

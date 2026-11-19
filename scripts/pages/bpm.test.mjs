// Tests for /util/bpm/: the page's pure functions in node, then the page itself in a browser, every sound dropped into
// it one whose tempo is known by how it is made (server + ok() pattern as in the other page tests).
// Usage: node scripts/pages/bpm.test.mjs [chromium firefox webkit]
//
// Reference values: each test sound is its own reference, written here sample by sample at 44.1 kHz.
// - A click track at n BPM: a 1.5 kHz click decaying in 4 ms every 60/n s from 0 (90 BPM: every 0.667 s; 120: 0.5 s;
//   127.5: 0.4706 s; 128: 0.46875 s; 174: 0.3448 s), every fourth click twice as loud.
// - A drum loop at n BPM: a kick on beats 1 and 3, a snare on 2 and 4, a hi-hat on every beat and on every eighth note
//   between (swung: the eighth at two thirds of the beat, a triplet swing), over a steady 55 Hz drone.
// - A change of tempo: the drum loop at 100 BPM for 15 s, then at 140 for 15 s.
// - No beat: white noise; and 5 s of digital silence. Too short: 1.5 s of the drum loop.
// The comb this page runs (@audio/beat-tempo combTempo, Davies & Plumbley 2007) leans towards 120 BPM: for a loop whose
// kick and snare alternate at 174 it reads the kick-to-kick 87, and the page's double, 174, stands beside it.
import { createServer } from 'http'
import { site } from '../serve.mjs'
import * as pw from 'playwright'
import { rectify, clarity, fold, fit, median, grid, tapped, fmtBpm } from './bpm.mjs'

let pass = 0, fail = 0
const ok = (cond, msg) => { cond ? pass++ : fail++; console.log((cond ? '  √ ' : '  × ') + msg) }
const near = (a, b, tol) => Math.abs(a - b) <= tol

// ── pure functions ──
ok(fold(87, 174) === 174 && fold(240, 120) === 120 && fold(61, 120) === 122 && fold(140, 100) === 140 && fold(150, 100) === 150, 'fold: octaves brought to the reference, other ratios left alone')
{
  // beats 0.5 s apart from 0.25 s, a few ms off, the eighth missing, the twelfth 0.2 s late
  const beats = Array.from({ length: 20 }, (_, i) => 0.25 + 0.5 * i + 0.003 * Math.sin(i * 1.7)).filter((_, i) => i !== 7).map((t, i) => i === 11 ? t + 0.2 : t)
  const l = fit(beats, 0.5)
  ok(near(l.period, 0.5, 0.0005) && near(l.t0, 0.25, 0.003), `fit: a missing beat keeps its place, a stray one is left out (${l.period.toFixed(5)} s from ${l.t0.toFixed(4)} s)`)
  // 500 beats at 128 BPM read with a hint 1 % off (129 BPM): numbered beat by beat, so the hint's drift does not renumber them
  const long = Array.from({ length: 500 }, (_, i) => 1 + i * 60 / 128), m = fit(long, 60 / 129)
  ok(near(60 / m.period, 128, 0.001), `fit: 500 beats at 128 BPM through a hint of 129: ${(60 / m.period).toFixed(3)} BPM`)
  ok(fit([1, 1.5, 2.1], 0.5, true).period === 0.5, 'fit, fixed: the period kept')
}
{
  const pulse = Float64Array.from({ length: 860 }, (_, i) => i % 43 === 0 ? 1 : 0)
  let s = 7; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const noise = Float64Array.from({ length: 860 }, rand)
  ok(clarity(pulse, 43) > 0.95 && clarity(pulse, 30) < 0.1 && clarity(noise, 43) < 0.15, `clarity: a pulse every 43 frames ${clarity(pulse, 43).toFixed(2)} at 43, ${clarity(pulse, 30).toFixed(2)} at 30; noise ${clarity(noise, 43).toFixed(2)}`)
  const ramp = rectify(Float64Array.from({ length: 200 }, (_, i) => i / 200), 16), spike = rectify(Float64Array.from({ length: 200 }, (_, i) => i === 100 ? 1 : 0), 16)
  ok(Math.max(...ramp.subarray(10, 190)) < 1e-9 && near(spike[100], 1 - 1 / 17, 1e-9), 'rectify: a slow swell is no onset, a spike stands over its mean')
}
ok(median([3, 1, 2]) === 2 && median([4, 1, 3, 2]) === 2.5, 'median')
ok(String(grid({ from: 0, to: 2, t0: 0.25, period: 0.5 })) === '0.25,0.75,1.25,1.75' && String(grid({ from: 0, to: 2, t0: 0.25, period: 0.5 }, 2)) === '0,0.25,0.5,0.75,1,1.25,1.5,1.75' && String(grid({ from: 0, to: 2, t0: 0.25, period: 0.5 }, 0.5)) === '0.25,1.25', 'grid: a part\'s beats, at double and at half')
ok(tapped([]) === null && tapped([1000]) === null, 'taps: under two, no tempo')
ok(tapped([0, 500, 1000, 1500]).bpm === 120 && tapped([0, 500, 1000, 1500]).spread === 0 && tapped([0, 400]).bpm === 150, 'taps 500 ms apart: 120 BPM, no spread; 400 ms: 150')
ok(tapped([0, 500, 3000, 3600, 4200]).bpm === 100 && tapped([0, 500, 3000, 3600, 4200]).taps === 3, 'a pause over 2 s starts over: the three taps after it, 600 ms apart, 100 BPM')
{
  // (gaps 500 500 550 450 500 ms: tempos 120 120 109.09 133.33 120, their mean 120.48, their deviation √(295.5 / 5) = 7.69)
  const t = tapped([0, 500, 1000, 1550, 2000, 2500])
  ok(t.bpm === 120 && t.taps === 6 && near(t.spread, 7.69, 0.005), `one tap 50 ms late: the median gap holds 120, the gaps' tempos ±${t.spread.toFixed(2)} BPM`)
}
ok(fmtBpm(127.5) === '127.5' && fmtBpm(128.04) === '128' && fmtBpm(119.96) === '120' && fmtBpm(86.95) === '87', 'tempo to a tenth, a whole one bare')

// ── the sounds ──
const FS = 44100
let seed = 1
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1
const beatTimes = map => { const out = []; let t = 0; for (const [bpm, dur] of map) { const end = t + dur; while (t < end - 1e-9) { out.push(t); t += 60 / bpm } } return out }
const add = (d, at, fn, len) => { const i0 = Math.round(at * FS); for (let i = 0; i < len && i0 + i < d.length; i++) d[i0 + i] += fn(i / FS) }
const click = (d, t, a) => add(d, t, s => a * Math.sin(2 * Math.PI * 1500 * s) * Math.exp(-s / 0.004), 0.03 * FS)
const kick = (d, t, a) => add(d, t, s => a * Math.sin(2 * Math.PI * (50 * s + 3 * (1 - Math.exp(-s / 0.03)))) * Math.exp(-s / 0.08), 0.3 * FS)
const snare = (d, t, a) => add(d, t, s => a * (0.6 * rand() + 0.4 * Math.sin(2 * Math.PI * 190 * s)) * Math.exp(-s / 0.05), 0.2 * FS)
const hat = (d, t, a) => { let prev = 0; add(d, t, s => { const x = rand(), y = x - prev; prev = x; return a * 0.5 * y * Math.exp(-s / 0.012) }, 0.05 * FS) }
const length = map => Math.ceil(map.reduce((s, [, d]) => s + d, 0) * FS)
function clicks(map) { const d = new Float32Array(length(map)); beatTimes(map).forEach((t, i) => click(d, t, i % 4 ? 0.5 : 1)); return d }
function drums(map, swing = 0.5) {
  seed = 7
  const b = beatTimes(map), d = new Float32Array(length(map))
  b.forEach((t, i) => { const iv = (b[i + 1] ?? 2 * t - b[i - 1]) - t; (i % 2 ? snare : kick)(d, t, 0.7); hat(d, t, 0.35); hat(d, t + swing * iv, 0.25) })
  for (let i = 0; i < d.length; i++) d[i] += 0.1 * Math.sin(2 * Math.PI * 55 * i / FS)
  return d
}
function noise(sec) { seed = 3; return Float32Array.from({ length: sec * FS }, () => 0.3 * rand()) }
// a mono 16-bit WAV, its peak at 0.8 of full scale
function wav(d, name) {
  const n = d.length, b = Buffer.alloc(44 + n * 2)
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22)
  b.writeUInt32LE(FS, 24); b.writeUInt32LE(FS * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40)
  let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v))
  for (let i = 0; i < n; i++) b.writeInt16LE(peak ? Math.round(d[i] / peak * 0.8 * 32767) : 0, 44 + i * 2)
  return { name: name + '.wav', mimeType: 'audio/wav', buffer: b }
}
// what each must read: its tempo as the page writes it, the half and double beside it, steady or not
const SOUNDS = [
  ['click-90', clicks([[90, 30]]), { tempo: '90', steady: true }],
  ['click-120', clicks([[120, 30]]), { tempo: '120', steady: true }],
  ['click-127.5', clicks([[127.5, 30]]), { tempo: '127.5', steady: true }],
  ['click-128', clicks([[128, 30]]), { tempo: '128', steady: true }],
  ['click-174', clicks([[174, 30]]), { tempo: '174', steady: true }],
  ['drums-90', drums([[90, 30]]), { tempo: '90', steady: true }],
  ['drums-120', drums([[120, 30]]), { tempo: '120', steady: true }],
  ['drums-128', drums([[128, 30]]), { tempo: '128', steady: true }],
  ['drums-174', drums([[174, 30]]), { tempo: '87', levels: '43.5,87,174', steady: true }],
  ['swung-120', drums([[120, 30]], 2 / 3), { tempo: '120', steady: true }],
  ['loop-120-4s', drums([[120, 4]]), { tempo: '120' }],
  ['change-100-140', drums([[100, 15], [140, 15]]), { changes: ['100', '140'] }],
  ['noise', noise(30), { none: 'No steady beat' }],
  ['short', drums([[120, 1.5]]), { none: 'Too short' }],
  ['silence', new Float32Array(5 * FS), { none: 'No sound' }],
]

// ── the page ──
const server = createServer(site)
await new Promise(r => server.listen(0, r))
const url = `http://127.0.0.1:${server.address().port}/util/bpm/`
// every AudioBufferSourceNode started: when, from where, how long its buffer is (the file's, or a click's 30 ms)
const SPY = `{ window.__starts = []; const start = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0, ...rest) { window.__starts.push([when, offset, this.buffer.duration]); return start.call(this, when, offset, ...rest) } }`

for (const engine of process.argv.length > 2 ? process.argv.slice(2) : ['chromium']) {
  console.log(`\n▶ ${engine}`)
  const browser = await pw[engine].launch({ args: engine === 'chromium' ? ['--autoplay-policy=no-user-gesture-required'] : [] })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  await context.addInitScript(SPY)
  const page = await context.newPage(), errors = []
  page.setDefaultTimeout(60000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !/error loading dynamically imported module|^Error$/.test(m.text().trim())) errors.push(m.text()) })
  await page.goto(url)
  const tag = s => `${engine}: ${s}`
  // a sound dropped in, its reading once the report stands: each row's name and value, the half and double
  const read = async file => {
    await page.evaluate(() => { const p = document.querySelector('#panel'); if (p) p.hidden = true; document.querySelector('.report')?.replaceChildren() })
    await page.setInputFiles('#file', file)
    await page.waitForFunction(() => { const r = document.querySelector('#panel .report'), e = document.querySelector('#panel .status.err'); return e && !e.closest('[hidden]') || r && !r.hidden && r.children.length })
    return page.evaluate(() => ({
      rows: Object.fromEntries([...document.querySelectorAll('#panel .report > div')].map(d => [d.querySelector('.k').textContent, d.querySelector('.v').textContent])),
      note: [...document.querySelectorAll('#panel .report .note')].map(n => n.textContent).join(' '),
      levels: [...document.querySelectorAll('#panel .lv button')].map(b => b.firstChild.textContent).join(),
      wave: !!document.querySelector('#panel .beats .wave canvas'), clicker: !!document.querySelector('#panel .beats .ctl input'),
      err: document.querySelector('#panel .status.err')?.textContent || '',
    }))
  }
  const t0 = Date.now()
  for (const [name, d, want] of SOUNDS) {
    const r = await read(wav(d, name))
    if (want.none) { ok(r.rows.Tempo === want.none && !r.clicker && !r.err, tag(`${name}: "${r.rows.Tempo}", no click offered${r.note ? ' (' + r.note.slice(0, 80) + '…)' : ''}`)); continue }
    if (want.changes) { ok(r.rows['Over time'] === 'Changes' && want.changes.every(t => new RegExp(`\\b${t} from`).test(r.note)) && want.changes.includes(r.rows.Tempo.replace('BPM', '')), tag(`${name}: ${r.rows.Tempo}, ${r.rows['Over time']}: ${r.note}`)); continue }
    const levels = want.levels ?? [fmtBpm(+want.tempo / 2), want.tempo, fmtBpm(+want.tempo * 2)].join()
    ok(r.rows.Tempo === want.tempo + 'BPM' && r.levels === levels && (want.steady ? r.rows['Over time'] === 'Steady' : !('Over time' in r.rows)) && r.wave && r.clicker, tag(`${name}: ${r.rows.Tempo}, ${r.levels}, ${r.rows['Over time'] ?? 'one stretch'}, clarity ${r.rows['Beat clarity']}`))
  }
  console.log(`  (${SOUNDS.length} sounds read in ${((Date.now() - t0) / 1000).toFixed(1)} s)`)

  // heard: the click track at 120 played from its start; each click laid within 10 ms of a beat, the clicks 0.5 s apart
  await read(wav(clicks([[120, 30]]), 'click-120'))
  await page.evaluate(() => { window.__starts = [] })
  await page.click('#panel .beats .ctl .btn'); await page.waitForTimeout(1600)
  const heard = async () => page.evaluate(() => { const s = window.__starts, f = s.find(x => x[2] > 1); return { file: f, clicks: s.filter(x => x[2] < 1).map(x => x[0] - f[0] + f[1]) } })
  let h = await heard()
  ok(h.file && h.clicks.length >= 4 && near(h.clicks[0], 0, 0.01) && h.clicks.every(t => near(t, Math.round(t / 0.5) * 0.5, 0.01)) && h.clicks.slice(2).every((t, i) => near(t - h.clicks[i + 1], 0.5, 0.001)), tag(`the click on the beats at 120, from the first at 0: ${h.clicks.map(t => t.toFixed(3)).join(' ')} s (each within 10 ms of its beat, 0.5 s apart after the first)`))
  // counted at half: a click every 1 s from where it plays
  await page.click('#panel .lv button[data-k="0.5"]'); await page.waitForTimeout(2600)
  h = await heard()
  const late = h.clicks.filter(t => t > 2.2)
  ok(await page.textContent('#bpm-v') === '60' && late.length >= 2 && late.slice(1).every((t, i) => near(t - late[i], 1, 0.002)) && late.every(t => near(t, Math.round(t / 0.5) * 0.5, 0.01)), tag(`counted at half: 60 shown, the click every 1 s (${late.map(t => t.toFixed(3)).join(' ')})`))
  await page.click('#panel .beats .ctl .btn')
  ok(await page.getAttribute('#panel .beats .ctl .btn', 'aria-pressed') === 'false', tag('Pause: the button lets go'))
  // the click off: the file plays, no click is laid
  await page.uncheck('#panel .beats .ctl input'); await page.evaluate(() => { window.__starts = [] })
  await page.click('#panel .beats .ctl .btn'); await page.waitForTimeout(800); await page.click('#panel .beats .ctl .btn')
  h = await heard()
  ok(h.file && !h.clicks.length, tag('the click off: the file alone'))
  // Another file pressed while it plays: the sound stops
  await page.click('#panel .beats .ctl .btn'); await page.waitForTimeout(400)
  await page.evaluate(() => { window.__stopped = 0; const stop = AudioBufferSourceNode.prototype.stop; AudioBufferSourceNode.prototype.stop = function (...a) { if (this.buffer?.duration > 1) window.__stopped++; return stop.apply(this, a) } })
  await page.click('#panel button.ghost'); await page.waitForTimeout(100)
  ok(await page.evaluate(() => window.__stopped) === 1, tag('Another file pressed while it plays: the sound stops'))
  await read(wav(clicks([[120, 30]]), 'click-120'))
  // the overview moved along by the keys: 5 s a press
  await page.focus('#panel .over'); await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight')
  ok(+await page.getAttribute('#panel .over', 'aria-valuenow') === 10, tag(`Home, then → twice on the overview: ${await page.getAttribute('#panel .over', 'aria-valuetext')}`))

  // tap tempo: T five times 500 ms apart, then the button; a pause of 2 s starts over
  await page.click('h1')
  for (let k = 0; k < 5; k++) { await page.keyboard.press('t'); await page.waitForTimeout(500) }
  const tapV = +(await page.textContent('#tapv')).replace('BPM', '')
  ok(tapV >= 112 && tapV <= 121 && /Last 5 taps, ±/.test(await page.textContent('#taps')), tag(`T five times 500 ms apart: ${tapV} BPM (120, less a test runner's own delay), "${await page.textContent('#taps')}"`))
  await page.waitForTimeout(2200)
  ok(/Paused: the next tap starts over/.test(await page.textContent('#taps')), tag('after 2 s: the next tap starts over'))
  await page.click('#tap')
  ok(await page.textContent('#tapv') === '–' && await page.textContent('#taps') === 'One tap: keep going', tag('a tap after the pause: one tap, no tempo yet'))
  await page.keyboard.press('Space'); await page.waitForTimeout(50)
  ok(await page.textContent('#taps') === '2 taps: a few more', tag('Space: a second tap, once (on the page, or pressing the focused button)'))

  // layout: no sideways scroll on a phone or a desktop
  for (const [w, hgt] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: hgt })
    ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, tag(`no horizontal overflow at ${w} px`))
  }
  ok(errors.length === 0, tag('no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : '')))
  await browser.close()
}
server.close()
console.log(`\n# pass ${pass}  fail ${fail}`)
process.exit(fail ? 1 : 0)

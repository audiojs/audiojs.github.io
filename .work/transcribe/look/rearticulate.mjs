// node look/rearticulate.mjs [0|1]: Molina's even or odd clips
// What marks a syllable sung on the same pitch as the one before, where pYIN + Tony merge the two? Molina's even clips:
// at each true onset that a pYIN note spans (the note began on the true note before, of the same pitch) against frames
// in the middle of notes pYIN found alone, three features within ±25 ms: the level's fall and rise (Tony's: min over
// the window of rms[i] / max rms[i+1..i+3]), the voiced probability's dip (min prob), SuperFlux (Böck & Widmer 2013:
// log magnitude, a max filter of 3 bins over frequency, positive differences), normalised by the clip's median.
import { readFileSync } from 'node:fs'
import { decode } from '../engines.mjs'
const tr = await import((process.env.AUDIO_ROOT || process.env.HOME + '/projects/@audio') + '/pitch/packages/pitch-pyin/track.js')
const { fft } = await import((process.env.AUDIO_ROOT || process.env.HOME + '/projects/@audio') + '/pitch/node_modules/fourier-transform/index.js')
const C = new URL('../cache', import.meta.url).pathname, fs = 44100, hop = 256, N = 2048
const idx = JSON.parse(readFileSync(C + '/corpus/molina/index.json'))
const parity = +(process.argv[2] ?? 0)

function superflux(x) {
  const n = Math.floor(x.length / hop), half = N / 2, win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N))
  const re = new Float64Array(N), out = new Float64Array(n)
  let prev = null
  for (let f = 0; f < n; f++) {
    const c = f * hop
    for (let i = 0; i < N; i++) { const j = c - half + i; re[i] = j >= 0 && j < x.length ? x[j] * win[i] : 0 }
    const [R, I] = fft(re), mag = new Float64Array(half)
    for (let k = 0; k < half; k++) mag[k] = Math.log1p(100 * Math.hypot(R[k], I[k]))
    if (prev) { let s = 0; for (let k = 1; k < half - 1; k++) { const p = Math.max(prev[k - 1], prev[k], prev[k + 1]), d = mag[k] - p; if (d > 0) s += d } out[f] = s }
    prev = mag
  }
  const med = Float64Array.from(out).sort()[out.length >> 1] || 1
  return out.map(v => v / med)
}

const pos = [], neg = []
for (const [k, c] of idx.clips.entries()) {
  if (k % 2 !== parity) continue
  const x = decode(C + '/corpus/molina/' + c.audio, fs), recs = []
  const t = tr.pitchTracker({ fs }, r => recs.push({ rms: r.rms, prob: r.prob, f0: r.f0 })); t.push(x); t.end()
  const flux = superflux(x), truth = JSON.parse(readFileSync(C + '/corpus/molina/' + c.truth.truth)), est = JSON.parse(readFileSync(C + '/out/molina/pyin/' + c.id + '.json')).notes
  const feat = i => {
    let rise = Infinity, dip = 1, fl = 0
    for (let j = i - 4; j <= i + 4; j++) {
      if (j < 1 || j + 4 >= recs.length) continue
      rise = Math.min(rise, recs[j].rms / Math.max(recs[j + 1].rms, recs[j + 2].rms, recs[j + 3].rms, 1e-9))
      dip = Math.min(dip, recs[j].prob); fl = Math.max(fl, flux[j] ?? 0)
    }
    return { rise, dip, fl }
  }
  truth.forEach((r, i) => {
    const p = truth[i - 1]; if (!p || Math.abs(p.midi - r.midi) >= .5) return
    if (est.some(n => Math.abs(n.midi - r.midi) < .5 && n.time < r.time - .05 && n.time < p.time + p.duration - .02 && n.time + n.duration > r.time + .05)) pos.push(feat(Math.round(r.time * fs / hop)))
  })
  for (const n of est) {
    const r = truth.find(r => Math.abs(r.time - n.time) <= .05 && Math.abs(r.midi - n.midi) < .5)
    if (!r) continue
    for (let t = r.time + .08; t < Math.min(r.time + r.duration, n.time + n.duration) - .08; t += .1) neg.push(feat(Math.round(t * fs / hop)))
  }
}
const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return [.1, .25, .5, .75, .9].map(p => s[Math.floor(p * (s.length - 1))].toFixed(2)).join(' ') }
console.log('merged onsets', pos.length, 'inside notes', neg.length)
for (const k of ['rise', 'dip', 'fl']) console.log(k.padEnd(5), 'merged q10..90', q(pos.map(v => v[k])), ' | inside', q(neg.map(v => v[k])))
// how well each separates: the share of merged onsets caught at a threshold that passes 5 % of inside frames
for (const [k, lower] of [['rise', true], ['dip', true], ['fl', false]]) {
  const s = neg.map(v => v[k]).sort((a, b) => lower ? a - b : b - a), thr = s[Math.floor(.05 * s.length)]
  console.log(k, 'at 5% false:', thr.toFixed(3), 'catches', (pos.filter(v => lower ? v[k] < thr : v[k] > thr).length / pos.length).toFixed(2))
}

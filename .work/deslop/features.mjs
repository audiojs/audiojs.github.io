// node features.mjs out.json file... → each file's figures (the middle 120 s at most), one JSON
import { load, welch, db, mid, side, band, bandwidth, cliff, stft, dynamics } from './dsp.mjs'
import audio from '../../../audio/audio.js'
import fs_ from 'node:fs'
import path from 'node:path'
const [out, ...files] = process.argv.slice(2), rows = []
for (const file of files) {
  const { pcm, fs, channels, a } = await load(file, { seconds: 120 })
  const m = mid(pcm), P = welch(m, 16384), L = (lo, hi) => db(band(P, fs, lo, hi)), ref = L(500, 2000)
  const F = stft(m, 2048, 1024), N = 2048
  const frames = (lo, hi) => F.map(p => { let s = 0; for (let k = Math.ceil(lo * N / fs); k <= Math.floor(hi * N / fs) && k < p.length; k++) s += p[k]; return s }).sort((x, y) => x - y)
  const hf = frames(6000, 12000), q = (v, p) => v[Math.floor(v.length * p)]
  // flatness of 5-10 kHz per frame, over the louder half of frames: 10th percentile and median
  const k0 = Math.ceil(5000 * N / fs), k1 = Math.floor(10000 * N / fs), n = k1 - k0 + 1, e = F.map(p => { let s = 0; for (let k = k0; k <= k1; k++) s += p[k]; return s }), cut = [...e].sort((x, y) => x - y)[e.length >> 1], flat = []
  F.forEach((p, t) => { if (e[t] < cut) return; let lg = 0, s = 0; for (let k = k0; k <= k1; k++) { lg += Math.log(p[k] + 1e-20); s += p[k] } flat.push(Math.exp(lg / n) / (s / n)) })
  flat.sort((x, y) => x - y)
  let sm = null
  if (channels > 1) { const PS = welch(side(pcm), 16384); let ll = 0, rr = 0, lr = 0; for (let i = 0; i < pcm[0].length; i++) { ll += pcm[0][i] ** 2; rr += pcm[1][i] ** 2; lr += pcm[0][i] * pcm[1][i] } sm = { width: db(band(PS, fs, 20, 20000)) - db(band(P, fs, 20, 20000)), widthLow: db(band(PS, fs, 20, 150)) - db(band(P, fs, 20, 150)), widthHigh: db(band(PS, fs, 4000, 12000)) - db(band(P, fs, 4000, 12000)), correlation: lr / Math.sqrt(ll * rr + 1e-30) } }
  const b = audio.from(pcm, { sampleRate: fs }), dyn = dynamics(pcm, fs), cl = cliff(P, fs)
  const loudness = await b.stat('loudness'), lra = await b.stat('lra'), truepeak = await b.stat('truepeak')
  rows.push({ file: path.basename(file), fs, channels, loudness, lra, truepeak, plr: truepeak - loudness, crest: dyn.crest, clipped: dyn.clipped,
    low: L(60, 250) - ref, lowmid: L(250, 500) - ref, pres: L(2000, 6000) - ref, high: L(6000, 12000) - ref, air: L(12000, 16000) - ref,
    top: bandwidth(P, fs, 60), cliff: cl.f, cliffDrop: cl.drop, hfRange: db(q(hf, 0.5)) - db(q(hf, 0.05)), hfCrest: db(q(hf, 0.95)) - db(q(hf, 0.5)), flat10: q(flat, 0.1), flat50: q(flat, 0.5), ...sm })
  console.error(path.basename(file), 'done')
}
fs_.writeFileSync(out, JSON.stringify(rows, null, 1))
process.exit(0)

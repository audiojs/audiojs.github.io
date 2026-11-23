// node pair.mjs before after [minus] → what a processor did: lag, gain, its transfer function by third octave (median over
// time and its spread: a fixed EQ has no spread, a dynamic one does), coherence, what is new above the input's top
import { load, db, mid, side, THIRDS, hann } from './dsp.mjs'
import { fft } from '../../../audio/node_modules/fourier-transform/index.js'
const [fa, fb, fm] = process.argv.slice(2)
const A = await load(fa), B = await load(fb), fs = A.fs
const f1 = x => x.toFixed(1)
// lag by cross-correlation of the mids over ±2000 samples on a 2^17 excerpt
function lagOf(x, y, max = 2000) {
  const N = 1 << 17, s = Math.floor((Math.min(x.length, y.length) - N) / 2); let best = 0, bv = -Infinity
  for (let l = -max; l <= max; l++) { let c = 0; for (let i = max; i < N - max; i += 3) c += x[s + i] * y[s + i + l]; if (c > bv) { bv = c; best = l } }
  return best
}
const ma = mid(A.pcm), mb = mid(B.pcm), lag = lagOf(ma, mb)
console.log(`lag of after re before: ${lag} samples; lengths ${ma.length} ${mb.length}`)
const N = 4096, H = 1024, w = hann(N)
function frames(x, off = 0) { const out = []; const buf = new Float64Array(N); for (let s = 0; s + N + Math.abs(off) <= x.length; s += H) { const t = s + Math.max(0, off); for (let i = 0; i < N; i++) buf[i] = x[t + i] * w[i]; const [re, im] = fft(buf); out.push([Float64Array.from(re.subarray(0, N / 2 + 1)), Float64Array.from(im.subarray(0, N / 2 + 1))]) } return out }
for (const [name, xa, xb] of [['mid', ma, mb], ['side', side(A.pcm), side(B.pcm)]]) {
  const FA = frames(xa, lag < 0 ? -lag : 0), FB = frames(xb, lag > 0 ? lag : 0), n = Math.min(FA.length, FB.length)
  console.log(`\n${name}: third-octave gain of after over before, dB: median over frames [10th..90th pct], coherence`)
  const rows = []
  for (const f of THIRDS) {
    if (f < 40 || f > fs / 2.3) continue
    const k0 = Math.max(1, Math.ceil(f * 10 ** -0.05 * N / fs)), k1 = Math.min(N / 2, Math.floor(f * 10 ** 0.05 * N / fs))
    const g = []; let sxx = 0, syy = 0, cr = 0, ci = 0
    for (let t = 0; t < n; t++) {
      let pa = 0, pb = 0
      for (let k = k0; k <= k1; k++) { const ar = FA[t][0][k], ai = FA[t][1][k], br = FB[t][0][k], bi = FB[t][1][k]; pa += ar * ar + ai * ai; pb += br * br + bi * bi; cr += ar * br + ai * bi; ci += ar * bi - ai * br }
      sxx += pa; syy += pb
      if (pa > 1e-9) g.push(db(pb) - db(pa))
    }
    g.sort((x, y) => x - y)
    const q = p => g[Math.floor(g.length * p)] ?? NaN
    rows.push(`${String(f < 1000 ? Math.round(f) : f1(f / 1000) + 'k').padStart(6)}: ${f1(q(0.5)).padStart(6)} [${f1(q(0.1))}..${f1(q(0.9))}]  coh ${((cr * cr + ci * ci) / (sxx * syy + 1e-30)).toFixed(3)}  total ${f1(db(syy) - db(sxx))}`)
  }
  console.log(rows.join('\n'))
}
if (fm) {
  const M = await load(fm), mm = mid(M.pcm)
  let e = 0, ea = 0; for (let i = 0; i < Math.min(mm.length, ma.length); i++) { e += mm[i] ** 2; ea += ma[i] ** 2 }
  console.log(`\nminus file: ${f1(db(e) - db(ea))} dB re the original (mid)`)
  // is minus = before - g*after for some g? least squares on the mid, at the lag
  let sab = 0, sbb = 0, smb = 0, sma = 0, saa = 0
  for (let i = 4000; i < Math.min(ma.length, mb.length, mm.length) - 4000; i++) { const a = ma[i], b = mb[i + lag], m = mm[i]; sab += a * b; sbb += b * b; saa += a * a; smb += m * b; sma += m * a }
  console.log(`  least squares: minus ≈ ${(sma / saa).toFixed(3)}·before ${(smb / sbb).toFixed(3)}·after (each fitted alone); before·after/after² = ${(sab / sbb).toFixed(3)} (the gain that nulls best: ${f1(-20 * Math.log10(sab / sbb))} dB on after)`)
}
process.exit(0)

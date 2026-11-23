// node grid.mjs file [spacing=200] → the lines at multiples of `spacing` Hz: each one's level (dBFS, a sine's peak
// amplitude) in all frames, in the loudest and the quietest fifth, against the spectrum around it; the music's level
// in the critical band round it (so what could mask it)
import { load, hann, db, mid } from './dsp.mjs'
import { fft } from '../../../audio/node_modules/fourier-transform/index.js'
import path from 'node:path'
const [file, sp = '200'] = process.argv.slice(2), d = +sp
const { pcm, fs } = await load(file, { seconds: 240 }), x = mid(pcm)
const N = 1 << 15, H = N / 2, w = hann(N); let sw = 0; for (const v of w) sw += v
const frames = [], buf = new Float64Array(N)
for (let s = 0; s + N <= x.length; s += H) {
  let e = 0; for (let i = 0; i < N; i++) { buf[i] = x[s + i] * w[i]; e += x[s + i] ** 2 }
  const [re, im] = fft(buf), p = new Float32Array(N / 2 + 1)
  for (let k = 0; k <= N / 2; k++) p[k] = (re[k] * re[k] + im[k] * im[k]) * (2 / sw) ** 2
  frames.push({ e: e / N, p })
}
const order = [...frames].sort((a, b) => a.e - b.e), fifth = Math.max(1, Math.floor(frames.length / 5))
const avg = fr => { const P = new Float64Array(N / 2 + 1); for (const f of fr) for (let k = 0; k <= N / 2; k++) P[k] += f.p[k] / fr.length; return P }
const all = avg(frames), quiet = avg(order.slice(0, fifth)), loud = avg(order.slice(-fifth))
const hz = fs / N
const at = (P, f) => { const k = Math.round(f / hz); let m = 0; for (let j = k - 1; j <= k + 1; j++) m = Math.max(m, P[j]); const near = []; for (let j = k - 40; j <= k + 40; j++) if (Math.abs(j - k) > 3) near.push(P[j]); near.sort((a, b) => a - b); return { line: db(m), around: db(near[near.length >> 1]) } }
// critical band (ERB) power round f, as a masker: sum of bins over ±ERB/2 (Glasberg & Moore 1990: ERB = 24.7(4.37f/1000 + 1))
const erb = (P, f) => { const b = 24.7 * (4.37 * f / 1000 + 1); let s = 0; for (let k = Math.round((f - b / 2) / hz); k <= Math.round((f + b / 2) / hz); k++) s += P[k]; return db(s) }
console.log(`${path.basename(file)}: frames ${frames.length}, rms of the quietest fifth ${db(order.slice(0, fifth).reduce((s, f) => s + f.e, 0) / fifth).toFixed(1)} dBFS, of the loudest ${db(order.slice(-fifth).reduce((s, f) => s + f.e, 0) / fifth).toFixed(1)}`)
console.log('   Hz    line dBFS (all / quiet / loud)   over the spectrum round it (all / quiet / loud)   band round it (all / quiet)')
let n = 0, sum = 0, q = 0
for (let f = d * Math.ceil(2000 / d); f <= Math.min(18000, fs / 2 - 1000); f += d) {
  const a = at(all, f), b = at(quiet, f), c = at(loud, f)
  if (a.line - a.around >= 10 || b.line - b.around >= 10) { n++; console.log(`${String(f).padStart(6)}   ${a.line.toFixed(1).padStart(6)} / ${b.line.toFixed(1).padStart(6)} / ${c.line.toFixed(1).padStart(6)}        +${(a.line - a.around).toFixed(1).padStart(5)} / +${(b.line - b.around).toFixed(1).padStart(5)} / +${(c.line - c.around).toFixed(1).padStart(5)}           ${erb(all, f).toFixed(1)} / ${erb(quiet, f).toFixed(1)}`); sum += 10 ** (a.line / 10) / 2; q += 10 ** (b.line / 10) / 2 }
}
console.log(`  ${n} lines 10 dB or more over the bins round them; together ${db(sum).toFixed(1)} dBFS rms in all frames, ${db(q).toFixed(1)} in the quietest fifth`)
process.exit(0)

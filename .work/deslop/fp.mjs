// The average-spectrum residue of Afchar et al. (ISMIR 2025), as their compute_fakeprints.py makes it: the mean over
// frames and channels of the power spectrogram in dB (frames of 2^14, half overlapped), its lower hull over runs of 10
// bins taken off, in a band. Here to see whether a file carries steady lines and how tall they are, not as a detector.
import { load, hann } from './dsp.mjs'
import { fft } from '../../../audio/node_modules/fourier-transform/index.js'
import path from 'node:path'
export function residue(pcm, fs, lo = 5000, hi = 16000, N = 1 << 14) {
  const w = hann(N), buf = new Float64Array(N), L = new Float64Array(N / 2 + 1); let n = 0
  for (const c of pcm) for (let s = 0; s + N <= c.length; s += N / 2, n++) {
    for (let i = 0; i < N; i++) buf[i] = c[s + i] * w[i]
    const [re, im] = fft(buf)
    for (let k = 0; k <= N / 2; k++) L[k] += 10 * Math.log10(Math.min(1e6, Math.max(1e-10, re[k] * re[k] + im[k] * im[k])))
  }
  for (let k = 0; k <= N / 2; k++) L[k] /= n
  const hz = fs / N, a = Math.ceil(lo / hz), b = Math.min(N / 2, Math.floor(hi / hz)), x = L.subarray(a, b + 1), area = 10
  // lower hull: the minimum of every run of 10 bins, joined by straight lines
  const idx = [], val = []
  for (let i = 0; i + area <= x.length; i++) { let m = i; for (let j = i; j < i + area; j++) if (x[j] < x[m]) m = j; if (idx[idx.length - 1] !== m && !idx.includes(m)) { idx.push(m); val.push(x[m]) } }
  if (idx[0] !== 0) { idx.unshift(0); val.unshift(x[0]) }
  if (idx[idx.length - 1] !== x.length - 1) { idx.push(x.length - 1); val.push(x[x.length - 1]) }
  const r = new Float64Array(x.length)
  for (let s = 0; s + 1 < idx.length; s++) for (let i = idx[s]; i <= idx[s + 1]; i++) { const t = (i - idx[s]) / Math.max(1, idx[s + 1] - idx[s]); r[i] = Math.max(0, x[i] - (val[s] + t * (val[s + 1] - val[s]))) }
  return { r, f0: a * hz, hz, level: x }
}
if (import.meta.url === `file://${process.argv[1]}`) { for (const file of process.argv.slice(2)) {
  const { pcm, fs } = await load(file, { seconds: 180 })
  const top = Math.min(16000, fs / 2 - 500)
  const { r, f0, hz, level } = residue(pcm, fs, 5000, top)
  const peaks = []
  for (let i = 1; i < r.length - 1; i++) if (r[i] >= r[i - 1] && r[i] > r[i + 1] && r[i] >= 1.5) peaks.push({ f: f0 + i * hz, v: r[i] })
  const sorted = [...r].sort((a, b) => a - b), q = p => sorted[Math.floor(sorted.length * p)]
  // spacing: histogram of differences between adjacent peaks ≥ 2 dB
  const strong = peaks.filter(p => p.v >= 2.5), gaps = {}
  for (let i = 1; i < strong.length; i++) { const g = Math.round((strong[i].f - strong[i - 1].f) / 5) * 5; gaps[g] = (gaps[g] || 0) + 1 }
  const common = Object.entries(gaps).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([g, n]) => `${g} Hz ×${n}`).join(', ')
  console.log(`${path.basename(file).padEnd(26)} residue 5-${Math.round(top / 1000)} kHz: median ${q(0.5).toFixed(2)} dB, 99th pct ${q(0.99).toFixed(2)}, max ${sorted[sorted.length - 1].toFixed(1)}; peaks ≥1.5 dB: ${peaks.length}, ≥2.5: ${strong.length}, ≥4: ${peaks.filter(p => p.v >= 4).length}; commonest gaps: ${common || '-'}`)
  console.log(`    tallest: ${[...peaks].sort((a, b) => b.v - a.v).slice(0, 12).sort((a, b) => a.f - b.f).map(p => `${Math.round(p.f)}:${p.v.toFixed(1)}`).join(' ')}`)
}
  process.exit(0)
}

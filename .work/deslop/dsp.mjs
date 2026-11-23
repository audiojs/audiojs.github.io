// Measurements for the deslop research: all on PCM read by the audio library. No listening: every figure is a number
// with its definition here.
import audio from '../../../audio/audio.js'
import { fft } from '../../../audio/node_modules/fourier-transform/index.js'

export async function load(path, { seconds } = {}) {
  const a = await audio(path)
  let pcm = await a.read()
  const fs = a.sampleRate
  if (seconds && pcm[0].length > seconds * fs) { const from = Math.floor((pcm[0].length - seconds * fs) / 2); pcm = pcm.map(c => c.slice(from, from + Math.floor(seconds * fs))) }
  return { pcm, fs, duration: pcm[0].length / fs, channels: pcm.length, a }
}
export const db = p => 10 * Math.log10(p + 1e-30)
export const hann = N => Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N))
export const mid = pcm => pcm.length < 2 ? pcm[0] : pcm[0].map((v, i) => (v + pcm[1][i]) / 2)
export const side = pcm => pcm.length < 2 ? new Float32Array(pcm[0].length) : pcm[0].map((v, i) => (v - pcm[1][i]) / 2)

// Welch power spectrum: Hann frames N long, half overlapped, mean of |X|^2 scaled so a full-scale sine reads 0 dB
// at its bin (amplitude spectrum: |X| * 2 / sum(w)). Returns power per bin, bins 0..N/2.
export function welch(x, N = 16384) {
  const w = hann(N), H = N / 2, P = new Float64Array(N / 2 + 1), buf = new Float64Array(N)
  let sw = 0; for (const v of w) sw += v
  let n = 0
  for (let s = 0; s + N <= x.length; s += H, n++) {
    for (let i = 0; i < N; i++) buf[i] = x[s + i] * w[i]
    const [re, im] = fft(buf)
    for (let k = 0; k <= N / 2; k++) P[k] += (re[k] * re[k] + im[k] * im[k])
  }
  const g = (2 / sw) ** 2 / Math.max(1, n)
  for (let k = 0; k <= N / 2; k++) P[k] *= g
  return P
}
// frames' power spectra (for percentiles over time): returns array of Float32Array power
export function stft(x, N = 2048, H = N / 4) {
  const w = hann(N), buf = new Float64Array(N), out = []
  let sw = 0; for (const v of w) sw += v
  const g = (2 / sw) ** 2
  for (let s = 0; s + N <= x.length; s += H) {
    for (let i = 0; i < N; i++) buf[i] = x[s + i] * w[i]
    const [re, im] = fft(buf), p = new Float32Array(N / 2 + 1)
    for (let k = 0; k <= N / 2; k++) p[k] = (re[k] * re[k] + im[k] * im[k]) * g
    out.push(p)
  }
  return out
}
// band power, Hz range, from a Welch spectrum of size N at fs
export const band = (P, fs, lo, hi) => { const N = (P.length - 1) * 2; let s = 0; for (let k = Math.max(1, Math.ceil(lo * N / fs)); k <= Math.min(P.length - 1, Math.floor(hi * N / fs)); k++) s += P[k]; return s }
// third-octave centres 25 Hz .. 20 kHz (IEC 61260-1 base 10)
export const THIRDS = Array.from({ length: 30 }, (_, i) => 1000 * 10 ** ((i - 16) / 10))
export const thirds = (P, fs) => THIRDS.map(f => db(band(P, fs, f * 10 ** -0.05, f * 10 ** 0.05)))

// where the spectrum ends: the highest frequency whose 500 Hz-smoothed level stands within `under` dB of the level
// of the 1 to 4 kHz band's mean (per Hz). A lossy codec's or a generator's lowpass shows as a cliff here.
export function bandwidth(P, fs, under = 60) {
  const N = (P.length - 1) * 2, hz = fs / N, ref = db(band(P, fs, 1000, 4000) / ((4000 - 1000) / hz))
  const W = Math.max(1, Math.round(250 / hz))
  let top = 0
  for (let k = Math.ceil(1000 / hz); k < P.length - W; k++) {
    let s = 0; for (let j = -W; j <= W; j++) s += P[k + j]
    if (db(s / (2 * W + 1)) > ref - under) top = k * hz
  }
  return top
}
// the cliff: the frequency over 8 kHz where the 1/6-octave smoothed level falls the most over 1/6 octave, and by how much
export function cliff(P, fs) {
  const N = (P.length - 1) * 2, hz = fs / N
  const lvl = f => db(band(P, fs, f * 2 ** (-1 / 24), f * 2 ** (1 / 24)) / (f * (2 ** (1 / 24) - 2 ** (-1 / 24)) / hz))
  let best = { f: 0, drop: 0 }
  for (let f = 8000; f * 2 ** (1 / 6) < fs / 2 * 0.999; f *= 2 ** (1 / 48)) { const d = lvl(f) - lvl(f * 2 ** (1 / 6)); if (d > best.drop) best = { f: f * 2 ** (1 / 12), drop: d } }
  return best
}

// Afchar et al. 2025's artifact fingerprint: the average spectrum in dB less its local minimum over a sliding window,
// in a band. Here: Welch at N (bin fs/N), window `win` Hz wide. Returns { f, v } arrays over [lo, hi].
export function fingerprint(P, fs, lo = 1000, hi = 16000, win = 200) {
  const N = (P.length - 1) * 2, hz = fs / N, a = Math.ceil(lo / hz), b = Math.min(P.length - 1, Math.floor(hi / hz)), W = Math.max(1, Math.round(win / 2 / hz))
  const L = new Float64Array(P.length); for (let k = 0; k < P.length; k++) L[k] = db(P[k])
  const f = [], v = []
  for (let k = a; k <= b; k++) { let m = Infinity; for (let j = Math.max(0, k - W); j <= Math.min(P.length - 1, k + W); j++) if (L[j] < m) m = L[j]; f.push(k * hz); v.push(L[k] - m) }
  return { f, v, hz }
}
// narrow lines: bins standing `over` dB above the median of the bins within `win` Hz, and the local maximum
export function lines(P, fs, lo = 200, hi = 20000, over = 6, win = 300) {
  const N = (P.length - 1) * 2, hz = fs / N, W = Math.max(3, Math.round(win / 2 / hz)), out = []
  const L = new Float64Array(P.length); for (let k = 0; k < P.length; k++) L[k] = db(P[k])
  for (let k = Math.ceil(lo / hz); k <= Math.min(P.length - 2, Math.floor(hi / hz)); k++) {
    if (L[k] < L[k - 1] || L[k] < L[k + 1]) continue
    const near = Array.from(L.subarray(Math.max(0, k - W), Math.min(P.length, k + W + 1))).sort((x, y) => x - y), med = near[near.length >> 1]
    if (L[k] - med >= over) out.push({ f: k * hz, over: L[k] - med, level: L[k] })
  }
  return out
}
// a comb in the fingerprint: the spacing (Hz) whose multiples carry the most of it. For each candidate spacing d the
// mean fingerprint at the bins nearest k*d less the mean midway between them; returns the best few.
export function comb(fp, from = 20, to = 1200) {
  const { f, v, hz } = fp, f0 = f[0], at = x => { const i = Math.round((x - f0) / hz); return i >= 0 && i < v.length ? v[i] : null }
  const res = []
  for (let d = from; d <= to; d += 0.25) {
    let on = 0, off = 0, n = 0
    for (let k = Math.ceil(f0 / d); k * d <= f[f.length - 1]; k++) { const a = at(k * d), b = at((k + 0.5) * d); if (a == null || b == null) continue; on += a; off += b; n++ }
    if (n >= 8) res.push({ d, score: (on - off) / n, n })
  }
  return res.sort((a, b) => b.score - a.score)
}

// stereo: correlation of L and R, and side over mid, in bands
export function stereo(pcm, fs, bands = [[20, 120], [120, 500], [500, 2000], [2000, 8000], [8000, 16000]]) {
  if (pcm.length < 2) return null
  const [L, R] = pcm
  let ll = 0, rr = 0, lr = 0
  for (let i = 0; i < L.length; i++) { ll += L[i] * L[i]; rr += R[i] * R[i]; lr += L[i] * R[i] }
  const PM = welch(mid(pcm), 8192), PS = welch(side(pcm), 8192)
  return { correlation: lr / Math.sqrt(ll * rr + 1e-30), balance: db(ll) - db(rr), width: bands.map(([lo, hi]) => ({ lo, hi, sideOverMid: db(band(PS, fs, lo, hi)) - db(band(PM, fs, lo, hi)) })), total: db(band(PS, fs, 20, 20000)) - db(band(PM, fs, 20, 20000)) }
}
// dynamics: sample peak, RMS, crest (dB); short-term (3 s) level percentiles as a loudness range proxy
export function dynamics(pcm, fs) {
  let peak = 0, sq = 0, n = 0, clipped = 0
  for (const c of pcm) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > peak) peak = v; sq += v * v; n++; if (v >= 0.999) clipped++ }
  return { peak: 20 * Math.log10(peak + 1e-30), rms: db(sq / n), crest: 20 * Math.log10(peak + 1e-30) - db(sq / n), clipped }
}
// the floor: per band, the 5th percentile over time of the frames' power (the level the band falls to in its quietest
// moments) against its median: a steady haze shows as a floor close under the median in the top bands
export function floor(x, fs, bands = [[2000, 4000], [4000, 8000], [8000, 12000], [12000, 16000]]) {
  const F = stft(x, 2048, 1024), N = 2048
  return bands.map(([lo, hi]) => {
    const e = F.map(p => { let s = 0; for (let k = Math.ceil(lo * N / fs); k <= Math.floor(hi * N / fs) && k < p.length; k++) s += p[k]; return s }).sort((a, b) => a - b)
    return { lo, hi, p5: db(e[Math.floor(e.length * 0.05)]), p50: db(e[e.length >> 1]), p95: db(e[Math.floor(e.length * 0.95)]) }
  })
}
// the modulation spectrum of a band's envelope: the band's frame power every H samples, its spectrum; peaks at a
// generator's latent frame rate (a codec's hop) would stand out of it. Returns [{ hz, over }] the strongest lines
export function modulation(x, fs, lo = 4000, hi = 12000, N = 256, H = 64) {
  const F = stft(x, N, H), env = Float64Array.from(F, p => { let s = 0; for (let k = Math.ceil(lo * N / fs); k <= Math.floor(hi * N / fs) && k < p.length; k++) s += p[k]; return Math.sqrt(s) })
  const rate = fs / H, M = 4096
  const P = welch(env.map((v, i) => v), M), hz = rate / M
  return { lines: lines(P, rate, 5, rate / 2 - 5, 8, 20).sort((a, b) => b.over - a.over).slice(0, 8), rate }
}

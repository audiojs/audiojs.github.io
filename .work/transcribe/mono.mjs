// Basic Pitch heard one note at a time, two ways, to measure against pYIN (the user's second question: "monophonic
// post-processing of the Basic Pitch output"). Both from the model's posteriors (@audio/neural-transcribe
// `posteriors`: 88 note and 88 onset rows, MIDI 21–108, and 264 contour bins, a row per 11.6 ms).
//
//   contourCandidates(x, fs)  its pitch contour as pYIN's stage 1, Tony's note model after it: the same notes stage as
//                             the tool's Melody mode, so the two differ by what hears the pitch alone
//   monoNotes(x, fs)          its note posterior decoded by a Viterbi over silence and the 88 keys, one at a time, a
//                             run of one key parted where its onset posterior peaks again
import { homedir } from 'node:os'

const A = process.env.AUDIO_ROOT || homedir() + '/projects/@audio'
const nt = () => import(A + '/neural/packages/neural-transcribe/transcribe.js')
const KAPPA = 1, FRAME = 0.3   // as @audio/neural-pitch weighs a network's voicing odds (pitch.js); frameThreshold

// the posterior frame nearest t: Basic Pitch's frame times step back a little once per 172 frames
const nearest = times => {
  const step = times[1] - times[0]
  return t => {
    let j = Math.max(0, Math.min(times.length - 1, Math.round(t / step)))
    while (j > 0 && Math.abs(times[j - 1] - t) < Math.abs(times[j] - t)) j--
    while (j < times.length - 1 && Math.abs(times[j + 1] - t) < Math.abs(times[j] - t)) j++
    return j
  }
}

// The contour's bin b is MIDI 21 + (b − 1)/3 (the model puts 27.5 Hz at its second bin: @audio/neural-transcribe
// README). A frame's candidates are its contour's peaks at half its highest or more (8 at the most), each at its parabola's top, sharing the frame's
// voicing in proportion to their heights; the voicing is the frame's highest note posterior (a note sounds: the contour
// peaks at 0.5 to 0.75 where one plainly does), its odds against those of Basic Pitch's own frame threshold, 0.3, so a
// frame decodes voiced about where Basic Pitch would hold a note (@audio/neural-pitch weighs a network's voicing so).
export async function contourCandidates(x, fs) {
  const { contour, note, times } = await (await nt()).posteriors(x, { sampleRate: fs }), at = nearest(times)
  return (N, rate, minFreq, maxFreq) => {
    const W = N >> 1, lead = N >> 1, hop = Math.round(rate * 256 / 44100), n = Math.floor(120 * Math.log2(maxFreq / minFreq)) + 1
    let i = 0
    function run(frame) {
      let e = 0
      for (let k = lead - (W >> 1); k < lead + (W >> 1); k++) e += frame[k] * frame[k]
      run.rms = Math.sqrt(e / W)
      const j = at(i++ * hop / rate), c = contour[j]
      let peaks = [], sum = 0
      for (let b = 1; b < c.length - 1; b++) if (c[b] >= 0.05 && c[b] >= c[b - 1] && c[b] > c[b + 1]) {
        const d = (c[b - 1] - c[b + 1]) / (2 * (c[b - 1] - 2 * c[b] + c[b + 1]) || 1), f = 440 * 2 ** ((21 + (b + d - 1) / 3 - 69) / 12)
        if (f >= minFreq && f <= maxFreq) peaks.push([f, c[b]])
      }
      peaks = peaks.sort((p, q) => q[1] - p[1]).filter(p => p[1] >= peaks[0][1] / 2).slice(0, 8).sort((p, q) => p[0] - q[0])
      for (const p of peaks) sum += p[1]
      const v = Math.min(1 - 1e-9, Math.max(1e-9, Math.max(...note[j]))), weight = Math.min(1, (v / (1 - v) * (1 - FRAME) / FRAME) ** KAPPA * 2 / (n + 1))
      peaks.forEach((p, k) => { run.freq[k] = p[0]; run.prob[k] = weight * p[1] / sum })
      return peaks.length
    }
    run.freq = new Float64Array(8); run.prob = new Float64Array(8); run.rms = 0; run.frameSize = N; run.lead = lead
    return run
  }
}

// States: 0 silence, k = 1…88 MIDI 20 + k. A key emits its note posterior, silence what the loudest key leaves times
// 0.3/0.7, so a key outweighs silence from Basic Pitch's own frame threshold, 0.3, as it holds a note from there; a key
// stays with 0.98 a frame, turns to silence with 0.01 or to another key with 0.01 shared by a Gaussian of 3 semitones
// over the interval; silence stays with 0.99. A run of one key is a note, parted where its onset posterior peaks at
// 0.5 or more (Basic Pitch's onset threshold) and the level rises there as Tony asks of a re-articulation (by 1/0.7
// within two frames: the onset head also fires on each swing of a vibrato); notes under `minDuration` dropped.
export async function monoNotes(x, fs, { minDuration = 0.08, onsetThreshold = 0.5 } = {}) {
  const { note, onset, times } = await (await nt()).posteriors(x, { sampleRate: fs }), T = times.length, K = 89, eps = 1e-6
  if (!T) return []
  const lg = Math.log, stay = lg(0.98), off = lg(0.01), on = lg(0.01 / 88), silent = lg(0.99)
  const jump = new Float64Array(2 * 88)   // log P(key i → key j), by |i − j|
  { let s = 0; for (let d = 1; d < 88; d++) s += 2 * Math.exp(-d * d / 18); for (let d = 1; d < 88; d++) jump[d] = lg(0.01 * Math.exp(-d * d / 18) / s) }
  let prev = new Float64Array(K), cur = new Float64Array(K)
  const back = new Uint8Array(T * K), em = new Float64Array(K)
  const emit = t => { let m = 0; for (let k = 0; k < 88; k++) { em[k + 1] = lg(note[t][k] + eps); m = Math.max(m, note[t][k]) } em[0] = lg((1 - m) * FRAME / (1 - FRAME) + eps) }
  emit(0); for (let k = 0; k < K; k++) prev[k] = em[k] + (k ? on : 0)
  for (let t = 1; t < T; t++) {
    emit(t)
    // best predecessor among keys for each key: the stay, silence, or the best other key by interval (O(K²), 89² a frame)
    for (let j = 0; j < K; j++) {
      let best = j ? prev[j] + stay : prev[0] + silent, arg = j
      if (j) { const s = prev[0] + on; if (s > best) best = s, arg = 0 }
      for (let i = 1; i < K; i++) if (i !== j) {
        const s = prev[i] + (j ? jump[Math.abs(i - j)] : off)
        if (s > best) best = s, arg = i
      }
      cur[j] = best + em[j]; back[t * K + j] = arg
    }
    ;[prev, cur] = [cur, prev]
  }
  const path = new Uint8Array(T)
  let s = 0; for (let k = 1; k < K; k++) if (prev[k] > prev[s]) s = k
  for (let t = T - 1; t >= 0; t--) { path[t] = s; s = back[t * K + s] }
  const out = [], step = times[1] - times[0], minFrames = Math.max(1, Math.round(minDuration / step))
  const level = times.map(t => { const c = Math.round(t * fs), a = Math.max(0, c - 512), b = Math.min(x.length, c + 512); let e = 0; for (let i = a; i < b; i++) e += x[i] * x[i]; return Math.sqrt(e / Math.max(1, b - a)) })
  const rises = u => { const lo = Math.min(level[u - 1], level[u]), hi = Math.max(...level.slice(u + 1, u + 3)); return lo / hi <= 0.7 }
  const end = b => b < T ? times[b] : times[T - 1] + step
  const push = (a, b, k) => {
    if (end(b) - times[a] < minDuration) return
    let amp = 0; for (let t = a; t < b; t++) amp += note[t][k - 1]
    out.push({ time: times[a], duration: end(b) - times[a], midi: 20 + k, velocity: amp / (b - a) })
  }
  for (let t = 0; t < T;) {
    const k = path[t]; let e = t + 1
    while (e < T && path[e] === k) e++
    if (k) {
      let a = t
      for (let u = t + minFrames; u < e - minFrames; u++) {
        const o = onset[u][k - 1]
        if (o >= onsetThreshold && o >= onset[u - 1][k - 1] && o > onset[u + 1][k - 1] && rises(u)) { push(a, u, k); a = u }
      }
      push(a, e, k)
    }
    t = e
  }
  return out
}

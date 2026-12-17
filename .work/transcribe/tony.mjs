// pYIN + Tony, its notes cut where a syllable is sung again on the same pitch. Tony's model parts a note only where the
// level rises by 1/0.7 within two frames; on Molina's sung clips pYIN merged 11 % of the true notes into the one before,
// most of them a syllable on a repeated pitch. SuperFlux (Böck & Widmer, DAFx 2013: log magnitude, a maximum over 3
// bins of the frame before, positive differences) marks them: on Molina's even clips, at the value that 5 % of frames
// inside correctly found notes reach, it marks 73 % of the merged onsets, the level rise 33 % (rearticulate.mjs).
//   notes(x, { fs, flux, snap, trim, minDuration, candidates })
//     flux   the threshold, over SuperFlux's median inside notes (norm: 'notes') or over the clip (norm: 'clip', as
//            first measured), that parts a note; 0 for Tony's notes as @audio/pitch-pyin writes them
//     rise   a part only where the level also rises: the lesser of the two frames up to the peak at most this share of
//            the greatest of the four after it (a note sung or plucked again rises; a plucked note's decay, where
//            log-compressed noise makes SuperFlux peaks, does not)
//     sustain  a part by the peak alone where the note's level before it is held at this share of its loudest or
//            more, else only where the level rises to 0.8 (rise)
//     snap   seconds: a note's start moved to the highest SuperFlux peak (over 2× the median) within that reach of it,
//            the note before it ending there if it ended later
//     trim   the share of a note's frames at its start left out of its pitch's median (a scoop up into the note)
import { homedir } from 'node:os'

const A = process.env.AUDIO_ROOT || homedir() + '/projects/@audio', P = A + '/pitch/packages/pitch-pyin/'
const [{ pitchTracker, settings }, { noteModel }, { default: viterbi }, { fft }] = await Promise.all([
  import(P + 'track.js'), import(P + 'notes.js'), import(P + 'viterbi.js'), import(A + '/pitch/node_modules/fourier-transform/index.js')])
const midi = f => 69 + 12 * Math.log2(f / 440)
const SENSITIVITY = 0.7, MIN_DURATION = 0.1, N = 2048, REACH = 3   // Tony's; SuperFlux's frame; a peak's reach, frames

// SuperFlux on pYIN's frames (frame i centred at i·hop), raw: notes() divides it by its median over the frames it
// takes for notes, as a clip mostly silent (a guitar solo, a bass part) has a median of near nothing
export function superflux(x, hop) {
  const n = Math.ceil(x.length / hop) + 1, half = N / 2, win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N))
  const re = new Float64Array(N), out = new Float64Array(n)
  let prev = null
  for (let f = 0; f < n; f++) {
    for (let i = 0, c = f * hop - half; i < N; i++) re[i] = c + i >= 0 && c + i < x.length ? x[c + i] * win[i] : 0
    const [R, I] = fft(re), mag = new Float64Array(half)
    for (let k = 0; k < half; k++) mag[k] = Math.log1p(100 * Math.hypot(R[k], I[k]))
    if (prev) { let s = 0; for (let k = 1; k < half - 1; k++) { const d = mag[k] - Math.max(prev[k - 1], prev[k], prev[k + 1]); if (d > 0) s += d } out[f] = s }
    prev = mag
  }
  return out
}

export function notes(x, opts = {}) {
  const cfg = settings(opts), { fs, hopSize } = cfg, flux = opts.flux || opts.snap ? superflux(x, hopSize) : null
  const low = Math.floor(midi(cfg.minFreq)), count = 3 * (Math.ceil(midi(cfg.maxFreq)) - low) + 1, model = noteModel(low, count)
  const recs = []
  const decode = viterbi(model, (s, f) => { recs[f].kind = s % 3 })
  const tr = pitchTracker({ ...cfg, candidates: opts.candidates }, r => { recs.push({ i: r.i, f0: r.f0, rms: r.rms, prob: r.prob }); decode(model.emit(r.f0 > 0 ? midi(r.f0) : NaN)) })
  tr.push(x); tr.end(); decode.end()

  // Tony's segmentation: a frame is in a note if not silent, voiced, not two frames before a level rise, not the last
  const minFrames = fs * (opts.minDuration ?? MIN_DURATION) / hopSize, out = []
  const on = recs.map((r, i) => r.kind < 2 && r.f0 > 0 && i < recs.length - 1 && !(i + 2 < recs.length && !(r.rms / recs[i + 2].rms > SENSITIVITY)))
  if (flux) {
    const inside = flux.filter((_, i) => opts.norm === 'clip' || on[i]).sort(), med = inside[inside.length >> 1] || 1
    for (let i = 0; i < flux.length; i++) flux[i] /= med
  }
  const close = (a, b) => {
    if (b - a < minFrames) return
    const ps = recs.slice(a + Math.floor((opts.trim ?? 0) * (b - a)), b).map(r => midi(r.f0)).sort((p, q) => p - q), m = ps[ps.length >> 1]
    let prob = 0; for (let i = a; i < b; i++) prob += recs[i].prob
    out.push({ a, b, time: a * hopSize / fs, duration: (b - a) * hopSize / fs, freq: 440 * 2 ** ((m - 69) / 12), midi: Math.round(m), clarity: prob / (b - a) })
  }
  for (let i = 0; i < recs.length;) {
    if (!on[i]) { i++; continue }
    let e = i; while (e < recs.length && on[e]) e++
    // inside the run, a SuperFlux peak over the threshold with room for a note before and after it starts a new note
    let a = i
    if (flux) for (let j = i + Math.ceil(minFrames); j <= e - Math.ceil(minFrames); j++) {
      const v = flux[j]
      if (v < opts.flux) continue
      let peak = true
      for (let d = 1; d <= REACH && peak; d++) peak = v >= (flux[j - d] ?? 0) && v > (flux[j + d] ?? 0)
      // and, asked for, the level rising there: the least of the two frames before the peak against the most of the four after
      const rises = r => Math.min(recs[j - 1].rms, recs[j].rms) / Math.max(...recs.slice(j + 1, j + 5).map(r => r.rms), 1e-9) <= r
      if (peak && opts.rise) peak = rises(opts.rise)
      // or by how the note goes: held near its loudest (sung, bowed, blown), the peak alone parts it; fallen from it (a
      // plucked or struck note dying away), the level must rise too, by 1/0.8
      if (peak && opts.sustain) {
        let top = 0; for (let k = a; k < j; k++) top = Math.max(top, recs[k].rms)
        peak = recs[j - 1].rms >= opts.sustain * top || rises(0.8)
      }
      if (peak && j - a >= minFrames) { close(a, j); a = j }
    }
    close(a, e); i = e
  }
  if (opts.snap) {
    const reach = Math.round(opts.snap * fs / hopSize)
    out.forEach((n, k) => {
      let best = -1
      for (let j = Math.max(1, n.a - reach); j <= Math.min(flux.length - 2, n.a + reach); j++)
        if (flux[j] >= 2 && flux[j] >= flux[j - 1] && flux[j] > flux[j + 1] && (best < 0 || flux[j] > flux[best])) best = j
      const prev = out[k - 1]
      if (best < 0 || best >= n.b - minFrames / 2 || (prev && best <= prev.a + minFrames / 2)) return
      if (prev && prev.b > best) { prev.b = best; prev.duration = (prev.b - prev.a) * hopSize / fs }
      n.a = best; n.time = best * hopSize / fs; n.duration = (n.b - n.a) * hopSize / fs
    })
  }
  return out.map(({ a, b, ...n }) => n)
}

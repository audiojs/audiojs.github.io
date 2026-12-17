// What a line's notes may want after Tony's model, each to be measured on a development half before it is kept:
//   tuned(notes)        the take's own tuning: the duration-weighted circular mean of each note's distance from the
//                       nearest semitone (its median pitch, `freq`), taken off before rounding. A singer 30 cents flat
//                       throughout keeps their notes; one note sung between two (the user's C3, +48 cents) still
//                       lands by its own pitch
//   keyed(notes, d)     a note out of the take's key whose pitch is within 0.5 + d semitones of a note in it takes
//                       that one: the key by Krumhansl and Kessler's profiles (Krumhansl 1990) over the notes' pitch
//                       classes weighted by duration. The user's C3 at +48 cents in B♭ major stays C3
//   floor(notes, c)     notes whose mean voiced probability (Tony's `clarity`) is under c dropped: a blip in noise
//                       (the user's take: an A♭1 at 0.02) against a soft sung note
const midiOf = f => 69 + 12 * Math.log2(f / 440)

export function tuning(notes) {
  let s = 0, c = 0
  for (const n of notes) { const d = midiOf(n.freq), a = 2 * Math.PI * (d - Math.round(d)); s += n.duration * Math.sin(a); c += n.duration * Math.cos(a) }
  return notes.length ? Math.atan2(s, c) / (2 * Math.PI) : 0   // semitones, −0.5…0.5
}

// a note's `shift` is what was taken off its pitch before it was rounded, for what refines it next
export const tuned = notes => { const o = tuning(notes); return notes.map(n => ({ ...n, shift: o, midi: Math.round(midiOf(n.freq) - o) })) }
export const floor = (notes, c) => notes.filter(n => n.clarity >= c)

// Krumhansl & Kessler 1982 probe-tone ratings, major and minor, from the tonic up
const MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
const MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
const corr = (a, b) => { const ma = a.reduce((x, y) => x + y) / 12, mb = b.reduce((x, y) => x + y) / 12; let s = 0, sa = 0, sb = 0; for (let i = 0; i < 12; i++) s += (a[i] - ma) * (b[i] - mb), sa += (a[i] - ma) ** 2, sb += (b[i] - mb) ** 2; return s / Math.sqrt(sa * sb || 1) }

export function key(notes) {
  const h = new Array(12).fill(0)
  for (const n of notes) h[((n.midi % 12) + 12) % 12] += n.duration
  let best = { r: -2 }
  for (let t = 0; t < 12; t++) for (const [mode, p] of [['major', MAJOR], ['minor', MINOR]]) {
    const r = corr(h, p.map((_, i) => p[(i - t + 12) % 12]))
    if (r > best.r) best = { tonic: t, mode, r }
  }
  const steps = best.mode === 'major' ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10, 11]   // minor with its raised 7th
  best.in = new Set(steps.map(s => (s + best.tonic) % 12))
  return best
}

export function keyed(notes, d = 0.25) {
  const k = key(notes), inKey = m => k.in.has(((m % 12) + 12) % 12)
  return notes.map(n => {
    const m = midiOf(n.freq) - (n.shift ?? 0), r = n.midi
    if (inKey(r)) return n
    const o = m > r ? r + 1 : r - 1
    return inKey(o) && Math.abs(m - o) <= 0.5 + d ? { ...n, midi: o } : n
  })
}

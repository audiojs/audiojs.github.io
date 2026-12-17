// A controlled set with exact truth: one line, sung-like, the traps of the user's take made on purpose.
//   node prep/synth.mjs → cache/corpus/synth/: 24 clips, index.json, <id>.wav, <id>.json (truth)
// Each clip a line of 8 notes from a major or minor scale, a step of at most a fifth, half of them a bass (MIDI 38–55),
// half a melody (55–74). A tone of 8 partials whose fundamental is weaker than its 2nd to 4th in two clips of three (a
// voice's or a bass's low notes sound so); ±0–40 cents of vibrato at 5–6 Hz; in half the clips each note scooped from
// 80 cents under over its first 60 ms; one note in four repeated, its two parted by a 30 ms dip to a third of the level;
// pink noise 30, 20 or 10 dB under the line; a second of noise before the first note. A check of the engines on the
// faults the user met, not a sample of singing: the article's evidence is the recorded sets.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache', 'corpus', 'synth'), FS = 44100
mkdirSync(OUT, { recursive: true })
let seed = 1
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32
const pick = a => a[Math.floor(rnd() * a.length)]
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10]

function pinkNoise(n) {   // Paul Kellet's filter: within 0.05 dB of 1/f from 9 Hz up at 44.1 kHz
  let b = [0, 0, 0, 0, 0, 0, 0], y = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const w = rnd() * 2 - 1
    b[0] = 0.99886 * b[0] + w * 0.0555179; b[1] = 0.99332 * b[1] + w * 0.0750759; b[2] = 0.969 * b[2] + w * 0.153852
    b[3] = 0.8665 * b[3] + w * 0.3104856; b[4] = 0.55 * b[4] + w * 0.5329522; b[5] = -0.7616 * b[5] - w * 0.016898
    y[i] = b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + w * 0.5362; b[6] = w * 0.115926
  }
  return y
}

function wav(x) {
  const b = Buffer.alloc(44 + x.length * 2), w = (s, o) => b.write(s, o)
  w('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); w('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22); b.writeUInt32LE(FS, 24); b.writeUInt32LE(FS * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34)
  w('data', 36); b.writeUInt32LE(x.length * 2, 40)
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2)
  return b
}

const clips = []
for (let k = 0; k < 24; k++) {
  const bass = k % 2 === 0, scale = k % 4 < 2 ? MAJOR : MINOR, root = bass ? 38 + Math.floor(rnd() * 6) : 57 + Math.floor(rnd() * 6)
  const lo = bass ? 38 : 55, hi = bass ? 55 : 74
  const parts = k % 3 === 2 ? [1, .6, .4, .3, .2, .15, .1, .06] : [.35, 1, .9, .7, .45, .3, .2, .12]
  const vib = rnd() * 40, rate = 5 + rnd(), scoop = k % 2 === 1, snr = [30, 20, 10][k % 3]
  let deg = 7 + Math.floor(rnd() * 3), t = 1, notes = []
  for (let j = 0; j < 8; j++) {
    let m
    do { deg += Math.floor(rnd() * 7) - 3; m = root + 12 * Math.floor(deg / 7) - 12 + scale[((deg % 7) + 7) % 7] } while (m < lo || m > hi)
    const d = 0.2 + rnd() * 0.6, repeat = rnd() < 0.25
    notes.push({ time: t, duration: d, midi: m })
    if (repeat) { notes.at(-1).held = true; t += d; notes.push({ time: t, duration: d, midi: m, joined: true }) }
    t += d + (rnd() < 0.4 ? 0 : rnd() * 0.15)
  }
  const n = Math.ceil((t + 0.8) * FS), x = new Float32Array(n)
  let ph = new Float64Array(8)
  for (const note of notes) {
    const a = Math.round(note.time * FS), len = Math.round(note.duration * FS)
    if (!note.joined) ph = new Float64Array(8)
    for (let i = 0; i < len && a + i < n; i++) {
      const s = i / FS, cents = vib * Math.sin(2 * Math.PI * rate * s) + (scoop && !note.joined && s < .06 ? -80 * (1 - s / .06) : 0)
      const f = 440 * 2 ** ((note.midi - 69 + cents / 100) / 12)
      const env = Math.min(1, note.joined ? 1 : s / .02, note.held ? 1 : (note.duration - s) / .03) * (note.joined && s < .03 ? 1 / 3 : 1)
      let v = 0
      for (let h = 0; h < 8; h++) { ph[h] += 2 * Math.PI * f * (h + 1) / FS; if (f * (h + 1) < FS / 2) v += parts[h] * Math.sin(ph[h]) }
      x[a + i] += 0.08 * env * v
    }
  }
  let e = 0, c = 0
  for (let i = 0; i < n; i++) if (x[i]) e += x[i] * x[i], c++
  const noise = pinkNoise(n), rms = Math.sqrt(e / c)
  let en = 0; for (const v of noise) en += v * v
  const g = rms / Math.sqrt(en / n) / 10 ** (snr / 20)
  for (let i = 0; i < n; i++) x[i] += noise[i] * g
  const id = `synth_${String(k + 1).padStart(2, '0')}`
  writeFileSync(join(OUT, id + '.wav'), wav(x))
  writeFileSync(join(OUT, id + '.json'), JSON.stringify(notes.map(({ time, duration, midi }) => ({ time: +time.toFixed(4), duration: +duration.toFixed(4), midi }))))
  clips.push({ id, audio: id + '.wav', truth: { truth: id + '.json' }, kind: bass ? 'bass' : 'melody', snr, scoop, fundamental: parts[0] < 1 ? 'weak' : 'strong' })
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify({ name: 'synth', about: 'a check made here, see prep/synth.mjs', licence: 'ours', clips }, null, 1))
console.log(clips.length, 'clips in', OUT)

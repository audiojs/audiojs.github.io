// The sounds made here for "Naming a sound", the same in the page and in readings.mjs: nothing to download, nothing to
// license. Each { name, make() → Float32Array at RATE }.
import { RATE, sound } from '../kit.js'

export { RATE }
const seconds = s => new Float32Array(Math.round(s * RATE))
// seeded, so the noise is the same everywhere (Numerical Recipes' LCG, as audiojs/audio's test/repl/kind.test.js)
const random = (s = 9) => () => (s = (s * 1664525 + 1013904223) % 4294967296, s / 4294967296 - .5)

export const SOUNDS = {
  // a 440 Hz sine, 2 s at 0.3 (−10.5 dBFS), 10 ms fades: the playground's test sound (audiojs/audio test/fixture.wav) is one
  tone: { name: 'A 440 Hz tone', make() {
    const out = seconds(2)
    for (let i = 0; i < out.length; i++) out[i] = .3 * Math.min(1, i / 441, (out.length - i) / 441) * Math.sin(2 * Math.PI * 440 * i / RATE)
    return out
  } },
  // white noise, 3 s, uniform in ±0.2
  noise: { name: 'White noise', make() {
    const out = seconds(3), r = random(3)
    for (let i = 0; i < out.length; i++) out[i] = .4 * r()
    return out
  } },
  silence: { name: 'Silence', make: () => seconds(2) },
  // a band, 5 s: plucked chords (C, Am, F, G) over a bass two octaves down, a tick on each half second; @audio/neural-
  // denoise's own test signal, as audiojs/audio's test/repl/kind.test.js makes it
  band: { name: 'A band (plucked chords)', make() {
    const out = seconds(5), chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], hz = m => 440 * 2 ** ((m - 69) / 12), r = random(9)
    for (let b = 0; b * .5 < 5; b++) {
      const t0 = Math.round(b * .5 * RATE), c = chords[(b >> 2) % 4]
      for (const n of [...c, c[0] - 24]) for (let h = 1; h <= 8 && hz(n) * h < 8000; h++)
        for (let i = 0; i < RATE && t0 + i < out.length; i++) out[t0 + i] += .05 / h * Math.exp(-i / RATE * (2 + h)) * Math.sin(2 * Math.PI * hz(n) * h * i / RATE)
      for (let i = 0; i < 2000 && t0 + i < out.length; i++) out[t0 + i] += .1 * r() * Math.exp(-i / 300)
    }
    return out
  } },
  // the lab's own: a sawtooth through three formants, 'a' turning to 'i' (../kit.js), and its chime of bells
  vowels: { name: 'A synthetic voice, no words', make: () => sound('voice') },
  chime: { name: 'Chime', make: () => sound('chime') },
  drums: { name: 'Drums', make: () => sound('drums') }
}

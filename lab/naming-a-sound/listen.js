// What the playground hears of a sound before it names it (audiojs/audio repl/worker.js kind): the stretches kind.js
// names (spans: the whole of it up to a minute in equal parts of 10 s at most, else six stretches of 10 s spread evenly
// from its start to its end), each its channels' mean. The same in the page and in readings.mjs.
import { called, spans } from './kind.js'

/** heard(channels, rate) → [{ p, q, x }]: each stretch's start and end in seconds and its mono samples; of an empty sound, one empty stretch */
export function heard(channels, rate) {
  const n = channels[0].length, at = spans(n / rate)
  const mono = (a, b) => channels.length === 1 ? channels[0].slice(a, b) : Float32Array.from({ length: b - a }, (_, i) => channels.reduce((s, c) => s + c[a + i], 0) / channels.length)
  return (at.length ? at : [[0, 0]]).map(([p, q]) => ({ p, q, x: mono(Math.round(p * rate), Math.min(n, Math.round(q * rate))) }))
}

/** joined(xs) → the stretches end to end, as the tagger hears them */
export function joined(xs) {
  const all = new Float32Array(xs.reduce((n, x) => n + x.length, 0))
  xs.reduce((at, x) => (all.set(x, at), at + x.length), 0)
  return all
}

// kind.js's bar (NAMED, not exported there; kind.test.mjs holds that they agree)
export const NAMED = .5

/** source(tags, word) → the tag the word came from: the best-scored class that alone is called that word */
export const source = (tags, word) => tags.find(t => word && called([t]) === word)

/** calledAt(tags, bar) → called() with its bar at `bar`: every score scaled so that `bar` lands on NAMED, the order kept */
export const calledAt = (tags, bar) => called(tags.map(t => ({ ...t, score: t.score * NAMED / bar })))

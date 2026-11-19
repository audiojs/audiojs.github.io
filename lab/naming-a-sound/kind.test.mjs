// Tests for "Naming a sound": the rule is the playground's, every word in readings.json follows from what was recorded
// beside it, the stretches heard are the playground's, the sounds are what the article says. Run: node --test 'lab/**/*.test.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { called, word, LISTENED, STRETCH } from './kind.js'
import { heard, joined, calledAt, source, NAMED } from './listen.js'
import { SOUNDS, RATE } from './sounds.js'

const R = JSON.parse(readFileSync(new URL('readings.json', import.meta.url)))
const PLAYGROUND = new URL('../../../audio/repl/kind.js', import.meta.url)
const peak = x => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)

test('kind.js is audiojs/audio\'s repl/kind.js, as the checkout beside this one has it', t => {
  if (!existsSync(PLAYGROUND)) return t.skip('no audiojs/audio checkout beside this one')
  assert.equal(readFileSync(new URL('kind.js', import.meta.url), 'utf8'), readFileSync(PLAYGROUND, 'utf8'), 'copy repl/kind.js here again, and run readings.mjs')
})

test('NAMED is called()\'s bar; calledAt moves it and keeps the order', () => {
  assert.equal(called([{ name: 'Music', score: NAMED }]), 'music')
  assert.equal(called([{ name: 'Music', score: NAMED - 1e-9 }]), '')
  const tags = [{ name: 'Music', score: .9 }, { name: 'Glockenspiel', score: .36 }, { name: 'Vibraphone', score: .3 }]
  assert.equal(calledAt(tags, .5), 'music')
  assert.equal(calledAt(tags, .35), 'glockenspiel', 'a particular class over a general one, once it is over the bar')
  assert.equal(calledAt(tags, .95), '')
  assert.equal(source(tags, 'music').name, 'Music')
  assert.equal(source(tags, ''), undefined)
})

test('heard: the whole up to a minute, in equal parts of 10 s at most; past it, six stretches of 10 s from the start to the end; channels averaged', () => {
  const at = (s, rate = 100) => heard([new Float32Array(Math.round(s * rate))], rate).map(({ p, q }) => [p, q])
  assert.deepEqual(at(2), [[0, 2]])
  assert.deepEqual(at(STRETCH), [[0, STRETCH]], '10 s: one part')
  assert.deepEqual(at(18.8), [[0, 9.4], [9.4, 18.8]], 'the blackbird: two parts of 9.4 s')
  const minute = at(LISTENED)
  assert.equal(minute.length, LISTENED / STRETCH)
  minute.forEach(([p, q], i) => { assert.ok(Math.abs(p - i * STRETCH) < 1e-9 && Math.abs(q - (i + 1) * STRETCH) < 1e-9, 'a minute: six parts of 10 s, end to end') })
  // every sample in one part and one only, whatever the length
  for (const s of [.01, 9.99, 10.01, 33.33, 59.99]) {
    const parts = heard([new Float32Array(Math.round(s * 100))], 100)
    assert.equal(parts.reduce((n, { x }) => n + x.length, 0), Math.round(s * 100), `${s} s: all of it heard, once`)
    assert.ok(parts.every(({ p, q }) => q - p <= STRETCH + 1e-9), `${s} s: no part over 10 s`)
  }
  assert.deepEqual(at(0), [[0, 0]], 'nothing: one empty part')
  const long = at(120)
  assert.equal(long.length, LISTENED / STRETCH)
  assert.deepEqual(long[0], [0, STRETCH]); assert.deepEqual(long.at(-1), [110, 120])
  long.forEach(([p, q], i) => { assert.equal(q - p, STRETCH); if (i) assert.ok(Math.abs(p - long[i - 1][0] - 22) < 1e-9, 'evenly spread: (120 − 10) / 5 apart') })
  const [{ x }] = heard([Float32Array.of(1, 0, -1), Float32Array.of(0, 0, 1)], 3)
  assert.deepEqual([...x], [.5, 0, 0])
  assert.deepEqual([...joined([Float32Array.of(1, 2), Float32Array.of(3)])], [1, 2, 3])
})

test('readings: each word follows by the rule from what was recorded of its sound', () => {
  assert.ok(R.sounds.length >= 20, `${R.sounds.length} sounds`)
  for (const s of R.sounds) {
    const at = `${s.key}: ${s.kind || 'no word'}`
    if (s.word.by === 'level') { assert.equal(s.kind, 'silence', at); assert.ok(s.peak == null || s.peak < -70, at); continue }
    assert.ok(s.shares, at)
    if (s.word.by === 'first') { assert.equal(word(s.shares), s.kind, at); continue }
    assert.equal(s.word.by, 'second', at)
    assert.equal(word(s.shares), '', `${at}: the tagger asked only where the first listener has no word`)
    assert.equal(called(s.tags), s.kind, at)
    if (s.kind) assert.equal(source(s.tags, s.kind).name, s.word.class, at)
    // the stretches heard are the playground's, for a sound of this length
    const spans = heard([new Float32Array(Math.round(s.seconds * s.rate))], s.rate).map(({ p, q }) => [p, q])
    assert.equal(spans.length, s.heard.length, at)
    spans.forEach(([p, q], i) => assert.ok(Math.abs(p - s.heard[i][0]) < .02 && Math.abs(q - s.heard[i][1]) < .02, at))
  }
})

test('readings: the patches are of the whole blackbird, the programme of all its parts', () => {
  const bird = R.sounds.find(s => s.key === R.patches.sound), { hop, span, scores } = R.patches
  // the last patch ends within a hop of the sound's end: a sound read in part would come short of it
  assert.ok(Math.abs((scores.length - 1) * hop + span - bird.seconds) < hop, `${scores.length} patches over ${bird.seconds} s`)
  assert.deepEqual(R.programme.parts.map(p => [p.key, p.end - p.start]), [['speech', 8], ['band', 5], ['blackbird', 8], ['tone', 2], ['noise', 3]])
})

test('readings: the sounds made here are sounds.js\'s, as long and as loud', () => {
  for (const [key, { make }] of Object.entries(SOUNDS)) {
    const s = R.sounds.find(r => r.key === key), x = make()
    assert.ok(s, `${key} read`)
    assert.equal(s.seconds, +(x.length / RATE).toFixed(2), key)
    const p = peak(x)
    assert.equal(s.peak, p ? +(20 * Math.log10(p)).toFixed(1) : null, key)
  }
})

test('sounds: the tone is 440 Hz at 0.3, the noise within ±0.2, the silence digital', () => {
  const tone = SOUNDS.tone.make(), noise = SOUNDS.noise.make(), silence = SOUNDS.silence.make()
  assert.ok(Math.abs(peak(tone) - .3) < 1e-3)
  let crossings = 0
  for (let i = RATE / 2 + 1; i < RATE * 1.5; i++) if ((tone[i - 1] < 0) !== (tone[i] < 0)) crossings++
  assert.ok(Math.abs(crossings / 2 - 440) <= 1, `${crossings / 2} cycles in a second`)
  assert.ok(peak(noise) <= .2 && peak(noise) > .19)
  assert.equal(peak(silence), 0)
})

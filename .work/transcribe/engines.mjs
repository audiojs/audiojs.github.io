// The JavaScript engines, each (mono Float32Array, fs) → notes [{ time, duration, midi, velocity }], run from the
// checkouts ($AUDIO_ROOT, else ~/projects/@audio), loaded only when asked for.
//   node engines.mjs in.wav out.json [engine ...]   every engine (or those named) on one file, with pYIN's pitch,
//                                                   for figure.mjs; ffmpeg reads any format
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'

const A = process.env.AUDIO_ROOT || homedir() + '/projects/@audio'
const once = f => { let p; return () => p ??= f() }
const lib = {
  mir: once(() => import(A + '/mir/packages/mir-transcribe/transcribe.js')),
  pyin: once(() => import(A + '/pitch/packages/pitch-pyin/pyin.js')),
  np: once(() => import(A + '/neural/packages/neural-pitch/pitch.js')),
  nt: once(() => import(A + '/neural/packages/neural-transcribe/transcribe.js')),
  mono: once(() => import('./mono.mjs')),
  tony: once(() => import('./tony.mjs'))
}
const version = dir => JSON.parse(readFileSync(A + dir + '/package.json', 'utf8')).version

// what the tool runs: Melody mode keeps notes of 80 ms and more, Polyphonic Basic Pitch's own 11 frames
export const ENGINES = {
  mir: { about: 'Klapuri 2006 multi-F0 (@audio/mir-transcribe), the tool\'s Melody mode till 16 Dec', version: () => version('/mir/packages/mir-transcribe'),
    run: async (x, fs) => (await lib.mir()).default(x, { fs, minDuration: 0.08 }) },
  'basic-pitch': { about: 'Basic Pitch, ONNX (@audio/neural-transcribe), the tool\'s Polyphonic mode', version: () => version('/neural/packages/neural-transcribe'),
    run: async (x, fs) => (await lib.nt()).default(x, { sampleRate: fs }) },
  pyin: { about: 'pYIN + Tony (@audio/pitch-pyin), the tool\'s Melody mode', version: () => version('/pitch/packages/pitch-pyin'),
    run: async (x, fs) => (await lib.pyin()).notes(x, { fs, minDuration: 0.08 }) },
  'pyin-neural': { about: 'pYIN + Tony on @audio/neural-pitch\'s candidates', version: () => version('/neural/packages/neural-pitch'),
    run: async (x, fs) => (await lib.pyin()).notes(x, { fs, minDuration: 0.08, candidates: (await lib.np()).candidates }) },
  'pyin-bp': { about: 'pYIN + Tony on Basic Pitch\'s contour (mono.mjs)', version: () => version('/neural/packages/neural-transcribe'),
    run: async (x, fs) => (await lib.pyin()).notes(x, { fs, minDuration: 0.08, candidates: await (await lib.mono()).contourCandidates(x, fs) }) },
  'bp-mono': { about: 'Basic Pitch\'s note posterior, one key at a time (mono.mjs)', version: () => version('/neural/packages/neural-transcribe'),
    run: async (x, fs) => (await lib.mono()).monoNotes(x, fs) },
  tony: { about: 'pYIN + Tony as tony.mjs writes it, to hold it to @audio/pitch-pyin', version: () => version('/pitch/packages/pitch-pyin'),
    run: async (x, fs) => (await lib.tony()).notes(x, { fs, minDuration: 0.08 }) }
}
// pYIN + Tony, a note parted at a SuperFlux peak over t times the clip's median (tony.mjs): tony-flux3; over t times its
// median inside notes: tony-nflux3
for (const t of [2, 2.5, 3, 3.5, 4, 5, 6]) ENGINES['tony-flux' + t] = { about: `pYIN + Tony, parted at SuperFlux over ${t}× its median (tony.mjs)`, version: () => version('/pitch/packages/pitch-pyin'),
  run: async (x, fs) => (await lib.tony()).notes(x, { fs, minDuration: 0.08, flux: t, norm: 'clip' }) }
for (const t of [2, 3, 4, 5, 6, 8, 10]) ENGINES['tony-nflux' + t] = { about: `pYIN + Tony, parted at SuperFlux over ${t}× its median in notes (tony.mjs)`, version: () => version('/pitch/packages/pitch-pyin'),
  run: async (x, fs) => (await lib.tony()).notes(x, { fs, minDuration: 0.08, flux: t }) }
// and its onsets moved to SuperFlux's peaks, its pitch the median past a scoop: tony-flux4-snap0.08, tony-flux4-trim0.25
for (const [k, o] of Object.entries({ 'snap0.05': { snap: 0.05 }, 'snap0.08': { snap: 0.08 }, 'snap0.12': { snap: 0.12 }, 'trim0.25': { trim: 0.25 }, 'trim0.4': { trim: 0.4 }, 'snap0.08-trim0.25': { snap: 0.08, trim: 0.25 } }))
  ENGINES['tony-flux4-' + k] = { about: `pYIN + Tony, parted at SuperFlux over 4× its median, ${JSON.stringify(o)} (tony.mjs)`, version: () => version('/pitch/packages/pitch-pyin'),
    run: async (x, fs) => (await lib.tony()).notes(x, { fs, minDuration: 0.08, flux: 4, norm: 'clip', ...o }) }
// and only where the level rises too: tony-nflux4-rise0.9
for (const t of [3, 4, 6]) for (const r of [0.8, 0.9, 0.95]) ENGINES[`tony-nflux${t}-rise${r}`] = { about: `pYIN + Tony, parted at SuperFlux over ${t}× its median in notes where the level rises to ${r} (tony.mjs)`, version: () => version('/pitch/packages/pitch-pyin'),
  run: async (x, fs) => (await lib.tony()).notes(x, { fs, minDuration: 0.08, flux: t, rise: r }) }
// the peak alone where the note holds its level, the rise too where it dies away: tony-nflux4-sus0.5
for (const t of [3, 4]) for (const h of [0.3, 0.5, 0.7]) ENGINES[`tony-nflux${t}-sus${h}`] = { about: `pYIN + Tony, parted at SuperFlux over ${t}× its median in notes, held notes alone, dying ones where the level rises (tony.mjs)`, version: () => version('/pitch/packages/pitch-pyin'),
  run: async (x, fs) => (await lib.tony()).notes(x, { fs, minDuration: 0.08, flux: t, sustain: h }) }
ENGINES['tony-neural-flux4'] = { about: 'pYIN + Tony on @audio/neural-pitch\'s candidates, parted at SuperFlux over 4× its median', version: () => version('/neural/packages/neural-pitch'),
  run: async (x, fs) => (await lib.tony()).notes(x, { fs, minDuration: 0.08, flux: 4, norm: 'clip', candidates: (await lib.np()).candidates }) }

export function decode(file, fs = 44100) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(fs), '-f', 'f32le', '-'], { maxBuffer: 2 ** 31 })
  return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4)
}

// a variant is an engine's name and what refine.mjs does after it, in order: pyin+floor0.1, pyin+tuned+keyed0.25
const REFINE = { tuned: r => r.tuned, keyed: (r, d) => n => r.keyed(n, d ? +d : undefined), floor: (r, c) => n => r.floor(n, +c) }
export const known = name => { const [base, ...mods] = name.split('+'); return ENGINES[base] && mods.every(m => REFINE[m.match(/^[a-z]+/)?.[0]]) }

export async function transcribe(name, x, fs) {
  const [base, ...mods] = name.split('+'), e = ENGINES[base], r = await import('./refine.mjs')
  const t0 = performance.now()
  let found = await e.run(x, fs)
  for (const m of mods) { const [, k, arg] = m.match(/^([a-z]+)(.*)$/); found = REFINE[k](r, arg)(found) }
  const seconds = (performance.now() - t0) / 1000
  const notes = found.map(n => ({ time: +n.time.toFixed(4), duration: +n.duration.toFixed(4), midi: n.midi, velocity: n.velocity == null ? null : +n.velocity.toFixed(3) }))
    .sort((a, b) => a.time - b.time || a.midi - b.midi)
  return { engine: name, about: e.about + (mods.length ? ', then ' + mods.join(', ') : ''), version: e.version(), seconds: +seconds.toFixed(3), notes }
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [file, out, ...names] = process.argv.slice(2), fs = 44100, x = decode(file, fs), res = {}
  for (const n of names) if (!known(n)) throw Error('no engine ' + n)
  for (const name of names.length ? names : Object.keys(ENGINES)) {
    try { res[name] = await transcribe(name, x, fs) } catch (e) { res[name] = { error: String(e.stack || e) } }
    const r = res[name]
    console.log(name.padEnd(14), r.error ? 'ERROR ' + r.error.split('\n')[0] : `${String(r.notes.length).padStart(4)} notes ${r.seconds.toFixed(2)}s ${r.notes.map(n => n.midi).join(' ')}`)
  }
  const tr = (await lib.pyin()).track(x, { fs })
  res.f0 = { times: Array.from(tr.times, v => +v.toFixed(4)), f0: Array.from(tr.f0, v => +v.toFixed(2)) }
  writeFileSync(out, JSON.stringify(res))
}

// run every engine we have on one mono f32le 44.1 kHz file, write notes JSON
import { readFileSync, writeFileSync } from 'node:fs'
const A = '/Users/div/projects/@audio'
const [, , file, out] = process.argv
const buf = readFileSync(file), x = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4), fs = 44100
const res = {}, t = async (name, f) => { const t0 = performance.now(); try { res[name] = { notes: await f(), secs: (performance.now() - t0) / 1000 } } catch (e) { res[name] = { error: String(e.stack || e) } } }
const mt = (await import(A + '/mir/packages/mir-transcribe/transcribe.js')).default
const pyin = await import(A + '/pitch/packages/pitch-pyin/pyin.js')
const np = await import(A + '/neural/packages/neural-pitch/pitch.js')
const nt = await import(A + '/neural/packages/neural-transcribe/transcribe.js')
const pick = n => n.map(({ time, duration, midi, freq, velocity, clarity }) => ({ time: +time.toFixed(4), duration: +duration.toFixed(4), midi, freq: freq && +freq.toFixed(2), v: +(velocity ?? clarity ?? 0).toFixed(3) }))
await t('mir-transcribe (tool Melody)', () => pick(mt(x, { fs, minDuration: 0.08 })))
await t('basic-pitch (tool Polyphonic)', async () => pick(await nt.default(x, { sampleRate: fs })))
await t('pyin + tony', () => pick(pyin.notes(x, { fs })))
await t('pyin + tony, neural stage 1', () => pick(pyin.notes(x, { fs, candidates: np.candidates })))
const tr = pyin.track(x, { fs })
res.f0 = { times: Array.from(tr.times, v => +v.toFixed(4)), f0: Array.from(tr.f0, v => +v.toFixed(2)) }
writeFileSync(out, JSON.stringify(res))
for (const [k, v] of Object.entries(res)) if (v.notes) console.log(k.padEnd(32), String(v.notes.length).padStart(4), 'notes', v.secs.toFixed(2) + 's', v.notes.map(n => n.midi).join(' ')); else if (v.error) console.log(k, 'ERROR', v.error.split('\n')[0])

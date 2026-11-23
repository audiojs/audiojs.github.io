// node bench.mjs [id...] → listen/audio/<id>/<variant>.flac and listen/data.json: each generated track's loudest 20 s
// as it came and through each remaster, with what each stage was planned from and the figures of what came out.
// The variants a rival made elsewhere (brizm.flac, by brizm.mjs through its own page) are read where they stand.
import audio from '../../../audio/audio.js'
import fs from 'node:fs'
import path from 'node:path'
import { welch, db, mid, side, band } from './dsp.mjs'
import { measure } from '../../../audio/fn/deslop.js'

const here = path.dirname(new URL(import.meta.url).pathname), cache = path.join(here, 'cache'), out = path.join(here, 'listen/audio')
const sources = JSON.parse(fs.readFileSync(path.join(here, 'sources.json'))), only = process.argv.slice(2)
const SECONDS = 20, dataFile = path.join(here, 'listen/data.json')
const data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile)) : {}

// the loudest window: the start, on a 2 s grid past the first 8 s, whose mean square is the highest
function loudest(pcm, fs, seconds) {
  const n = Math.floor(seconds * fs), hop = 2 * fs, len = pcm[0].length
  if (len <= n) return 0
  const sq = new Float64Array(len + 1)
  for (let i = 0; i < len; i++) { let s = 0; for (const c of pcm) s += c[i] * c[i]; sq[i + 1] = sq[i] + s }
  let best = 0, bv = -1
  for (let s = Math.min(8 * fs, len - n); s + n <= len - fs; s += hop) { const v = sq[s + n] - sq[s]; if (v > bv) { bv = v; best = s } }
  return best
}
const cut = (pcm, from, n, fs) => pcm.map(c => { const x = c.slice(from, from + n), f = Math.round(0.05 * fs); for (let i = 0; i < f; i++) { const g = i / f; x[i] *= g; x[x.length - 1 - i] *= g } return x })

async function figures(pcm, fs) {
  const a = audio.from(pcm, { sampleRate: fs }), m = measure(pcm, fs), P = welch(mid(pcm), 16384)
  const width = pcm.length > 1 ? db(band(welch(side(pcm), 16384), fs, 20, 20000)) - db(band(P, fs, 20, 20000)) : null
  return { loudness: await a.stat('loudness'), truepeak: await a.stat('truepeak'), lra: await a.stat('lra'), pres: m.pres, high: m.high, air: m.air, flat10: m.flat, flat50: m.flatMid, width }
}
const save = async (dir, name, pcm, fs_) => { const f = path.join(dir, name + '.flac'); if (fs.existsSync(f)) fs.rmSync(f); await audio.from(pcm, { sampleRate: fs_ }).save(f) }

for (const s of sources) {
  if (only.length ? !only.includes(s.id) : s.listen === false) continue
  const t0 = Date.now(), a = audio(path.join(cache, s.file)), fs_ = (await a.read({ at: 0, duration: 0.01 }), a.sampleRate), whole = await a.read()
  const n = Math.floor(SECONDS * fs_), from = loudest(whole, fs_, SECONDS), x = cut(whole, from, n, fs_), dir = path.join(out, s.id)
  fs.mkdirSync(dir, { recursive: true })
  const entry = { ...s, at: from / fs_, seconds: SECONDS, sampleRate: fs_, channels: x.length, variants: {} }
  await save(dir, 'original', x, fs_)
  entry.variants.original = { label: 'As generated', figures: await figures(x, fs_) }

  // audio's auto('music') as it is today, and the chain it planned
  try {
    const b = audio.from(x, { sampleRate: fs_ }), plan = await b.stat('chain', { type: 'music' }), y = await audio.from(x, { sampleRate: fs_ }).auto('music').read()
    await save(dir, 'auto', y, fs_)
    entry.variants.auto = { label: "audio's auto('music')", stages: plan.stages.map(g => ({ name: g.name, why: g.why })), figures: await figures(y, fs_) }
  } catch (e) { entry.variants.auto = { label: "audio's auto('music')", failed: e.message } }

  // the noise part 6 dB down over 4 kHz, alone: what the one stage that shapes the sound does, whether or not the plan
  // asks for it; and the same with the attacks there 3 dB up: the top's contrast, which the generated set has less of
  // (compare.mjs: hfCrest). No evidence plans the second: it is here to be heard
  const top = { band: [4000, fs_ / 2] }
  { const y = await audio.from(x, { sampleRate: fs_ }).deconstruct(0, -6, 0, top).read(); await save(dir, 'dehaze', y, fs_); entry.variants.dehaze = { label: 'Noise part −6 dB over 4 kHz, alone', stages: [{ call: `.deconstruct(0, -6, 0, { band: [4000, ${fs_ / 2}] })`, why: 'the steady noise of the top down, nothing else moved' }], figures: await figures(y, fs_) } }
  { const y = await audio.from(x, { sampleRate: fs_ }).deconstruct(0, -6, 3, top).read(); await save(dir, 'crisp', y, fs_); entry.variants.crisp = { label: 'Noise part −6 dB, attacks +3 dB over 4 kHz', stages: [{ call: `.deconstruct(0, -6, 3, { band: [4000, ${fs_ / 2}] })`, why: 'the steady noise of the top down, what strikes in it up' }], figures: await figures(y, fs_) } }

  // audio's deslop(): its plan (stat('slop')) and its render
  { const plan = await audio.from(x, { sampleRate: fs_ }).stat('slop'), y = await audio.from(x, { sampleRate: fs_ }).deslop().read(); await save(dir, 'deslop', y, fs_); entry.variants.deslop = { label: "audio's deslop()", stages: plan.stages.map(g => ({ call: g.call, why: g.why })), code: plan.code, evidence: plan.evidence, figures: await figures(y, fs_) } }

  // a rival's own render of the same track, the same 20 s
  for (const [name, file] of Object.entries(s.rival || {})) {
    const r = await audio(path.join(cache, file)).read(), y = cut(r, from, n, fs_)
    await save(dir, name, y, fs_); entry.variants[name] = { label: name === 'sunofix' ? 'Sunofix AI 2 (its own demo)' : name, figures: await figures(y, fs_) }
  }
  // one made through a rival's page from original.flac (brizm.mjs)
  if (fs.existsSync(path.join(dir, 'brizm.flac'))) { const y = await audio(path.join(dir, 'brizm.flac')).read(); entry.variants.brizm = { ...(data[s.id]?.variants?.brizm || { label: 'Brizm Fix AI Audio, on device' }), figures: await figures(y, fs_) } }
  data[s.id] = entry
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 1))
  console.log(`${s.id.padEnd(14)} ${fs_} Hz ${x.length} ch, from ${(from / fs_).toFixed(0)} s; deslop: ${entry.variants.deslop.stages.map(g => g.call).join(' ')}; auto: ${(entry.variants.auto.stages || []).map(g => g.name).join(' ')}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`)
}
process.exit(0)

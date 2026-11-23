// node lab/deslop/readings.mjs → readings.json and sounds/: what the article's figures show, read from the bench in
// .work/deslop/ (its lists, the figures it measured, what it rendered: run its fetch.mjs, features.mjs and bench.mjs
// first) and measured here with the audio library from the checkout beside this repo. Nobody listened: every value is
// a measurement, each defined where it is made.
import audio from '../../../audio/audio.js'
import fs from 'node:fs'
import path from 'node:path'
import { welch, db, mid, band, hann } from '../../.work/deslop/dsp.mjs'
import { residue } from '../../.work/deslop/fp.mjs'
import { fft } from '../../../audio/node_modules/fourier-transform/index.js'

const here = path.dirname(new URL(import.meta.url).pathname), bench = path.join(here, '../../.work/deslop'), cache = path.join(bench, 'cache')
const read = f => JSON.parse(fs.readFileSync(path.join(bench, f)))
const sources = read('sources.json'), reference = read('reference.json'), data = read('listen/data.json')
const figs = { generated: read('figures/generated.json'), real: read('figures/real.json') }
const r2 = v => v == null ? null : Math.round(v * 100) / 100

// 1. the two sets, a track a point: what features.mjs measured of each one's middle 120 s
const base = f => f.split('/').pop()
// a track's name as a reader would write it, from its file's: its number and its maker off, its words parted
const tidy = n => { const t = n.replace(/^\d+ - /, '').replace(/^\d+-\d+-Josh Woodward-/, '').replace(/^JoshWoodward-/, '').replace(/^Chris_Zabriskie_-_\d+_-_/, '').replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\bll$/, 'II').trim(); return t[0].toUpperCase() + t.slice(1) }
const named = { generated: Object.fromEntries(sources.map(s => [base(s.file), s])), real: Object.fromEntries(reference.map(r => [base(r.file), r])) }
const KEYS = ['flat10', 'high', 'air', 'pres', 'loudness', 'lra', 'plr', 'width']
const sets = Object.fromEntries(Object.entries(figs).map(([set, rows]) => [set, rows.map(r => {
  const s = named[set][r.file] ?? {}
  return { name: set === 'real' ? tidy(s.title ?? r.file) : s.title ?? r.file, by: set === 'real' ? s.by : s.made, ...Object.fromEntries(KEYS.map(k => [k, r2(r[k])])) }
})]))

// 2. the decoder's lines: the averaged dB spectrum less its lower hull, 5 to 16 kHz (Afchar et al. 2025, as their
// compute_fakeprints.py makes it: .work/deslop/fp.mjs), the tallest value in each of 440 steps of 25 Hz; and the
// tallest line's level against the music in its own critical band (Glasberg & Moore 1990: 24.7(4.37 f/1000 + 1) Hz wide)
async function lines(file) {
  const a = audio(path.join(cache, file)), all = await a.read(), fs_ = a.sampleRate, n = Math.min(all[0].length, 180 * fs_), pcm = all.map(c => c.subarray(0, n))
  const { r, f0, hz } = residue(pcm, fs_, 5000, 16000), step = 25, out = []
  for (let f = 5000; f < 16000; f += step) { let m = 0; for (let i = Math.max(0, Math.round((f - f0) / hz)); i < Math.min(r.length, Math.round((f + step - f0) / hz)); i++) if (r[i] > m) m = r[i]; out.push(r2(m)) }
  // in power: each multiple of 200 Hz, its bin against the median of the bins round it, and the band's own level
  const N = 1 << 15, w = hann(N), P = new Float64Array(N / 2 + 1), buf = new Float64Array(N), x = mid(pcm); let sw = 0, k = 0
  for (const v of w) sw += v
  for (let s = 0; s + N <= x.length; s += N / 2, k++) { for (let i = 0; i < N; i++) buf[i] = x[s + i] * w[i]; const [re, im] = fft(buf); for (let b = 0; b <= N / 2; b++) P[b] += (re[b] * re[b] + im[b] * im[b]) * (2 / sw) ** 2 }
  for (let b = 0; b <= N / 2; b++) P[b] /= k
  const bin = fs_ / N; let best = null
  for (let f = 5000; f <= 16000; f += 200) {
    const b = Math.round(f / bin); let line = 0; for (let j = b - 1; j <= b + 1; j++) line = Math.max(line, P[j])
    const near = []; for (let j = b - 40; j <= b + 40; j++) if (Math.abs(j - b) > 3) near.push(P[j]); near.sort((p, q) => p - q)
    const erb = 24.7 * (4.37 * f / 1000 + 1); let m = 0; for (let j = Math.round((f - erb / 2) / bin); j <= Math.round((f + erb / 2) / bin); j++) m += P[j]
    const over = db(line) - db(near[near.length >> 1])
    if (!best || over > best.over) best = { hz: f, over: r2(over), line: r2(db(line)), band: r2(db(m)) }
  }
  return { from: 5000, step, residue: out, tallest: best }
}

// 3. what the top is made of: the power over 4 kHz in each of deconstruct()'s three parts (tones, noise, attacks), of
// the 20 s the bench cut of each generated track, and of the middle 20 s of each real one
async function parts(pcm, fs_) {
  const top = { band: [4000, fs_ / 2] }, power = async g => { const y = await audio.from(pcm, { sampleRate: fs_ }).deconstruct(...g).read(); return band(welch(mid(y), 8192), fs_, 4500, Math.min(16000, fs_ / 2 - 100)) }
  const [t, n, a] = [await power([0, -Infinity, -Infinity]), await power([-Infinity, 0, -Infinity]), await power([-Infinity, -Infinity, 0])], sum = t + n + a
  return { tones: r2(t / sum), noise: r2(n / sum), attacks: r2(a / sum) }
}
const tops = { generated: [], real: [] }
for (const [id, s] of Object.entries(data)) { const a = audio(path.join(bench, 'listen/audio', id, 'original.flac')); tops.generated.push({ name: s.title, by: s.made, ...await parts(await a.read(), a.sampleRate) }) }
for (const r of reference) { const a = audio(path.join(cache, r.file)), all = await a.read(), fs_ = a.sampleRate, n = 20 * fs_, from = Math.max(0, Math.floor((all[0].length - n) / 2)); tops.real.push({ name: tidy(named.real[base(r.file)].title), by: r.by, ...await parts(all.map(c => c.slice(from, from + n)), fs_) }) }

// 4. what was planned for each of the fourteen, and what each remaster made of it
const plans = Object.entries(data).map(([id, s]) => ({ id, name: s.title, made: s.made, style: s.style, stages: s.variants.deslop.stages.map(g => g.call), flat: r2(s.variants.deslop.evidence.flat),
  versions: Object.fromEntries(Object.entries(s.variants).map(([k, v]) => [k, { loudness: r2(v.figures.loudness), high: r2(v.figures.high), flat10: r2(v.figures.flat10) }])) }))

// 5. a track to hear, as generated and through deslop(): the site's own sample of one (samples/README.md has its cut and
// its page), the remaster saved as MP3 beside this, each one's loudness read back so the page plays both at one level
const sounds = []
async function pair(id, src, title, credit, page) {
  const out = path.join(here, 'sounds'), before = src ?? path.join(out, `${id}.mp3`)
  const a = audio(before), plan = await a.stat('slop'), after = path.join(out, `${id}-remastered.mp3`)
  if (fs.existsSync(after)) fs.rmSync(after)
  const b = audio(before).deslop(); b.meta.title = `${title}, remastered`; b.meta.comment = page
  await b.save(after, { bitrate: 128 })
  const made = audio(after)
  sounds.push({ id, title, credit, page, before: src ? `/samples/music/generated/${id}.mp3` : `sounds/${id}.mp3`, after: `sounds/${id}-remastered.mp3`, stages: plan.stages.map(s => ({ call: s.call, why: s.why })), loudness: { before: r2(await a.stat('loudness')), after: r2(await made.stat('loudness')) }, seconds: r2(a.duration) })
}
await pair('two-planets', path.join(here, '../../samples/music/generated/two-planets.mp3'), 'Two Planets', 'Generated with Suno, 2024. Wikimedia Commons, public domain, an excerpt', 'https://commons.wikimedia.org/wiki/File:Two_Planets.mp3')

const out = { made: new Date().toISOString().slice(0, 10), audio: JSON.parse(fs.readFileSync(path.join(here, '../../../audio/package.json'))).version, sets, lines: { suno: { name: 'Der Erlkönig', by: 'Suno, Jun 2024', ...await lines('generated/erlkoenig.wav') }, udio: { name: 'Chasing Dawn', by: 'Udio beta, Apr 2024', ...await lines('generated/chasing-dawn.mp3') }, real: { name: 'March to the Sky', by: 'Chris Zabriskie', ...await lines('real/r12.flac') } }, tops, plans, sounds }
fs.writeFileSync(path.join(here, 'readings.json'), JSON.stringify(out) + '\n')
console.log('readings.json', fs.statSync(path.join(here, 'readings.json')).size, 'bytes;', sounds.map(s => `${s.id}: ${s.stages.map(g => g.call).join('')} ${s.loudness.before} → ${s.loudness.after} LUFS`).join('; '))
for (const [k, l] of Object.entries(out.lines)) console.log(k, JSON.stringify(l.tallest), 'residue max', Math.max(...l.residue))
const q = (v, p) => [...v].sort((a, b) => a - b)[Math.floor(v.length * p)]
for (const k of ['generated', 'real']) console.log(k, 'noise share of the top: median', q(tops[k].map(t => t.noise), .5), 'p10', q(tops[k].map(t => t.noise), .1), 'p90', q(tops[k].map(t => t.noise), .9))
process.exit(0)

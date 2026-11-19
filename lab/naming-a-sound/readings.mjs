// The readings behind "Naming a sound"'s figures: what each sound is called, and what each listener said of it, as the
// playground hears it (audiojs/audio repl/worker.js kind: the whole sound up to 60 s in parts of 10 s at most, else six
// stretches of 10 s spread over it, channels averaged), through the same rule (kind.js) and the packages as they stand
// in their checkout.
// Written to readings.json, never typed in. Run: node lab/naming-a-sound/readings.mjs
//   NEURAL   the @audio/neural packages (default ~/projects/@audio/neural/packages): neural-denoise 0.7, neural-tag 0.1,
//            onnxruntime-node beside them; YAMNet's file in the neural cache (~/.cache/audiojs/neural/yamnet/)
//   AUDIO_ROOT  the @audio repos (default ~/projects/@audio): decode, for the files
//   DATA     measurement sets (default ~/.cache/audiojs/data): read where present, their sounds not published, only
//            what was said of them; AUDIO the audiojs/audio checkout (default ../audio), for its test sound
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir, cpus, loadavg, release } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { kindOf, called } from './kind.js'
import { heard, joined, source } from './listen.js'
import { SOUNDS, RATE } from './sounds.js'

const HERE = fileURLToPath(new URL('.', import.meta.url)), SITE = join(HERE, '../../')
const NEURAL = process.env.NEURAL ?? join(homedir(), 'projects/@audio/neural/packages')
const AUDIO_ROOT = process.env.AUDIO_ROOT ?? join(homedir(), 'projects/@audio')
const DATA = process.env.DATA ?? join(homedir(), '.cache/audiojs/data'), AUDIO = process.env.AUDIO ?? join(SITE, '../audio')
const version = dir => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const round = (v, d = 3) => +v.toFixed(d)
// a level in dB of full scale, a tenth of a dB; none for digital silence
const dbfs = v => v > 0 ? round(20 * Math.log10(v), 1) : null

// The sounds: made here, the site's own (played in the page), and measured ones (said, not played)
const MEASURED = 'measured, not published'
const FILES = [
  ['blackbird', 'A blackbird', join(SITE, 'home/blackbird.mp3'), 'Diana Tudor, xeno-canto XC1059970, CC BY 4.0, an excerpt', 'site'],
  ['speech', 'Speech (a NASA podcast)', join(SITE, 'lab/words-under-the-waveform/speech.mp3'), 'NASA, Houston We Have a Podcast 434, public domain', 'site'],
  ['fixture', 'The playground\'s test sound', join(AUDIO, 'test/fixture.wav'), 'audiojs/audio test/fixture.wav', MEASURED],
  ...['a08_violin violin', 'a16_clarinet clarinet', 'a18_bassoon bassoon', 'a25_harp harp', 'a35_glockenspiel glockenspiel', 'a41_celesta celesta', 'a42_accordion accordion', 'a58_guitar_sarasate guitar (Sarasate)', 'a60_piano_schubert piano (Schubert)', 'a66_wind_ensemble_stravinsky wind ensemble (Stravinsky)']
    .map(s => { const [file, ...name] = s.split(' '); return [file.slice(4), `A ${name.join(' ')}`.replace(/^A (a|e)/, 'An $1'), join(DATA, `declip-sqam/${file}.wav`), 'EBU SQAM (Tech 3253), as in the declipping survey of Záviška et al. 2021', MEASURED] }),
  ['trumpet', 'A solo trumpet', join(DATA, 'repair/sorohanro_-_solo-trumpet-06.ogg'), 'Mihai Sorohan, freesound 77711, CC BY 3.0', MEASURED],
  ['brahms', 'A string orchestra (Brahms)', join(DATA, 'repair/Hungarian_Dance_number_5_-_Allegro_in_F_sharp_minor_(string_orchestra).ogg'), 'US Army Strings, Musopen, public domain', MEASURED],
  ['nutcracker', 'Celesta and strings (Tchaikovsky)', join(DATA, 'repair/Kevin_MacLeod_-_P_I_Tchaikovsky_Dance_of_the_Sugar_Plum_Fairy.ogg'), 'Kevin MacLeod, CC BY 3.0', MEASURED],
  ['jazz', 'A jazz band', join(DATA, 'repair/Kevin_MacLeod_-_Vibe_Ace.ogg'), 'Kevin MacLeod, Vibe Ace, CC BY 3.0', MEASURED],
  ...[['river', 'A river bank', 'NRIVER'], ['park', 'A park', 'NPARK'], ['field', 'A field', 'NFIELD'], ['washing', 'A washing machine', 'DWASHING'], ['hallway', 'A hallway', 'OHALLWAY']]
    .map(([key, name, dir]) => [key, name, join(DATA, `demand/${dir}/ch01.wav`), `DEMAND ${dir}, channel 1 (Thiemann, Ito and Vincent 2013)`, MEASURED])
]

const load = avg => avg.map(v => round(v, 2))
const out = { made: new Date().toISOString().slice(0, 10), by: 'node lab/naming-a-sound/readings.mjs', machine: { cpu: cpus()[0].model, cores: cpus().length, os: `darwin ${release()}`, node: process.version, load: load(loadavg()) } }

// the listeners, timed from nothing: the import, the first call of each (its weights read, its session made)
let t = performance.now()
const { segments } = await import(pathToFileURL(join(NEURAL, 'neural-denoise/denoise.js')))
const { tag, scores, SHA256 } = await import(pathToFileURL(join(NEURAL, 'neural-tag/tag.js')))
const { default: decode } = await import(pathToFileURL(join(AUDIO_ROOT, 'decode/audio-decode.js')))
const imported = performance.now() - t
const ort = join(NEURAL, '../node_modules/onnxruntime-node')
out.packages = { '@audio/neural-denoise': version(join(NEURAL, 'neural-denoise')), '@audio/neural-tag': version(join(NEURAL, 'neural-tag')), 'onnxruntime-node': version(ort) }
out.model = { file: 'yamnet.fp16.onnx', sha256: SHA256 }

async function read([key, name, src, credit, use], made) {
  let channels, rate, bytes = null
  if (made) channels = [made], rate = RATE
  else {
    if (!existsSync(src)) return console.log(`skip ${key}: ${src} not here`)
    bytes = readFileSync(src)
    ;({ channelData: channels, sampleRate: rate } = await decode(bytes))
  }
  const parts = heard(channels, rate), xs = parts.map(s => s.x), timed = {}
  // what the playground says, both listeners counted and timed (the tagger only where it is asked)
  let a = performance.now()
  const said = await kindOf(xs, rate, { segments: async (x, r) => { const s0 = performance.now(), s = await segments(x, r); timed.segments = (timed.segments ?? 0) + performance.now() - s0; return s }, tag: async (x, r) => { const s0 = performance.now(), s = await tag(x, r, { top: Infinity }); timed.tag = performance.now() - s0; return s } })
  timed.word = performance.now() - a
  // what each listener says of it, asked or not: the first's stretches, the tagger's ranking over them end to end
  const segs = said.kind === 'silence' ? [] : await Promise.all(xs.map(x => segments(x, rate)))
  const all = await tag(joined(xs), rate, { top: Infinity })
  const word = said.kind === 'silence' ? { by: 'level' } : said.shares && !said.tags ? { by: 'first' } : said.tags ? { by: 'second', ...(t => t && { class: t.name, score: round(t.score) })(source(all, said.kind)) } : { by: 'none' }
  const r = {
    key, name, use: made ? 'made here' : use, credit: made ? 'synthesized in sounds.js' : credit, ...bytes && { sha256: sha(bytes) },
    seconds: round(channels[0].length / rate, 2), rate, peak: dbfs(Math.max(...xs.map(x => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)))), rms: dbfs(Math.sqrt(xs.reduce((s, x) => s + x.reduce((a, v) => a + v * v, 0), 0) / xs.reduce((n, x) => n + x.length, 0))), channels: channels.length, heard: parts.map(s => [round(s.p, 2), round(s.q, 2)]),
    kind: said.kind, word, ...said.shares && { shares: Object.fromEntries(Object.entries(said.shares).map(([k, v]) => [k, round(v)])) },
    segments: segs.map(s => s.map(({ kind, start, end }) => [kind, round(start, 2), round(end, 2)])),
    tags: all.slice(0, 12).map(t => ({ name: t.name, score: round(t.score), named: called([{ name: t.name, score: 1 }]) || null })),
    ms: Object.fromEntries(Object.entries(timed).map(([k, v]) => [k, Math.round(v)]))
  }
  console.log(`${key.padEnd(12)} ${(r.kind || 'no word').padEnd(16)} ${r.tags.slice(0, 3).map(t => `${t.name} ${t.score}`).join(', ')}`)
  return r
}

// the first sound read from nothing: how long to the first word
out.sounds = []
out.sounds.push(await read(FILES[0]))
out.first = { sound: FILES[0][0], import: Math.round(imported), ...out.sounds[0].ms }
for (const [key, { name, make }] of Object.entries(SOUNDS)) out.sounds.push(await read([key, name], make()))
for (const f of FILES.slice(1)) { const r = await read(f); if (r) out.sounds.push(r) }

// YAMNet's scores patch by patch, for the blackbird: its eight best classes over the whole of it
{
  const f = FILES[0], { channelData, sampleRate } = await decode(readFileSync(f[2])), x = joined(heard(channelData, sampleRate).map(s => s.x))
  const s = await scores(x, sampleRate), mean = new Float64Array(521)
  for (const row of s.scores) for (let k = 0; k < 521; k++) mean[k] += row[k] / s.scores.length
  const best = [...mean.keys()].sort((a, b) => mean[b] - mean[a]).slice(0, 8), { CLASSES } = await import(pathToFileURL(join(NEURAL, 'neural-tag/tag.js')))
  out.patches = { sound: f[0], hop: s.hop, span: 0.975, classes: best.map(k => CLASSES[k].name), scores: s.scores.map(row => best.map(k => round(row[k]))) }
}

// a programme of the sounds in turn, as the first listener reads it whole
{
  const parts = [['speech', 0, 8], ['band', 0, 5], ['blackbird', 0, 8], ['tone', 0, 2], ['noise', 0, 3]], pcm = {}, seq = []
  for (const [key] of parts) {
    if (SOUNDS[key]) { pcm[key] = SOUNDS[key].make(); continue }
    const f = FILES.find(f => f[0] === key), { channelData, sampleRate } = await decode(readFileSync(f[2]))
    pcm[key] = sampleRate === RATE ? joined(heard(channelData, sampleRate).map(s => s.x)) : (() => { throw Error(`${key}: ${sampleRate} Hz, not ${RATE}`) })()
  }
  let at = 0
  for (const [key, a, b] of parts) { const x = pcm[key].subarray(Math.round(a * RATE), Math.round(b * RATE)); seq.push({ key, start: round(at, 2), end: round(at + x.length / RATE, 2), x }); at += x.length / RATE }
  const all = joined(seq.map(s => s.x)), said = await kindOf([all], RATE, { segments, tag: (x, r) => tag(x, r, { top: Infinity }) })
  out.programme = { parts: seq.map(({ key, start, end }) => ({ key, start, end })), segments: (await segments(all, RATE)).map(({ kind, start, end }) => [kind, round(start, 2), round(end, 2)]), kind: said.kind, shares: Object.fromEntries(Object.entries(said.shares).map(([k, v]) => [k, round(v)])), tags: said.tags.map(t => ({ name: t.name, score: round(t.score) })) }
}

out.machine.loadAfter = load(loadavg())
try { out.machine.model = execFileSync('sysctl', ['-n', 'hw.model'], { encoding: 'utf8' }).trim() } catch {}
writeFileSync(join(HERE, 'readings.json'), JSON.stringify(out, null, 1) + '\n')
console.log(`readings.json: ${out.sounds.length} sounds, the first word in ${out.first.word} ms after ${out.first.import} ms of imports, load ${out.machine.load} → ${out.machine.loadAfter}`)

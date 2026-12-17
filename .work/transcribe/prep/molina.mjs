// Molina et al. 2014, "Evaluation framework for automatic singing transcription" (ISMIR 2014; ATIC, Universidad de
// Málaga): 38 clips of solo singing (children and adults, popular songs, some out of tune), a note per line of its
// ground truth: onset s, offset s, MIDI pitch with cents. Basic Pitch's paper reports on it ("Molina").
//   node prep/molina.mjs → cache/corpus/molina/ (index.json, <clip>.json truth, the audio linked from the download)
// It ships the transcriptions of three systems of its day: they are written as engines too, to
// cache/out/molina/{ryynanen,melotranscript,smstools}/ (Ryynänen & Klapuri 2008; melotranscript; SMSTools).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, symlinkSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CACHE = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache')
const SRC = join(CACHE, 'sets', 'molina', 'x', 'ATIC_DataBase_Singing'), OUT = join(CACHE, 'corpus', 'molina')
const SOTA = { ryynanen: 'Ryynänen & Klapuri 2008, as the set ships it', melotranscript: 'melotranscript, as the set ships it', smstools: 'SMSTools, as the set ships it' }
mkdirSync(OUT, { recursive: true })

const rows = f => readFileSync(f, 'latin1').split(/\r?\n/).map(l => l.trim().split(/\s+/).map(Number)).filter(r => r.length >= 3 && r.every(Number.isFinite))
const notes = f => rows(f).map(([a, b, m]) => ({ time: a, duration: +(b - a).toFixed(4), midi: m })).filter(n => n.duration > 0)

const clips = []
for (const wav of readdirSync(join(SRC, 'Audios')).filter(f => f.endsWith('.wav')).sort()) {
  const id = wav.slice(0, -4), gt = join(SRC, 'Groundtruth_And_SotaTranscriptions', id + '.GroundTruth.txt')
  if (!existsSync(gt)) { console.warn('no truth for', id); continue }
  writeFileSync(join(OUT, id + '.json'), JSON.stringify(notes(gt)))
  if (!existsSync(join(OUT, wav))) symlinkSync(join(SRC, 'Audios', wav), join(OUT, wav))
  clips.push({ id, audio: wav, truth: { truth: id + '.json' }, kind: id.replace(/\d+$/, '') })
  for (const [s, about] of Object.entries(SOTA)) {
    const f = join(SRC, 'Groundtruth_And_SotaTranscriptions', `${id}.${s}.not`)
    if (!existsSync(f)) continue
    mkdirSync(join(CACHE, 'out', 'molina', s), { recursive: true })
    writeFileSync(join(CACHE, 'out', 'molina', s, id + '.json'), JSON.stringify({ engine: s, about, version: 'Molina et al. 2014, v1.0', seconds: null, notes: notes(f) }))
  }
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify({ name: 'molina', about: 'Molina, Barbancho, Tardón, Barbancho, ISMIR 2014', licence: 'see the set\'s README', clips }, null, 1))
console.log(clips.length, 'clips;', clips.reduce((s, c) => s + JSON.parse(readFileSync(join(OUT, c.truth.truth))).length, 0), 'true notes')

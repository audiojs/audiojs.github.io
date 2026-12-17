// MAESTRO v3 (Hawthorne et al., ICLR 2019; CC BY-NC-SA 4.0, measurement only): piano performances on a Disklavier,
// the instrument's own MIDI aligned to the audio within about 3 ms. The 12 shortest performances of its test split,
// fetched whole from the zip by range reads (cache/sets/maestro/).
//   node prep/maestro.mjs → cache/corpus/maestro/ (index.json, a truth file each, the audio linked)
// A note's offset is held while the sustain pedal is down (controller 64 at 64 or more), till the pedal lifts or the
// key is struck again, as Onsets and Frames and the MAESTRO papers score offsets.
import { readFileSync, writeFileSync, mkdirSync, symlinkSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

const A = process.env.AUDIO_ROOT || homedir() + '/projects/@audio'
const parse = (await import(A + '/midi/packages/midi-parse/parse.js')).default
const CACHE = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache'), SRC = join(CACHE, 'sets', 'maestro'), OUT = join(CACHE, 'corpus', 'maestro')
mkdirSync(OUT, { recursive: true })

const rows = readFileSync(join(SRC, 'maestro-v3.0.0.csv'), 'utf8').trim().split('\n').slice(1)
  .map(l => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')))
const clips = []
for (const [composer, title, split, , midi, wav, duration] of rows) {
  if (split !== 'test' || !existsSync(join(SRC, wav)) || !existsSync(join(SRC, midi))) continue
  const p = parse(readFileSync(join(SRC, midi)))
  const pedal = p.tracks.flat().filter(e => e.type === 'controller' && e.controller === 64).sort((a, b) => a.time - b.time)
  const down = t => { let v = 0; for (const e of pedal) { if (e.time > t) break; v = e.value } return v >= 64 }
  const lift = t => pedal.find(e => e.time > t && e.value < 64)?.time ?? Infinity
  const notes = p.notes.slice().sort((a, b) => a.time - b.time)
  const out = notes.map((n, i) => {
    let end = n.time + n.duration
    if (down(end)) {
      const again = notes.find((m, j) => j > i && m.midi === n.midi && m.time > n.time)?.time ?? Infinity
      end = Math.min(lift(end), again, p.duration)
    }
    return { time: +n.time.toFixed(4), duration: +(end - n.time).toFixed(4), midi: n.midi }
  })
  const id = wav.split('/').pop().replace(/\.wav$/, '')
  writeFileSync(join(OUT, id + '.json'), JSON.stringify(out))
  if (!existsSync(join(OUT, id + '.wav'))) symlinkSync(join(SRC, wav), join(OUT, id + '.wav'))
  clips.push({ id, audio: id + '.wav', truth: { truth: id + '.json' }, kind: `${composer}, ${title}`, seconds: +duration })
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify({ name: 'maestro', about: 'MAESTRO v3, the 12 shortest test performances (Hawthorne et al., ICLR 2019)', licence: 'CC BY-NC-SA 4.0: measurement only', clips }, null, 1))
console.log(clips.length, 'performances,', clips.reduce((s, c) => s + c.seconds, 0).toFixed(0), 's,', clips.reduce((s, c) => s + JSON.parse(readFileSync(join(OUT, c.truth.truth))).length, 0), 'notes')

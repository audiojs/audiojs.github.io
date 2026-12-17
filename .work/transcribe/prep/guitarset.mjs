// GuitarSet (Xi, Bittner, Pauwels, Ye, Bello, ISMIR 2018; CC BY 4.0): an acoustic guitar with a hexaphonic pickup, a
// note annotation per string (JAMS, namespace note_midi, the pitch in fractional MIDI), the room's microphone as the
// audio. Each excerpt was played twice, comping (chords) and soloing (a line, with double stops and bends).
//   node prep/guitarset.mjs [player] → cache/corpus/guitarset-solo/ and guitarset-comp/: one player's 30 + 30
// excerpts (05 unless named), a sixth of the set, so the other players stay for any tuning.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, symlinkSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CACHE = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache'), SRC = join(CACHE, 'sets', 'guitarset', 'extracted')
const player = process.argv[2] ?? '05'
for (const mode of ['solo', 'comp']) {
  const OUT = join(CACHE, 'corpus', 'guitarset-' + mode), clips = []
  mkdirSync(OUT, { recursive: true })
  for (const f of readdirSync(join(SRC, 'annotation')).filter(f => f.startsWith(player + '_') && f.endsWith(`_${mode}.jams`)).sort()) {
    const id = f.slice(0, -5), j = JSON.parse(readFileSync(join(SRC, 'annotation', f), 'utf8'))
    const notes = j.annotations.filter(a => a.namespace === 'note_midi').flatMap(a => a.data)
      .map(n => ({ time: +n.time.toFixed(4), duration: +n.duration.toFixed(4), midi: +n.value.toFixed(3) })).filter(n => n.duration > 0).sort((a, b) => a.time - b.time)
    const wav = id + '_mic.wav'
    if (!existsSync(join(SRC, 'audio_mono-mic', wav))) { console.warn('no audio for', id); continue }
    writeFileSync(join(OUT, id + '.json'), JSON.stringify(notes))
    if (!existsSync(join(OUT, wav))) symlinkSync(join(SRC, 'audio_mono-mic', wav), join(OUT, wav))
    clips.push({ id, audio: wav, truth: { truth: id + '.json' }, kind: id.split('_')[1].replace(/\d.*/, '') })
  }
  writeFileSync(join(OUT, 'index.json'), JSON.stringify({ name: 'guitarset-' + mode, about: `GuitarSet, player ${player}, ${mode} (Xi et al., ISMIR 2018)`, licence: 'CC BY 4.0', clips }, null, 1))
  console.log('guitarset-' + mode, clips.length, 'clips')
}

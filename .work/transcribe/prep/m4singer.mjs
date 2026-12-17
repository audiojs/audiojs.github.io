// M4Singer (Zhang et al., NeurIPS 2022 Datasets; CC BY-NC-SA 4.0, measurement only): studio Mandarin singing, 20 singers.
// The test split ROSVOT reports on (its configs/rosvot.yaml test_prefixes: the singers Alto-3 and Tenor-4 whole, and 9
// songs), 1,479 phrases, fetched from a DiffSinger-format mirror (cache/sets/m4singer/test_items.json: each phrase's
// phonemes with their durations, `notes` and `notes_dur` per phoneme).
//   node prep/m4singer.mjs → cache/corpus/m4singer/ (index.json, a truth file a phrase, the audio linked)
// A note's phonemes share its pitch and its duration, repeated on each (a consonant and its vowel: notes_dur 0.23 and
// 0.23 over ph_dur 0.07 and 0.16), and a slur starts a new note on the same vowel; so a note runs from its first phoneme
// until the phonemes' own durations add up to its duration. Pitch 0 is a rest.
import { readFileSync, writeFileSync, mkdirSync, symlinkSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CACHE = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache'), SRC = join(CACHE, 'sets', 'm4singer'), OUT = join(CACHE, 'corpus', 'm4singer')
mkdirSync(OUT, { recursive: true })
const { items, item_to_file } = JSON.parse(readFileSync(join(SRC, 'test_items.json'), 'utf8'))
const file = Object.fromEntries(Array.isArray(item_to_file) ? item_to_file : Object.entries(item_to_file))

const clips = []
let bad = 0
for (const it of items) {
  const notes = []
  let t = 0, cur = null
  it.phs.forEach((_, i) => {
    const d = it.ph_dur[i], p = it.notes[i]
    if (!cur || it.is_slur[i]) {
      if (cur) bad++   // a slur inside a note whose phonemes did not yet fill it
      cur = { time: t, duration: it.notes_dur[i], midi: p, filled: 0 }
    }
    cur.filled += d; t += d
    if (cur.filled >= cur.duration - 1e-3) { if (cur.midi > 0) notes.push({ time: +cur.time.toFixed(4), duration: +cur.filled.toFixed(4), midi: cur.midi }); cur = null }
  })
  if (cur) bad++
  const tg = file[it.item_name], wav = tg.replace('/TextGrid/', '/wav/').replace(/\.TextGrid$/, '.wav')
  if (!existsSync(join(SRC, wav))) { console.warn('no audio for', it.item_name); continue }
  const id = wav.replace(/\.wav$/, '').replace('/wav/', '_')
  writeFileSync(join(OUT, id + '.json'), JSON.stringify(notes))
  if (!existsSync(join(OUT, id + '.wav'))) symlinkSync(join(SRC, wav), join(OUT, id + '.wav'))
  clips.push({ id, audio: id + '.wav', truth: { truth: id + '.json' }, kind: it.item_name.split('#')[0] })
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify({ name: 'm4singer', about: 'M4Singer test split as ROSVOT takes it (Zhang et al., NeurIPS 2022)', licence: 'CC BY-NC-SA 4.0: measurement only', clips }, null, 1))
console.log(clips.length, 'phrases,', clips.reduce((s, c) => s + JSON.parse(readFileSync(join(OUT, c.truth.truth))).length, 0), 'notes;', bad, 'notes not filled by their phonemes')

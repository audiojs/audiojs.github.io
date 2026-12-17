// Slakh2100 (Manilow, Wichern, Seetharaman, Le Roux, WASPAA 2019; CC BY 4.0): Lakh MIDI songs rendered stem by stem
// with sampled instruments, so each stem's truth is its own MIDI file. The stems fetched to cache/sets/slakh/ (from a
// mirror of its redux validation tracks at 16 kHz, YourMT3's: 40 bass stems and 40 leads, synth lead, reed, brass and
// pipe) become two sets of one line each:
//   node prep/slakh.mjs → cache/corpus/slakh-bass/, slakh-lead/ (index.json, <track>_<stem>.json truth, audio linked)
// A stem's notes from its MIDI (@audio/midi-parse); its class and program from the track's metadata.yaml.
// The bass stems sound an octave under their MIDI, as a bass part is written an octave over the sound: on every one of
// the 40, the onsets pYIN, @audio/neural-pitch and Basic Pitch find on a true note's are 12 semitones under it (15,031
// of 15,431 for pYIN), and a spectrum of a held note has its lowest strong partial there (Track01514_S01, MIDI 50:
// 73.0 Hz, a fifth of the level at 146.8). The truth is moved to the sound (SOUNDS), so it scores what is heard.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, symlinkSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

const A = process.env.AUDIO_ROOT || homedir() + '/projects/@audio'
const parse = (await import(A + '/midi/packages/midi-parse/parse.js')).default
const CACHE = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache'), SRC = join(CACHE, 'sets', 'slakh')
const SETS = { 'slakh-bass': ['Bass'], 'slakh-lead': ['Synth Lead', 'Reed', 'Brass', 'Pipe'] }
const SOUNDS = { Bass: -12 }   // semitones from the MIDI to the sound, by class

// the stem's block of metadata.yaml: its two-space key, then its four-space fields
const meta = (yaml, stem) => {
  const block = yaml.split(/\n  (?=S\d\d:)/).find(b => b.startsWith(stem + ':')) ?? ''
  const field = k => block.match(new RegExp(`\\n    ${k}: (.*)`))?.[1]?.trim()
  return { inst: field('inst_class'), program: field('midi_program_name'), drum: field('is_drum') === 'true' }
}

for (const [name, classes] of Object.entries(SETS)) {
  const OUT = join(CACHE, 'corpus', name), clips = []
  mkdirSync(OUT, { recursive: true })
  for (const track of readdirSync(SRC).filter(d => /^Track\d+$/.test(d)).sort()) {
    const yaml = readFileSync(join(SRC, track, 'metadata.yaml'), 'utf8')
    for (const wav of readdirSync(join(SRC, track, 'stems')).filter(f => /^S\d\d\.(wav|flac)$/.test(f))) {
      const stem = wav.slice(0, 3), mid = join(SRC, track, 'MIDI', stem + '.mid'), m = meta(yaml, stem)
      if (!existsSync(mid) || m.drum || !classes.includes(m.inst)) continue
      const id = `${track}_${stem}`, notes = parse(readFileSync(mid)).notes
        .map(n => ({ time: +n.time.toFixed(4), duration: +n.duration.toFixed(4), midi: n.midi + (SOUNDS[m.inst] ?? 0) })).filter(n => n.duration > 0).sort((a, b) => a.time - b.time)
      writeFileSync(join(OUT, id + '.json'), JSON.stringify(notes))
      const audio = id + wav.slice(3)
      if (!existsSync(join(OUT, audio))) symlinkSync(join(SRC, track, 'stems', wav), join(OUT, audio))
      // a line with notes over each other (a double stop, a held note under the next): counted, for the reader
      let over = 0; for (let i = 1; i < notes.length; i++) if (notes[i].time < notes[i - 1].time + notes[i - 1].duration - 0.05) over++
      clips.push({ id, audio, truth: { truth: id + '.json' }, kind: m.program, overlapping: over })
    }
  }
  writeFileSync(join(OUT, 'index.json'), JSON.stringify({ name, about: `Slakh2100 ${classes.join(', ')} stems (Manilow et al., WASPAA 2019), redux validation tracks at 16 kHz`, licence: 'CC BY 4.0', clips }, null, 1))
  console.log(name, clips.length, 'stems,', clips.reduce((s, c) => s + c.overlapping, 0), 'notes overlapping the one before')
}

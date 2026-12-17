# Audio to MIDI: which engine, on what

The owner, 16 Dec 2026: "for audio to midi detection we will need to make a research article comparing all existing
methods on corpus of examples. We have to make sure (work out) the algorithm so it's best in class ... collect all of
their results into corpus and make visual compare... I even think our audio to midi tool can have switchable engine".
The same day, a user of `/util/audio-to-midi/` wrote about a sung bassline: "Polyphonic mode produces a significantly
better musical result than Melody mode ... Melody mode appears to detect a large number of harmonics as separate notes."

This is the record of the bench: what was read, what was measured, what was built. The article for readers will be
the lab's, as deslop's is (`lab/deslop/`). Measured on an M4 Max, the packages from their checkouts.

## What is in this folder

- `engines.mjs`: the JavaScript engines, from the checkouts; `node engines.mjs in.wav out.json [engine ...]` runs them
  on one file of any format, with pYIN's pitch for the figure.
- `mono.mjs`: Basic Pitch heard one note at a time, two ways (below).
- `engines/`: the Python engines, a wrapper each writing the same JSON (`engines/README.md`: setup, licences).
- `prep/<set>`: a set made or read into `cache/corpus/<set>/` (`index.json`: clips, each its audio and its truth by
  annotator; truth and estimates alike `[{ time, duration, midi }]`).
- `run.mjs`: `node run.mjs <set> [engine ...]`, the JavaScript engines over a set, four workers, to
  `cache/out/<set>/<engine>/<clip>.json`.
- `score.py`: `uv run score.py <set>`, `mir_eval.transcription` (0.8.2) at its defaults, mean over clips and
  annotators, and three shares for what a user sees go wrong: overtones written as notes, octave errors, notes in
  silence; to `cache/scores/<set>.json`.
- `tony.mjs`: pYIN + Tony with the onset split (below), its segmentation written out so it can be changed; with no
  option its notes equal `@audio/pitch-pyin`'s (held on a clip, `tony` against `pyin`).
- `refine.mjs`: what may follow a line's notes (a clarity floor, the take's tuning, the key), a variant named
  `pyin+floor0.1`, `pyin+tuned+keyed`.
- `look/`: why an engine loses (`errs.py`), its onset lag (`lag.py`), what marks a merged syllable
  (`rearticulate.mjs`), which octave Slakh's bass sounds in (`octave.py`).
- `figure.mjs`: notes as an SVG, a lane per engine, one file's (over pYIN's pitch) or a clip of the corpus's (over its
  truth, a note cyan where found, red where an overtone, amber otherwise).
- `cache/` (not in git): the sets, the user's recording (`private/`), the engines' venvs and weights, what they write.

## 16 Dec: the user's recording, and the fix

A sung bass line, 15.25 s, AAC from a phone, mono 48 kHz. Private: sent to the owner by email; it is in `cache/` and in
no page, and goes into the article only with its singer's consent.

| Engine | Where | Notes | Above C4 | What it wrote |
|---|---|---|---|---|
| `@audio/mir-transcribe` (Klapuri 2006 multi-F0, continuity) | the tool's Melody mode till 16 Dec | 237 | most | notes from C5 to C6 through the 3 s of room noise before the singing, the line under them in pieces |
| Basic Pitch (`@audio/neural-transcribe`) | the tool's Polyphonic mode | 34 | 1 | the line, each B♭2 cut in two or three, C3 split into C♯3 and C3, a G1 in the noise at 0.9 s, E♭4 and F4 overtones |
| pYIN + Tony (`@audio/pitch-pyin` `notes`) | the tool's Melody mode from 16 Dec | 21 | 0 | the phrase twice, B♭2 B♭2 B♭2 B♭2 (the first two of each pair sung low, read A2 or A♭2) F3 E♭3 C3 E♭3; an A♭1 at 1.09 s in the noise (clarity 0.02) |
| pYIN + Tony on `@audio/neural-pitch` | not in the tool | 20 | 0 | the same, without the A♭1; 2.0 s against 0.27 s |

What is left on pYIN's line is the singer's intonation, not the engine: the C3 is sung at 134.6 Hz, 48 cents over C3
(on the line between C3 and C♯3), the E♭3s 30 to 50 cents flat, the first syllable of each phrase scooped from below.
A transcriber that rounds to the nearest semitone cannot know which was meant; one that knows the key could prefer the
note in it (a thing to measure, below).

The fix: Melody mode runs pYIN with Tony's note model (`scripts/pages/audio-to-midi.mjs`), a note's velocity its level
against the loudest's, raised to 2/3 (`@audio/midi-render` plays velocity v at amplitude v^1.5). Its test
(`scripts/pages/audio-to-midi.test.mjs`) adds a sung bass line under noise 10 dB below it, each note's fundamental
weaker than its 2nd to 4th partials: pYIN gives its six notes at 30, 20 and 10 dB; mir-transcribe at 10 dB gives 9, 3
above C4.

Measured before, by the packages, on Vocadito (40 solo singing clips, two annotators; `mir_eval.transcription`, onset
within 50 ms, pitch within 50 cents, mean over clips and both annotators):

| Engine | Onset + pitch F | + offset | Source |
|---|---|---|---|
| pYIN + Tony | 0.774 | 0.648 | `@audio/neural-pitch` README, Benchmark |
| pYIN + Tony on the neural stage 1 | 0.776 | 0.608 | same |
| Basic Pitch | 0.495 | about 0.31 (annotator 1) | `@audio/neural-transcribe` README, Accuracy |
| mir-transcribe | 0.195 | about 0.12 (annotator 1) | same |
| VOCANO, the dataset paper's baseline | 0.57 / 0.63 (annotators 1 / 2) | 0.43 / 0.49 | [vocadito paper](https://arxiv.org/html/2110.05580v2) |

## 16 Dec, later: Basic Pitch one note at a time, and a check set

The user's second question asks for Basic Pitch's output made monophonic. Two ways, in `mono.mjs`:

- `bp-mono`: Basic Pitch's note posterior decoded by a Viterbi over silence and its 88 keys, one at a time; silence
  weighed so a key wins from Basic Pitch's own frame threshold, 0.3; a run of a key parted where its onset posterior
  peaks at 0.5 and the level rises as Tony asks of a re-articulation. Without that level test it cut every held note
  of a vibrato into pieces of 85 ms: the onset head fires on each swing.
- `pyin-bp`: Basic Pitch's pitch contour as pYIN's stage 1, Tony's note model after it, so it differs from the tool's
  Melody mode by what hears the pitch alone.

On the user's take `bp-mono` writes 21 notes, the line pYIN finds and a G1 in the noise; `pyin-bp` writes 2. Basic
Pitch is unsure of this voice: its note posterior reaches 0.27 to 0.65 on the sung B♭2s, and its contour peaks at
0.14 to 0.39, which pYIN's HMM reads as unvoiced. Calibrating that weight belongs on a development half of a sung
set, not on this take.

`synth` (`prep/synth.mjs`): 24 lines made here with exact truth and the take's traps on purpose (a fundamental weaker
than its 2nd to 4th partials in two clips of three, vibrato to ±40 cents, scoops, repeated notes parted by a level
dip, pink noise 30, 20 or 10 dB under, a second of noise first). A check that each engine runs and fails where it
should, not evidence about singing: the article's figures are the recorded sets'.

| engine | COn | COnP | COnPOff | notes / truth | over | octave | void |
|---|---|---|---|---|---|---|---|
| pyin | .998 | .998 | .993 | 1.00 | 0 | 0 | 0 |
| pyin-neural | .998 | .998 | .993 | 1.00 | 0 | 0 | 0 |
| pyin-bp | .981 | .981 | .976 | 1.00 | 0 | 0 | 0 |
| bp-mono | .921 | .921 | .837 | 0.98 | 0 | 0 | .5 % |
| basic-pitch | .672 | .670 | .495 | 1.75 | 13.1 % | 8.4 % | .3 % |
| mir | .191 | .144 | .079 | 6.28 | .1 % | 0 | 76.6 % |

pYIN is near perfect on lines made of harmonic tones: the set is what pYIN is built for, so its rank here says
nothing about a voice; Basic Pitch's 13 % of overtones and 8 % of octave errors, and mir-transcribe's notes in the
noise, are the user's complaints reproduced.

## 16 Dec, evening: the corpus scored, and one gain

Every figure here is `score.py`'s, mean over a set's clips; COnP is the F-measure of notes found at onset (50 ms) and
pitch (50 cents), the headline. A setting was chosen on one half of a set (`HALF=0`, its even clips) and its score
read on the other (`HALF=1`).

Molina, 38 sung clips (sung pitch as truth):

| engine | COn | COnP | COnPOff | notes / truth | in the tool? |
|---|---|---|---|---|---|
| GAME (openvpi, large) | .936 | .888 | .542 | 1.04 | no: weights CC BY-NC-SA |
| SOME (openvpi) | .894 | .832 | .478 | 1.09 | no: weights CC BY-NC-SA |
| pYIN + Tony, parted at SuperFlux (`tony-flux4`) | .775 | .679 | .549 | 1.11 | can be: ours, MIT |
| pYIN + Tony (the tool's Melody mode) | .701 | .606 | .460 | 0.92 | yes |
| pYIN + Tony on the neural stage 1 | .703 | .595 | .427 | 0.94 | can be |
| melotranscript, as the set ships it | .634 | .573 | .471 | 1.04 | |
| SMSTools, as the set ships it | .660 | .557 | .401 | 1.15 | |
| Basic Pitch, ours (ONNX) / Spotify's own | .593 / .593 | .524 / .523 | .345 / .345 | 1.25 | Polyphonic |
| Ryynänen & Klapuri 2008, as the set ships it | .645 | .477 | .308 | 0.97 | |
| ROSVOT | .270 | .237 | .184 | 1.14 | see below |
| mir-transcribe | .250 | .141 | .072 | 4.37 | retired |

Our Basic Pitch port and Spotify's own package agree to the third decimal: the differential check of the port on a set.

Where pYIN + Tony loses on Molina (`look/errs.py`: the true notes not found, and why): 11.2 % of the true notes
merged into the note before at the same pitch (a syllable sung again: Tony parts a note only where the level rises by
1/0.7 within two frames), 7.3 % begun more than 50 ms early, 5.8 % at the wrong pitch, 4.9 % with nothing near. SuperFlux
(`tony.mjs`) marks the merged onsets: at the value 5 % of frames inside correctly found notes reach, 73 % of them, where
the level rise 33 % (`look/rearticulate.mjs`; on the odd clips 69 % and 32 %). A peak of SuperFlux over t times the clip's median, with a note's room on both sides, parts
the note:

| t | 2 | 2.5 | 3 | 3.5 | 4 | 5 | 6 | none |
|---|---|---|---|---|---|---|---|---|
| COnP, even clips (chosen on) | .583 | .641 | .660 | .673 | **.674** | .669 | .659 | .609 |
| COnP, odd clips (reported) | .602 | .662 | .687 | .689 | **.684** | .685 | .667 | .603 |

So t = 4: +8.1 points on the half it was not chosen on, merged notes from 11.2 % to 4.5 %; on the check set nothing
moves (vibrato does not trip it). On singing. Tried after it and dropped, each within a point or worse on both halves: moving a
note's start to SuperFlux's peak within 50, 80 or 120 ms (+.005 at 50 ms, −.03 at 120), the pitch's median taken past
the first quarter or 40 % of the note (−.03, −.06: Molina's truth is the pitch sung, scoop and all), the take's own
tuning taken off before rounding (−.09) and a note out of the detected key moved into it (−.06), for the same reason.
A floor on Tony's clarity at 0.1 drops the A♭1 blips in the user's take and moves Molina by +.001.

Then the same split on the instruments, and it breaks them: GuitarSet's solos .869 → .758, Slakh's bass .868 →
.780, each with a third more notes than the truth: SuperFlux peaks inside a plucked note as it dies away. Normalising
SuperFlux by its median inside notes, not over the clip (a solo with long rests has a median of near nothing), does not
help (at 10× that median, still .79 and .82). What tells a new note from a dying one is the level: a note sung or plucked
again rises, a dying one does not. So a part needs the level to rise there too, the lesser of the two frames up to the
peak at most a share of the greatest of the four after it (`rise`); and a rule by how the note goes, held or dying
(`sustain`), did no better than `rise` on any set. Chosen on the even halves, read on the odd (COnP, the tool's Melody
mode first):

| set (odd half) | pYIN + Tony | SuperFlux alone (`tony-flux4`) | and the level rising to 0.9 | and to 0.8 |
|---|---|---|---|---|
| Molina, singing | .603 | **.684** | .667 | .646 |
| GuitarSet solos | .882 | .773 | .878 | **.888** |
| Slakh bass | .862 | .782 | .851 | **.862** |

Over every clip of each set against pYIN + Tony, clip by clip: the split with a rise to 0.8 (`tony-nflux4-rise0.8`)
+.033 on Molina (25 clips better, 3 worse of 38, the worst −.019), +.003 on the guitar (8 and 7 of 30), −.001 on the
bass (4 and 4 of 40, one clip −.11); with no rise asked, +.073 on Molina (30 and 8) and a loss of 8 to 11 points on the
instruments. So two forms: for any line, the split where the level rises to 0.8, a gain on singing and none lost
elsewhere; for a voice, SuperFlux alone, twice that gain on singing, wrong for a plucked string. The user's take is
the same under all three (its repeated B♭2s are parted by level already); the check set too.

GAME still leads by 21 points, and the rest of the gap is not one fault: onsets more than 50 ms off (11 % of the true
notes against GAME's 3 %), pitch (5.2 % against 3.7 %), notes written where none is (24 % of what it writes against 9 %).
A learned model is what closes it; the open ones good at singing (SOME, GAME) carry non-commercial weights.

ROSVOT's onsets come 66 ms before Molina's, every clip alike (27 % within 50 ms; `look/lag.py`): it was trained on M4Singer alone,
where a note begins at its syllable's first consonant. Its score is read on M4Singer, its own set.

Slakh bass (the truth moved an octave down to the sound, `prep/slakh.mjs`):

| engine | COn | COnP | COnPOff | over | octave | void |
|---|---|---|---|---|---|---|
| pYIN + Tony on the neural stage 1 | .916 | .902 | .708 | 0 | 0 | 1.9 % |
| YourMT3+ (trained on Slakh's training tracks, with its MIDI's octave) | .973 | .890 | .818 | 7.4 % | 7.4 % | .3 % |
| pYIN + Tony, clarity floor 0.1 | .891 | .875 | .706 | .1 % | .1 % | 8.9 % |
| pYIN + Tony (the tool's Melody mode) | .884 | .868 | .699 | .1 % | .1 % | 10.4 % |
| Basic Pitch one key at a time (`bp-mono`) | .852 | .846 | .523 | .2 % | .2 % | 2.8 % |
| Basic Pitch (the tool's Polyphonic mode) | .638 | .621 | .376 | 39.0 % | 28.9 % | 3.1 % |
| mir-transcribe | .385 | .284 | .190 | 1.4 % | .3 % | 61.3 % |

Basic Pitch writes 39 % of its notes on a bass line as overtones: the user's complaint, on 40 stems.

M4Singer, the test split as ROSVOT takes it (1,479 phrases; the score's notes as truth, a note beginning at its
syllable's first consonant):

| engine | COn | COnP | COnPOff | lag | COnP@lag |
|---|---|---|---|---|---|
| ROSVOT (trained on M4Singer's other phrases) | .795 | .681 | .599 | +1 ms | .680 |
| Basic Pitch one key at a time (`bp-mono`) | .378 | .329 | .195 | +45 ms | .374 |
| pYIN + Tony on the neural stage 1, parted (`tony-neural-flux4`) | .351 | .265 | .191 | +60 ms | .311 |
| `tony-flux4` | .312 | .261 | .200 | +64 ms | .307 |
| pYIN + Tony (the tool's Melody mode) | .299 | .255 | .194 | +63 ms | .293 |
| GAME | .266 | .222 | .106 | +70 ms | .371 |
| SOME | .251 | .209 | .099 | +72 ms | .345 |
| Basic Pitch (the tool's Polyphonic mode) | .232 | .199 | .102 | +71 ms | .270 |
| mir-transcribe | .262 | .096 | .050 | +51 ms | .109 |

The pitch is not what loses most here: at each true note's middle the note pYIN writes is the true one for 78.7 % of
them and a semitone off for 12.0 %, no singer's median off (ROSVOT 86.8 %, GAME 77.0 %, SOME 77.8 %). The onset is: every engine not
trained on this set begins a note 45 to 72 ms after it, where the vowel starts, and a consonant's length varies too
much for a constant to take it back (COnP@lag stays under .38). ROSVOT, trained here, begins it at the consonant and is
66 ms early on Molina. So the two sets measure two conventions; for a sung line written down to keep its timing, the
beat falls on the vowel (a singer puts the consonant ahead of it), which is Molina's, and Molina ranks the engines for
this tool. The paper's ROSVOT row (COn 94.0, COnP 80.3) is the one ROSVOT reports with its own pipeline on this split;
ours, .795 and .681, runs its word boundary predictor and not given words: not reproduced, the difference not traced.

MAESTRO, 12 test performances (onset F as the piano papers report it; offsets held by the pedal in the truth, which
Transkun's packaged model does not write, so COnPOff says little): Transkun V2 COn .990 (its paper: 98.32 on the whole
test split), Basic Pitch .751, mir-transcribe .641.

GuitarSet, player 05, solos (the pitch played as truth): pYIN on Basic Pitch's contour .888, pYIN on the neural stage 1
.887, Basic Pitch .872, the tool's Melody mode .869, `bp-mono` .772, mir-transcribe .469. Comping: Basic Pitch COn
.786 (its paper's onset F on GuitarSet: .79), COnP .750, mir-transcribe .348.

## What the owner's links hold (read 16 Dec)

| Link | What it is | For the bench |
|---|---|---|
| [lumakeys.com](https://lumakeys.com/) | A Mac app for learning piano from falling notes; audio to MIDI for solo piano among its features ("It's made for piano, so band mixes or vocals won't give you a useful result"), with velocity and pedal; local, $79 after 5 free transcriptions; no model named, no figures, no demo files | an engine to run by hand on piano clips, if the owner wants commercial rows |
| [yueai.ai](https://yueai.ai/) | "YuE2 AI": a song generator; its MIDI is the score of songs it made, not a transcription | nothing |
| [note.com/freetrack](https://note.com/freetrack/n/n5b61ec3dc400) | Takumi Chiva, 27 Oct 2026: an introduction to NeuralNote v2 (DamRsn), "not a measured review" by its own words; most of it behind a 500 yen wall; it says v2 writes a MIDI file per instrument | NeuralNote v2 as an engine: what it runs inside is to be read in its repository |
| [x.com/p1long_](https://x.com/p1long_/status/2122782871752782286) | Phillip Long (UCSD), 17 Nov 2026: SPDMX, "open stem audio from the public-domain PDMX dataset" | a corpus with exact truth: [arXiv 2611.09140](https://arxiv.org/abs/2611.09140), 253,982 songs, 490,159 mono FLAC stems paired with MIDI, rendered by FluidSynth or MIDI-DDSP, CC BY 4.0 |
| [muscriptor.kyutai.org](https://muscriptor.kyutai.org/) | MuScriptor, Kyutai and Mirelo: multi-instrument transcription, a decoder-only transformer on 5 s chunks, trained on 170k songs; code MIT, weights CC BY-NC 4.0 (gated on Hugging Face); `uvx muscriptor transcribe`, Apple silicon through Metal; one example track (Lost Deposit, Headache) | an engine to run locally; not shippable in the tool (weights non-commercial, 100M to 1.3B parameters) |

The pasted summary of recent work, checked against its sources the same day: the papers it names exist
(PianoPoet [2612.11981](https://arxiv.org/abs/2612.11981), the 2025 AMT Challenge [2603.27528](https://arxiv.org/abs/2603.27528),
streaming piano [2503.01362](https://arxiv.org/abs/2503.01362), optimal transport [2605.17405](https://arxiv.org/abs/2605.17405),
cross-modal translation [2505.12863](https://arxiv.org/abs/2505.12863)). Three of its statements are wrong:
[2604.10283](https://arxiv.org/abs/2604.10283) is audio and MIDI retrieval, not transcription; the Basic Pitch paper
reports no test scores on MedleyDB or iKala (training data only); Kyutai's partner work is MuScriptor, and
[Mirelo's Audio-to-MIDI 2](https://mirelo.ai/blog/audio-to-midi-2-velocity) (11 Dec 2026, velocity; closed; no sets
or figures published, "improves on Audio-to-MIDI 1 across our evaluation sets") does not mention Kyutai.

## The field, by family (verified 16 Dec; each figure from the paper named)

Singing, one line. No paper since the dataset's reports notes on Vocadito. On M4Singer
([ROSVOT, ACL 2024](https://arxiv.org/html/2405.09940), clean test, COn / COnP / COnPOff %): ROSVOT 94.0 / 80.3 / 77.4,
Yong et al. 2023 92.0 / 72.7 / 65.8, MusicYOLO COnPOff 58.9, VOCANO 50.2, Tony 67.5 / 45.7 / 43.9. On MIR-ST500 (with
accompaniment; [Mel-RoFormer](https://arxiv.org/html/2409.04702) Table 3): Mel-RoFormer-large .819 / .798 / .625, no
weights found. So Tony leads on Vocadito and trails by 35 points on M4Singer: the corpus decides the ranking, and the
bench must hold both kinds. Open: [ROSVOT](https://github.com/RickyL-2000/ROSVOT) (MIT), [SOME](https://github.com/openvpi/SOME)
and [GAME](https://github.com/openvpi/GAME) (openvpi, MIT code; GAME exports ONNX), VOCANO (MIT), MusicYOLO (Apache-2.0).

Instrument-agnostic, polyphonic. [Basic Pitch](https://arxiv.org/abs/2203.09893) (16,782 parameters, Apache-2.0),
onset F without / with offset: GuitarSet .79 / .56, MAESTRO .71 / .11, Slakh .42 / .21, Molina (singing) .52 / .35.
[Harmonica](https://arxiv.org/html/2609.04640) (4 Sep 2026) re-measures it and reports a 26.3K-parameter model at
GuitarSet .863 / .664, MAESTRO .880 / .647, Slakh-stem .731 / .532: no code or weights found.

Piano, MAESTRO v3 onset / onset+offset F1: [Transkun V2](https://github.com/Yujia-Yan/Transkun) 98.32 / 93.48 (MIT),
SFT-CRNN 98.36 / 90.78 (no code), PianoPoet 97.94 / 91.50 (not released), hFT-Transformer 97.44 / 90.53 (weights
CC BY-NC-SA), Kong et al. 96.72 onset (Apache-2.0, archived), Onsets and Frames 95.32 / 80.50.

Multi-instrument: [MT3](https://arxiv.org/html/2111.03017) (Apache-2.0 code), [YourMT3+](https://arxiv.org/html/2407.04822)
(GPL-3.0 code, weights tagged Apache-2.0; bass on Slakh 93.20 onset F1, and its authors note most bass "transcribed one
octave higher" by MT3), [MuScriptor](https://arxiv.org/abs/2607.08168) (ISMIR 2026; ahead of YourMT3+ on RWC-P and its
own set, behind it on Bach10, RWC-C and Dagstuhl ChoirSet). 2025 AMT Challenge, onset F1 with instrument
([2603.27528](https://arxiv.org/html/2603.27528)): MIROS .600, YourMT3 MoE .594, MT3 .393, Basic Pitch .063.

Bass, low register: no dedicated recent model with released weights found.

## The corpus

With truth, scored by `score.py`. Fetched 16 Dec into `cache/sets/` (not in git; the non-commercial sets may be measured
and never published: no audio of theirs, no annotation of theirs drawn in the article) and read by `prep/<set>.mjs`
into `cache/corpus/`. What a set's truth pitch is decides what it rewards: the pitch sung (Molina, GuitarSet) or the
note meant (M4Singer, Slakh, MAESTRO, from scores or MIDI).

| Set | What | Truth pitch | Licence | From | Checked |
|---|---|---|---|---|---|
| `molina` | 38 clips of solo singing, children and adults, 1,153 s, 2,154 notes, with the notes of three systems of 2014 | sung (cents) | CC BY-NC 4.0, "non-commercial use only. You can not redistribute it nor modify them" | [RIUMA](https://hdl.handle.net/10630/28486), Universidad de Málaga | zip md5 as the host gives it |
| `m4singer` | studio Mandarin singing, the test split ROSVOT takes (Alto-3 and Tenor-4 whole, 9 songs), 1,479 phrases, 2.27 h, 15,987 notes | the score's | CC BY-NC-SA 4.0 | a DiffSinger-format mirror on Hugging Face (`cyjin-yl/m4singerForDiffSingerSVS`), the official host being a Google Drive | transport (LFS sha256) only; a note rebuilt from phonemes, every note filled |
| `slakh-bass` | 40 bass stems, whole songs, 16 kHz, 16,835 notes | MIDI, moved an octave down to the sound | CC BY 4.0 | YourMT3's mirror of the redux validation tracks (`choihy/slakh2100_midi_by_ymt3`), Zenodo refusing | transport only |
| (`slakh-lead`) | 40 synth lead, reed, brass and pipe stems | MIDI | CC BY 4.0 | the same | not scored: the MIDI is no truth for these sounds. Patch by patch the sound stands 0, −12 or −24 semitones from it (a calliope lead −12 on 326 of 334 notes, a sawtooth −24 on 306 of 400, a horn −12), the pitch begins 20 to 118 ms after the MIDI's onset (a flute's breath), and a clarinet stem is half chords; set right stem by stem, the truth would be fitted to the engines it is to judge |
| `guitarset-solo`, `-comp` | player 05's 30 solos and 30 comping takes, the room microphone | played (cents) | CC BY 4.0 | a parquet mirror (`taohu/guitarset`) | the audio byte for byte against mirdata's md5 on 2 of 2 tracks; the JAMS re-serialised, its 3 errata unchecked |
| `maestro` | the 12 shortest test performances, 1,458 s, 17,220 notes, offsets held by the pedal | MIDI | CC BY-NC-SA 4.0 | Google's zip, by range reads | the zip's CRCs |
| `synth` | 24 lines made here (above) | exact | ours | `prep/synth.mjs` | |

Not fetched: Vocadito (only on Zenodo, which refuses this network: to download in a browser, `vocadito.zip`, md5
`dea40fd18f14d899643c4ba221b33a46`); SPDMX (1.5 TB behind an account on the Mozilla Data Collective, no subset; PDMX's
own MIDI rendered here would be its like); TONAS (on request); MIR-ST500 (YouTube links only); BabySlakh (Zenodo).

Without truth, drawn and listened to only: the user's recording (private), the site's `samples/`, MuScriptor's example.

## The engines

Each engine's licence is its code's and its weights' as read on their own pages (`engines/README.md` quotes them).

| Engine | Kind | Licence | Runs | Best on (COnP) | For the tool |
|---|---|---|---|---|---|
| pYIN + Tony | one line | MIT (ours) | browser, 0.04 CPU s a second | GuitarSet solos .869, bass .868, Molina .606 | Melody, since 16 Dec |
| pYIN + Tony, parted where SuperFlux peaks and the level rises (`tony-nflux4-rise0.8`) | one line | MIT (ours) | browser, +SuperFlux | Molina +.033, nothing lost elsewhere | the next Melody: to port to `@audio/pitch-pyin` |
| pYIN + Tony, parted where SuperFlux peaks (`tony-flux4`) | a voice | MIT (ours) | browser | Molina .679 | a "voice" setting, if the tool asks |
| pYIN + Tony on the neural stage 1 | one line | MIT (ours) | browser, 8× pYIN | bass .902, GuitarSet solos .887 | candidate for instruments and noise |
| Basic Pitch | polyphonic | Apache-2.0 | browser | GuitarSet comping .750, MAESTRO .669 | Polyphonic |
| Basic Pitch one key at a time (`bp-mono`), on its contour (`pyin-bp`) | one line | Apache-2.0 | browser | bass .846; GuitarSet solos .888 (`pyin-bp`) | below pYIN on singing: not worth a mode |
| mir-transcribe | polyphonic | MIT (ours) | browser | last everywhere | retired 16 Dec |
| GAME, SOME (openvpi) | singing | code MIT, weights CC BY-NC-SA 4.0 | Python, GPU; 378 and 449 MB | Molina .888 and .832 | not as they are: the weights' licence |
| ROSVOT | singing | code MIT, weights not stated | Python; 630 MB with its pitch model | M4Singer .681 (its own convention) | no |
| Transkun V2 | piano | MIT, weights in the package | Python, GPU; 56 MB | MAESTRO .990 | a piano engine, if it runs in a page (semi-CRF decoding to port) |
| YourMT3+ | multi-instrument | code GPL-3.0 (repository) or Apache-2.0 (its Space), unresolved | Python, GPU (0.36 of real time), 7 GB of memory | MAESTRO .971, GuitarSet .940 and .941 (trained on GuitarSet; whether player 05 is held out not checked), bass .890 (its octave errors Slakh's own MIDI octave, learned), Molina .711 | a row of the article |
| MuScriptor | multi-instrument | code MIT, weights CC BY-NC 4.0, gated | Python | not run: the owner accepts its terms on Hugging Face | a row of the article |
| MT3 | multi-instrument | Apache-2.0 | its dependencies do not resolve on macOS arm64 | not run | no |
| Mirelo 2, Songscription, Klangio, LumaKeys, Melodyne, NeuralNote v2 | commercial or desktop | closed, but NeuralNote | by hand | not run | rows only if the owner runs them, only CC-licensed audio uploaded |

## What is settled, what is open

Settled by the sets:
- One line: pYIN + Tony leads what a page can run, on singing and on instruments; Basic Pitch writes overtones and
  octaves as notes on a line (39 % of its notes on bass), decoded one note at a time it still trails pYIN.
- Snapping notes to a tuning or a key loses where the truth is the pitch sung (Molina, −.09 and −.06); the blips in the
  user's take go with a clarity floor of 0.1, which changes no set by more than a point.
- The split: where the level rises, a gain on singing and no loss on instruments; SuperFlux alone, twice the gain on a
  voice and 8 to 11 points lost on a plucked string.
- The open singing models (GAME, SOME) are 15 to 21 points ahead of the best of ours on singing, and their weights are
  non-commercial.

Open:
1. The tool: port the split with the rise (`tony.mjs` `flux: 4, rise: 0.8`) into `@audio/pitch-pyin`'s `notes()`, a
   release, then the tool's Melody mode; a voice setting (SuperFlux alone) only if the page asks sung or played.
2. Best in class on singing needs a learned model with weights the site may use: openvpi's permission for GAME's, or
   a model trained on data that allows it (none of the sung sets here does: Molina, M4Singer and the rest are
   non-commercial; Vocadito, CC BY, is 40 clips).
3. Vocadito (blocked here) to confirm the singing ranking on a second sung set with vowel onsets.
4. MuScriptor (the owner's Hugging Face terms), and the licence question of YourMT3+.
5. A piano engine: Transkun in a page (56 MB, MIT).
6. The article: the lab's, with figures drawn from `cache/scores/` and the clips of the CC BY sets (GuitarSet, Slakh)
   only; no audio or annotation of Molina, M4Singer or MAESTRO in it.

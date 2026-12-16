# Audio to MIDI: which engine, on what

The owner, 16 Dec 2026: "for audio to midi detection we will need to make a research article comparing all existing
methods on corpus of examples. We have to make sure (work out) the algorithm so it's best in class ... collect all of
their results into corpus and make visual compare... I even think our audio to midi tool can have switchable engine".
The same day, a user of `/util/audio-to-midi/` wrote about a sung bassline: "Polyphonic mode produces a significantly
better musical result than Melody mode ... Melody mode appears to detect a large number of harmonics as separate notes."

This is the record of the bench: what was read, what was measured, what was built. The article for readers will be
the lab's, as deslop's is (`lab/deslop/`). Measured on an M4 Max, the packages from their checkouts.

## What is in this folder

- `engines.mjs`: every engine we have, on one mono 44.1 kHz float32 file, its notes to JSON
  (`node engines.mjs in.f32 out.json`; `ffmpeg -i x -ac 1 -ar 44100 -f f32le in.f32` makes the input).
- `figure.mjs`: that JSON as an SVG, a lane per engine, its notes over pYIN's pitch in grey, notes above C4 in red.
- `cache/` (not in git): the sets, the user's recording, what the engines write.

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

## The corpus (to build)

With truth, scored by `mir_eval.transcription` (COn, COnP, COnPOff) and two counts for the user's complaints: notes an
octave, a twelfth or two octaves over a true note (overtones written as notes), and notes where nothing is sung.

| Set | What | Licence | Status |
|---|---|---|---|
| [Vocadito](https://zenodo.org/records/5578807) | 40 solo singing clips, notes by 2 annotators | CC BY 4.0 | Zenodo refused this network on 16 Dec ("unusual traffic"): to download in a browser into `cache/vocadito/` |
| M4Singer | studio Chinese singing, the ROSVOT table's set | to read | not fetched |
| [GuitarSet](https://guitarset.weebly.com/) | solo guitar, notes | CC BY 4.0 | not fetched |
| Slakh2100 | rendered multitrack, exact MIDI, bass stems | CC BY 4.0 | not fetched |
| [SPDMX](https://arxiv.org/abs/2611.09140) | rendered stems from PDMX scores, exact MIDI, any instrument | CC BY 4.0 | not fetched: a subset by instrument |
| MAESTRO v3 | piano, exact MIDI | CC BY-NC-SA 4.0: measurement only | not fetched: a few excerpts |

Without truth, drawn and listened to only: the user's recording (private), the site's `samples/`, MuScriptor's example.

## The engines

| Engine | Kind | Licence | Runs | In the tool |
|---|---|---|---|---|
| pYIN + Tony | one line | MIT (ours) | browser, 0.04 CPU s a second | Melody, since 16 Dec |
| pYIN + Tony on the neural stage 1 | one line, noise | MIT (ours) | browser, 8× pYIN | candidate: a "noisy recording" engine |
| Basic Pitch | polyphonic | Apache-2.0 | browser (TF.js; ONNX in ours) | Polyphonic |
| Basic Pitch, decoded one note at a time | one line | Apache-2.0 | browser | to build: a Viterbi over its note posterior (the user's suggestion) |
| mir-transcribe | polyphonic, classical | MIT (ours) | browser | retired from the tool 16 Dec |
| ROSVOT, SOME, GAME | singing | MIT (code) | Python; GAME to ONNX | candidates once measured |
| Transkun | piano | MIT | Python | candidate if it goes to ONNX at a size a page can load |
| YourMT3+, MT3, MuScriptor | multi-instrument | see above | Python, GPU | rows of the article, not the tool (size; MuScriptor's licence) |
| Mirelo 2, Songscription, Klangio, LumaKeys, Melodyne, NeuralNote v2 | commercial or desktop | closed, except NeuralNote | by hand | rows only if the owner runs them; only CC-licensed corpus audio may be uploaded to them |

## Questions for the algorithm

1. Singing: is Tony behind on fast, ornamented lines (M4Singer) and ahead on plain ones (Vocadito)? Measure both on one
   protocol before choosing.
2. A note between two semitones: round by the key the tool detects, or by a tuning offset estimated over the take?
3. Blips in noise (the A♭1 at 1.09 s): a floor on a note's voiced probability, or the neural stage 1, or both.
4. Basic Pitch decoded one note at a time against pYIN, on singing and on bass.
5. Polyphonic: is there an open model a page can load that beats Basic Pitch (Harmonica, if released)?

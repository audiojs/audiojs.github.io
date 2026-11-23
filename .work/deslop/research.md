# Deslop: what a generated track carries, and what can be done to it

The owner, 22 Nov 2026: "deslop should remaster the fake-AI generated things. We may even write a research article
about that, but one tool for example is otomastering.pages.dev - to find an approach. We would need to have a few
AI-generated samples of different kinds, say, 5-7 styles of music, and try it over in different desloppers, and then
implement the best one."

This is the record of that: what was read, what was measured, what was built. Its page for readers is the lab's,
`lab/deslop/` ("by deslop research I meant create a page"): the article draws its figures from `lab/deslop/readings.json`,
which `lab/deslop/readings.mjs` makes from this bench. Measured 22 Nov 2026 on an M4 Max,
audio 2.19.1 from its checkout. Nobody listened: every statement here is a figure or a quotation, and the choice
between the remasters is the owner's, on the listening page (`listen/`, at `/.work/deslop/listen/` on the dev server).

## What is in this folder

- `sources.json`: 16 generated tracks, each with its page, its licence as the page states it, and its address.
  14 are on the listening page, in 13 styles (pop, electronic pop, a poem set to music, art song, city pop, ballad,
  Hindi pop, techno, synth pop, bluegrass, Québécois traditional, hip hop, country); two more are measured only.
- `reference.json`: 23 finished productions by people, under CC BY (Josh Woodward 10, Chris Zabriskie 8, Scott
  Holmes 4, Tours 1), the Internet Archive's copies.
- `fetch.mjs` downloads both sets into `cache/` (not in git). `features.mjs` measures a set; `figures/` holds what it
  measured; `compare.mjs` sets the two side by side.
- `bench.mjs` cuts each generated track's loudest 20 s and renders it through each remaster into `listen/audio/`
  (not in git), with `listen/data.json`. `brizm.mjs` runs each through Brizm's own page.
- `fp.mjs`, `grid.mjs`: the decoder's lines and how loud they are. `pair.mjs`: what a processor did, from a before
  and an after.
- The op itself is audio's: `fn/deslop.js`, `a.deslop()` and `a.stat('slop')`, with `deconstruct()`'s new `band`.

## The tools that exist

| Tool | What it is | How it works, by its own page or by measurement | Run here |
|---|---|---|---|
| [OtoMastering](https://otomastering.pages.dev/en/manual.html) | Windows desktop app, ¥2,000, offline | Ten mastering presets (tone, stereo width, drive, "analog warmth"), three loudness modes, an A/B at matched loudness. No claim to remove artefacts | No: Windows only |
| [Sunofix](https://sunofix-3uc.pages.dev/) | Server, $1 a track | Not published. Measured on its two demos (`pair.mjs`): a broad dip, 5 dB at 5 to 6.3 kHz against the lows; above 6 kHz the output is no longer a filtered copy of the input (coherence 0.87 at 6.3 kHz, 0.59 at 12.6 kHz, 0.45 at 15.8 kHz), so the top is made again; nothing moves in time (each band's gain within 1 dB over the track). Its "cleaned" demos are 5.4 and 4.5 LU louder than its "originals" | Its two demos only: an account is needed |
| [Tembrica AI Music Cleaner](https://tembrica.com/en/ai-music-cleaner) | In the browser, free tier | "Brightness", a cut or lift round 10 kHz (default +7.5 dB, its advice for generated tracks −4 to −6), and "Reduce harshness", a dynamic EQ over 2 to 12 kHz. Apollo (Li & Luo, ICASSP 2025, a restorer of MP3 damage) only where the top is cut under about 16 kHz | Not run |
| [Brizm Fix AI Audio](https://bpmscan.pages.dev/fix-ai-audio/) | In the browser, on the device | Read from its script: a spectral gate (frames of 2048, the floor the mean of the quietest tenth of 500 frames, a bin under floor × (1 + 4t) scaled down), a declip (cubic across runs of 5 samples or fewer), a transient shaper (1 ms and 50 ms followers), an exciter | Yes: all 14, at the settings its page opens with |
| [Undetectr](https://undetectr.com/blog/remove-metallic-sound-from-ai-music) | Server | Sold to pass platforms' detection: "removes the detection fingerprints", "All generator-identifying tags ... are stripped". Not a remaster | No, and not a model for this |
| [ComfyUI_MusicTools](https://github.com/jeankassio/ComfyUI_MusicTools) | Python nodes, MIT | Genre profiles of EQ, linked compression, stereo, loudness; a repair node; hiss reduction | Not run |
| audio's `auto('music')` | This library | Repairs by evidence, loudness to −14 LUFS | Yes |

What their pages say is wrong with generated music, in their words: "metallic shimmer", "harsh highs", "robotic
vocals", "fine digital haze" (Sunofix); "the 'sand'" (Tembrica); "muffled or metallic", "narrow stereo", "flat
drums" (Brizm); "muddy low end", "harshness in the 3-6kHz range" (RoEx).

Two of them say plainly what cannot be done. Brizm: "Metallic warble and spectral holes come from the generator's
decoder; Brizm does not remove them", and "no tool can strip the warble out of a finished mix". Tembrica: "The network
generates the 'sand' together with the music, in the same frequencies as cymbals, consonants and 'air', so no method
removes it separately", and of what it tried (neural restoration, splitting into stems, denoising the vocal alone):
"the sand only went away together with the top end."

## What was measured

Each track's middle 120 s (`features.mjs`). Generated n = 16, real n = 23. U is the share of pairs where the generated
track reads higher: 0.5 means no difference.

| Figure | Generated, median (10th to 90th pct) | Real, median (10th to 90th pct) | U |
|---|---|---|---|
| Loudness, LUFS | −15.1 (−18.0 to −12.2) | −12.7 (−17.0 to −10.5) | 0.32 |
| Loudness range, LU | 4.8 (1.3 to 12.3) | 4.5 (2.7 to 10.6) | 0.45 |
| True peak over loudness, dB | 11.8 (10.1 to 18.1) | 12.2 (9.8 to 14.1) | 0.52 |
| 250 to 500 Hz over 0.5 to 2 kHz, dB | −3.0 (−7.0 to 2.8) | −0.3 (−3.7 to 4.7) | 0.27 |
| 2 to 6 kHz over 0.5 to 2 kHz, dB | −7.2 (−12.5 to −3.0) | −8.4 (−19.9 to −1.5) | 0.58 |
| 6 to 12 kHz over 0.5 to 2 kHz, dB | −13.5 (−21.8 to −9.2) | −13.5 (−49.2 to −10.2) | 0.55 |
| 12 to 16 kHz over 0.5 to 2 kHz, dB | −23.2 (−37.0 to −18.0) | −23.3 (−62.8 to −17.0) | 0.53 |
| Flatness of 5 to 10 kHz, 10th percentile | 0.23 (0.04 to 0.42) | 0.14 (0.02 to 0.22) | 0.65 |
| Flatness of 5 to 10 kHz, median | 0.38 (0.16 to 0.50) | 0.31 (0.09 to 0.38) | 0.67 |
| Side over mid, dB | −10.4 (−16.4 to −3.0) | −7.1 (−19.1 to −3.4) | 0.43 |
| Side over mid under 150 Hz, dB | −15.9 (−32.3 to −4.4) | −9.3 (−22.0 to −2.0) | 0.38 |

What these say.

1. **The two sets overlap on nearly everything a mastering preset moves.** Band levels, width, crest and loudness
   range of the generated tracks lie inside the real tracks' spread. Tembrica's page says the 8 to 16 kHz band of
   generated tracks is 5 to 6 dB louder than real mixes (on 42 and 48 tracks it does not name). On these sets it is
   not: the medians are equal within 0.1 dB. Both directions occur: Suno of 2025 and 2026 runs bright (one demo 2.3 dB
   over the real set's 90th percentile at 6 to 12 kHz), Udio's beta and Suno of 2024 run dull.
2. **What parts them is what the top is made of.** In 7 of the 16 generated tracks, and 2 of the 23 real ones, 5 to
   10 kHz reads as noise in nearly every frame: spectral flatness over 0.25 at its 10th percentile (white noise reads
   0.56; 8 of the 16 stand over 0.22, the real set's 90th percentile). Split by `deconstruct()`, the noise part holds
   75 % of the power over 4.5 kHz in the middle of the generated set, 45 % in the real one (`lab/deslop/readings.mjs`). Music with notes and silences in its top falls low there in some of its frames; these do not. This is the
   haze. It is not proof of a generator: one real track, a dense rock mix (Scott Holmes, Ascension: 0.40), reads as
   the haziest generated ones do.
3. **That noise is most of the top.** Split by `deconstruct()` into tones, noise and attacks, the noise part holds 70
   to 73 % of the power over 3 kHz in Sunofix's two demos. Lowering it 6 dB lowers 6 to 12 kHz by 3.5 dB and moves
   the flatness from 0.44 to 0.41. So classical DSP confirms Tembrica's finding: the haze goes with the top. What
   `deconstruct()` adds over a shelf is that the notes and the attacks in that band stay where they were.
4. **The decoder's lines are there, and nobody hears them.** Afchar, Meseguer-Brocal, Akesbi & Hennequin, "A Fourier
   Explanation of AI-music Artifacts" (ISMIR 2025, [arXiv 2506.19108](https://arxiv.org/abs/2506.19108)), show that a
   decoder's transposed convolutions leave small peaks at multiples of its frame rates. By their own method
   (`fp.mjs`: the averaged dB spectrum less its lower hull, 5 to 16 kHz) Suno's files here carry them every 200 Hz, 3
   to 10 dB tall, and finer ones every 25 Hz; Udio's two carry none (residue 2.2 dB at most). But in power
   (`grid.mjs`) the tallest stands at −56 dBFS in a critical band that holds −36 dBFS of music, and the others
   lower: 20 dB or more under their own masker. Taking them out changes nothing heard. It would only take off the
   mark Deezer's tagging reads (the same authors: their detector is in production). **deslop() leaves them.**
5. **The "19.5 kHz Suno carrier" is an MP3 artefact.** Lines near 18 and 19.5 kHz, 17 to 28 dB over their
   surroundings, are in the site's own real recordings too (the Egmont Overture, Local Forecast): stray bins a
   low-bitrate MP3 encoder leaves above its lowpass. A tool that notches them (NaSuno) removes nothing of Suno's.
6. **Sunofix's own demo is louder after than before**, by 4.5 and 5.4 LU. Its page asks the listener to judge
   "whether the vocal sounds cleaner, not simply louder". The listening page here matches levels.
7. `auto('music')` plans a hum stage on both of those tracks ("mains hum: −31.0 dB of the take") and its render moves
   45 to 130 Hz by under 0.1 dB: the plan's line says more than the stage did. Told to the library's session.

## What the others did to the fourteen

- **Brizm**, at the settings its page opens with (Brighten 50, Clean 50, Punch off): 6 to 12 kHz up 2.3 dB in the
  middle of the set (0.9 to 3.3), the top's flatness down 0.05, the file peak-normalized (true peak −0.1 dBTP in the
  middle of the set) and 2.1 LU quieter than it came (0.6 to 5.3). It brightens: the opposite of what Sunofix does and
  Tembrica advises for these tracks.
- **Sunofix**, on its own two: as measured above.
- **audio's `auto('music')`**: a 20 Hz highpass and the level on all fourteen, a limiter on 3, `declip` on 1, the hum
  stage on 2. It shapes nothing of the sound: by design it has no tone stage for music.

## The first hand

`a.deslop()`: each stage one of the library's own edits, planned from a measurement of the sound reaching it, none
without its evidence; `a.stat('slop')` is the plan, with each stage's reason and the chain as calls.

1. `declip()` where samples pile at full scale in runs (one of 14: the hip hop track, 914 runs).
2. `deconstruct(0, n, 0, { band: [4000, Nyquist] })`: the noise part of the top down, from flatness 0.25, 6 dB at 0.40
   and over (5 of 14; 3 more carry under 2 dB of it and are left).
3. `eq()` cuts of a band standing over the real set's 90th percentile, 4 dB at most (1 of 14: 1.3 dB at 8.5 kHz).
4. `normalize('spotify')`: −14 LUFS under −1 dBTP.

For 7 of the 14 that leaves the level alone: by these measurements they carry nothing this chain can treat. That is
the finding, not a gap to fill with a preset.

Also on the listening page, to be heard and not because evidence asks for them: the noise part 6 dB down on every
track, and the same with the attacks over 4 kHz 3 dB up (the generated set's top has less contrast: the 95th
percentile of 6 to 12 kHz stands 12.3 dB over its median, against 16.1 in the real set).

## What is not known

- Whether any of it sounds better. The depths (6 dB, 4 dB), the thresholds (0.25, 0.40) and the 4 kHz edge are a
  first hand's.
- The reference set is 23 tracks by four makers, mostly acoustic and electronic: no chart pop, no hip hop. Its 90th
  percentiles are where the tone stage starts.
- 16 generated tracks: 6 Suno's by their pages, 3 more carrying Suno's lines (a cleaner's two demos, one from
  aimusic.so), 3 whose pages name no generator. Udio is two tracks of its 2024 beta.
- What a restorer that makes the top again (Sunofix's way; Apollo, AudioSR, A2SB in the open) does on these tracks:
  none was run. It needs a Python environment with PyTorch and each model's weights.
- A paired test: real music through an open neural codec (DAC, EnCodec) and back gives a damaged copy with its
  truth known, the way a restorer is scored. Not built.

## Sources

- Afchar et al., ISMIR 2025: [arXiv 2506.19108](https://arxiv.org/abs/2506.19108); code
  [deezer/ismir25-ai-music-detector](https://github.com/deezer/ismir25-ai-music-detector) (CC BY-NC 4.0, two patents
  applied for: its method is used here to read a file, not copied).
- Fitzgerald, "Harmonic/percussive separation using median filtering", DAFx 2010; Driedger, Müller & Disch,
  "Extending harmonic-percussive separation of audio signals", ISMIR 2014: `deconstruct()`.
- Johnston, "Transform coding of audio signals using perceptual noise criteria", IEEE JSAC 1988: spectral flatness.
- Glasberg & Moore, "Derivation of auditory filter shapes from notched-noise data", Hearing Research 1990: the
  critical band's width (`grid.mjs`).
- Li & Luo, "Apollo: Band-sequence Modeling for High-Quality Audio Restoration", ICASSP 2025
  ([JusperLee/Apollo](https://github.com/JusperLee/Apollo), CC BY-SA 4.0).
- The tools' pages, read 22 Nov 2026, as linked above; a list of ten services in
  [vc.ru](https://vc.ru/ai/2981771-kak-uluchshit-pesnyu-posle-suno).
- The generated tracks: Wikimedia Commons, [Category:AI-generated audio files of
  music](https://commons.wikimedia.org/wiki/Category:AI-generated_audio_files_of_music), each file's page in
  `sources.json`. The real ones: the Internet Archive, each item in `reference.json`.

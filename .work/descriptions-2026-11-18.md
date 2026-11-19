# Descriptions shortened, 18 Nov 2026

The owner asked for one-line descriptions, under five words where the thing allows, in each package's own
`package.json` and on its GitHub repository ("Yes the renames are good for both package.jsons and the github
descriptions"). Each package.json's old line is in its repository's git history (the change is one line, uncommitted
as written here). The GitHub descriptions have no history, so what each said before is kept here, to put back with
`gh repo edit <repo> --description "<text>"`.

| Repository | GitHub description before | Set to |
|---|---|---|
| audiojs/midi | MIDI — umbrella for @audio/midi-* atoms (parse, write, soundfont rendering) | MIDI, notation, subtitles |
| audiojs/filter | Canonical audio filters implementations | Biquad, comb, ladder filters |
| audiojs/eq | Equalization & tone shaping — umbrella for @audio/eq-* atoms (shelves, parametric, graphic, baxandall, tilt, crossover) | Shelf, parametric, graphic EQ |
| audiojs/dynamics | Compress, limit, expand algorithms | Compressor, limiter, gate |
| audiojs/effect | Canonical audio effects collection | Modulation, delay, distortion |
| audiojs/saturate | Saturation — umbrella for @audio/saturate-* atoms (tape, tube, transistor, waveshaper, multiband) | Tape, tube, transistor saturation |
| audiojs/spatial | Spatial & channel tools — umbrella for @audio/spatial-* atoms (panner, widener, haas, auto-panner, crossfeed) | Panner, widener, crossfeed |
| audiojs/vocals | Center-channel vocal isolation & removal | Center vocal isolation & removal |
| audiojs/speaker | Output audio to speaker, browser/node | Output audio to speaker |
| audiojs/assert | Runner-agnostic audio assertions for CI: peak, RMS, silence, clipping, DC, pitch, golden regression | Audio assertions for CI |
| audiojs/window | Audio-facing window kit — typed periodic/symmetric fills, apply, COLA check over window-function | STFT windows and COLA check |
| audiojs/note | Music-theory primitives — Hz ↔ MIDI ↔ name, cents, scales, pitch snapping | Hz, MIDI, note names |
| audiojs/stft | (none) | Batch and streaming STFT |
| scijs/fourier-transform | Minimalistic and efficient FFT implementation | Real and complex FFT |
| audiojs/audio-type | Detect the audio type of a Buffer/Uint8Array | Detect a buffer's audio type |
| audiojs/pcm-convert | Convert pcm data from any to any format | Convert PCM between formats |
| dy/gl-waveform | Performant waveform renderer. | WebGL2 renderer for time series |
| dy/wavefont | Typeface for rendering waveform/data | Typeface for visualizing waveform |
| dy/linefont | Font for rendering line chart data | Typeface for visualizing line chart |
| audiojs/web-audio-api | Headless Web Audio API | Web Audio API outside browsers |
| audiojs/audio-buffer | AudioBuffer container, ponyfill and utils | AudioBuffer ponyfill and utils |
| scijs/digital-filter | Digital filter design and processing | IIR and FIR filter design |
| audiojs/window-function | Collection of window functions | Windows for spectral analysis |
| audiojs/a-weighting | :ear: A-weighting and other noise weighting | A/B/C/D/Z/M weighting curves |

`@audio/scrub` has no remote: its package.json alone was changed.

Not done yet, waiting on the other session's releases or the owner: amp, shift, chain, reverb, test (package.json and
GitHub); compile (its line and its name are in question).

## Keywords and topics, the same day

The owner: "Whatever we missed out from the old labels we should add as keywords and as github descriptions keywords as
well please." What each old description named that neither its new line nor its keywords held was appended to the
package's `keywords` (uncommitted as written) and added to the repository's topics:

| Package | Added |
|---|---|
| midi | musicxml, abc, notation, subtitles, srt, vtt, lrc, ttml |
| filter | biquad, comb, resonator, dc-blocker, pre-emphasis, spectral-tilt, ladder-filter |
| eq | shelf, baxandall, tilt, crossover, tone |
| dynamics | transient-shaper |
| effect | modulation, delay |
| saturate | transistor, waveshaper, multiband |
| spatial | widener, auto-panner |
| scrub (no remote: keywords only) | tape, loop, random-phase, multichannel, real-time |
| speaker | browser, node |
| assert | peak, rms, silence, clipping, dc-offset, pitch, regression |
| window | periodic, symmetric, window-function |
| note | music-theory, cents, frequency, pitch |
| stft | hann, streaming |
| audio-type | buffer, uint8array |
| gl-waveform | time-series, signal |
| linefont | line-chart |
| web-audio-api | node, headless, ci, server |
| a-weighting | m-weighting, frequency-weighting |

Nothing was lost, so nothing added, for: vocals, fourier-transform, pcm-convert, wavefont, audio-buffer, digital-filter,
window-function.

Most of these repositories had no topics at all, and a repository whose only topics were the few words above read
lopsided, so each touched repository's topics were then filled from its package's keywords, in their order, up to
GitHub's limit of twenty. To take a topic off: `gh repo edit <repo> --remove-topic <topic>`.

Seen and left: @audio/filter's keywords hold words of packages that are no longer its own (a-weighting, c-weighting,
k-weighting, itu-468, riaa, equalizer, parametric-eq, graphic-eq, crossover, crossfeed, vocoder, formant, gammatone,
bark, erb, octave-band), and the first thirteen of its keywords are now also topics of audiojs/filter.

`@audio/test`, later the same day: its line set (GitHub before: "Audio processing comparisons: correctness, quality, and measured performance across libraries and tools"); keywords and topics added: parity, quality, tool-neutral, comparison, performance.

`@audio/amp`, once its release was out: its line set (package.json and GitHub, which both said "Guitar/bass amplification — umbrella for @audio/amp-* atoms (tube stage, cabinet IR)"); keywords and topics added: bass, amplifier, tube, impulse-response.

`@audio/chain`, once 0.7.0 was out: its line set, "Analysis-driven audio chain" (package.json before: "Auto-Chain — analysis-driven processing chain: measure, build an adaptive stage list, apply it, show the recipe (Dolby.io Media Enhance class, classical DSP, no ML)"; GitHub before: "Auto-chain scheduler: measure → pick → configure → run a processing chain, with the chain shown — analyze/plan/apply + visible recipe"); keywords and topics added: adaptive, processing-chain, scheduler, analysis, classical-dsp. Left out on purpose: Dolby's name (a rival's trademark as a search word) and "no ML" (no longer true: an optional neural denoiser).

`@audio/reverb`, its tree free the same hour: its line set, "Plate, spring, convolution reverb" (package.json and GitHub, which both said "Reverberation — umbrella for @audio/reverb-* atoms (Schroeder, Freeverb, Dattorro plate, FDN, convolution, spring, shimmer)"); keywords and topics added: spring, shimmer, reverberation.

Still to do: shift (a round writing in its checkout), compile (its line and name).

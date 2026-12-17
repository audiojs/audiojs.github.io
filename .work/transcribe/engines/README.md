# Engines in Python, one contract

Each open engine the bench measures, run from its own checkout and weights in its own virtual environment:

```sh
.work/transcribe/cache/engines/<engine>/venv/bin/python -I .work/transcribe/engines/<engine>.py in.wav out.json [in2 out2 ...]
.work/transcribe/cache/engines/<engine>/venv/bin/python -I .work/transcribe/engines/<engine>.py @list   # in<TAB>out a line
```

The model loads once for all the files given (`node run.mjs <set> <engine>` does that for a set of the corpus).

`out.json` is `{"engine", "version", "seconds", "notes": [{"time", "duration", "midi", "velocity", "program"}]}`,
notes sorted by time. `in` is any file ffmpeg reads: `_bench.py` decodes it at the rate and channel count the engine
asks for (`ffmpeg -ac … -ar … -f f32le`), except basic-pitch-py, whose `predict()` takes the path and reads it itself.
`midi` is as the engine gives it: whole numbers, or fractional where the engine gives fractions (SOME, GAME).
`velocity` is 0 to 1 where the engine predicts one, else `null`. `program` is `null` but for YourMT3+.

`seconds` is the wall time of transcription alone: weights loaded, file decoded and one untimed call on a second of
noise or silence made first (a device's kernels, a session's first run), then the file. Measured on an M4 Max,
macOS, 16 Dec 2026, nothing else running.

Third-party code and weights live under `.work/transcribe/cache/engines/<engine>/` (not in git), each in its own folder;
`<E>` below is that folder. Every checkpoint is read by `torch.load` with `weights_only=True` (torch 2.15's default):
no code from a pickle runs. A wrapper puts the engine's checkout first on `sys.path` and its own folder last
(`transkun.py` would otherwise import itself as the package).

Why MPS where it says so: on this machine torch's CPU build has no oneDNN, and a depthwise `Conv1d` (512 channels,
kernel 31, 200 frames) takes 60 to 75 ms in torch 2.15 (117 in 2.8, 870 in 2.5.1), so the conformer models crawl on
the CPU (GAME large: 153 s for the 20.85 s file). SOME and Transkun gave the CPU's notes exactly on MPS; GAME samples
noise (D3PM), so its notes differ run to run on either device by a note or two.

## 1. ROSVOT: works

- Code: [RickyL-2000/ROSVOT](https://github.com/RickyL-2000/ROSVOT) at `3c8332bf43adae35f6e4d64971862f2f6139b310`
  (20 Nov 2024). Licence: MIT, [LICENSE](https://github.com/RickyL-2000/ROSVOT/blob/main/LICENSE): "MIT License /
  Copyright (c) 2024 Ruiqi Li".
- Weights: `checkpoints.zip` from the README's Google Drive link (file id `1JNtNT37KiLq9uFQqHk7JFs-3trxd3bRh`,
  584,407,709 bytes, sha256 `b6055e81315b93415c9bd7fc48e10a28a3da1bea960cab7385483bd7443ba852`): `rosvot` (the note
  model), `rwbd` (word boundaries), `rmvpe` (pitch). Licence: not stated. The README says only "We provide a checkpoint
  of necessary model weights in here" and "the provided checkpoints are trained with M4Singer only"; M4Singer's own
  terms and RMVPE's are not read here.
- Paper: Li et al., "Robust Singing Voice Transcription Serves Synthesis", ACL 2024,
  [arXiv 2405.09940](https://arxiv.org/abs/2405.09940).
- Input: mono 24 kHz (hop 128, 5.33 ms); RMVPE resamples to 16 kHz inside.
- Needs: its script asks for CUDA (`torch.device("cuda:0")`, `move_to_cuda`); the wrapper runs its `run_worker` for one
  file on the CPU. 2.0 to 2.6 s for 13 to 21 s of audio, 2.1 GB peak.
- What the wrapper does: no word boundaries given, so the word predictor runs (the README's raw-singing case), and the
  script then leaves note intervals unregulated (`apply_rwbd` branch of `save_result`). Thresholds its defaults
  (note 0.85, word 0.5). Notes of pitch 0 are rests and dropped, as its `save_midi` drops them.

```sh
E=.work/transcribe/cache/engines/rosvot
git clone --depth 1 https://github.com/RickyL-2000/ROSVOT $E/src
mkdir -p $E/dl && curl -L -o $E/dl/checkpoints.zip \
  "https://drive.usercontent.google.com/download?id=1JNtNT37KiLq9uFQqHk7JFs-3trxd3bRh&export=download&confirm=t"
unzip $E/dl/checkpoints.zip -d $E/src
uv venv --python 3.11 $E/venv
uv pip install --python $E/venv/bin/python torch torchaudio librosa tqdm matplotlib pyyaml pretty_midi pyworld scipy "setuptools<81"
```

(`setuptools<81`: pyworld imports `pkg_resources`.) Resolved: torch 2.15.0, torchaudio 2.11.1, librosa 0.11.0,
numpy 2.4.6, pyworld 0.3.5.

## 2. SOME: works

- Code: [openvpi/SOME](https://github.com/openvpi/SOME) at `e523eef70777c1370199363de03eb37d66dce76e` (7 Mar 2026).
  Licence: MIT, README: "SOME is licensed under the MIT License."
- Weights: release [v1.0.0-baseline](https://github.com/openvpi/SOME/releases/tag/v1.0.0-baseline),
  `0119_continuous128_5spk.zip` (435,401,333 bytes, sha256 `bc91b1afc3ae350bd70d36ec418c471baa65c94fbeeaa09d6e178cbcfca886ec`;
  it unpacks to `0119_continuous256_5spk/model_ckpt_steps_100000_simplified.ckpt`). Licence: CC BY-NC-SA 4.0, the
  release's own words: "The model files apply CC BY-NC-SA 4.0 license." Non-commercial: not for the tool.
- Paper: none; the README points to [GAME](https://github.com/openvpi/GAME) as its successor.
- Input: mono 44.1 kHz (hop 512, 11.6 ms); a mel spectrogram alone (its pitch input is zeros at inference).
- Needs: CPU or MPS. On MPS 0.15 s for 20 s, 1.1 GB peak (8 s on the CPU, same notes).
- What the wrapper does: its `infer.py` for one file (slicer `max_sil_kept=1000`, a slice's notes placed by its
  offset and cut at the next slice's start). Pitch is the model's fractional value, which `infer.py` rounds only when
  it writes MIDI.

```sh
E=.work/transcribe/cache/engines/some
git clone --depth 1 https://github.com/openvpi/SOME $E/src
mkdir -p $E/dl && curl -L -o $E/dl/0119_continuous128_5spk.zip \
  https://github.com/openvpi/SOME/releases/download/v1.0.0-baseline/0119_continuous128_5spk.zip
unzip $E/dl/0119_continuous128_5spk.zip -d $E/weights
uv venv --python 3.11 $E/venv
uv pip install --python $E/venv/bin/python torch torchaudio librosa lightning einops mido click pyyaml praat-parselmouth scipy tqdm
```

Its `requirements.txt` pins training's stack (fairseq, gradio 3, `librosa<0.10`, onnx 1.14); inference needs none of
those pins: its mel call passes keywords, which librosa 0.11 takes. Lightning is imported by `utils/__init__.py`.

## 3. GAME: works

- Code: [openvpi/GAME](https://github.com/openvpi/GAME) at `69ba01ded0ddda5495e51ba373685f1be1a67ea2` (25 Oct 2026).
  Licence: MIT, README: "GAME is licensed under the MIT License."
- Weights: release [v1.0.0](https://github.com/openvpi/GAME/releases/tag/v1.0.0), `GAME-1.0-large.zip` (~100M
  parameters; 366,297,733 bytes, sha256 `f45eac9fbb92b82fe67c00f29efad52954469897eb64e5bd5924a43dc5deb9b6`); `small`
  and `medium` there too (`GAME_MODEL=GAME-1.0-medium` picks another, once unpacked). Licence: CC BY-NC-SA 4.0, the
  release's words: "The model files apply CC BY-NC-SA 4.0 license." ONNX exports of the same models are in release
  [v1.0.3](https://github.com/openvpi/GAME/releases/tag/v1.0.3), the inference loop to write oneself
  ([ONNX.md](https://github.com/openvpi/GAME/blob/main/ONNX.md)).
- Paper: none; a technical report in the repo, [ALGORITHMS.md](https://github.com/openvpi/GAME/blob/main/ALGORITHMS.md).
- Input: mono 44.1 kHz (hop 441, 10 ms).
- Needs: MPS (see above); 0.75 to 1.7 s for 13 to 21 s, 1.5 GB peak.
- What the wrapper does: `infer.py extract` without Lightning's trainer: its slicer (threshold -40 dB, min length 1000,
  min interval 200, kept silence 100 ms), the CLI's defaults (D3PM from t0 0 in 8 steps, boundary threshold 0.2 and
  radius 0.02 s, presence threshold 0.2), language unset (0: the 1860 recording is French, not one of its four),
  `torch.manual_seed(0)`, notes combined and de-overlapped as its `SaveCombinedFileCallback` does. Pitch fractional.

```sh
E=.work/transcribe/cache/engines/game
git clone --depth 1 https://github.com/openvpi/GAME $E/src
mkdir -p $E/dl && curl -L -o $E/dl/GAME-1.0-large.zip https://github.com/openvpi/GAME/releases/download/v1.0.0/GAME-1.0-large.zip
unzip $E/dl/GAME-1.0-large.zip -d $E/weights
uv venv --python 3.12 $E/venv
uv pip install --python $E/venv/bin/python torch torchaudio click colorednoise "einops>=0.7.0" h5py librosa lightning \
  loguru matplotlib mido "numpy<2.0.0" omegaconf "pydantic>=2.11,<3.0" resampy "scipy>=1.10.0" sympy torchmetrics tqdm tensorboardX
```

(Its requirements less onnx, onnxscript, onnxslim and tensorboard, which only export and training use.)

## 4. Transkun V2: works

- Code and weights: pip `transkun` 2.0.1 ([Yujia-Yan/Transkun](https://github.com/Yujia-Yan/Transkun), checkout at
  `c5cb8370e17b4a1650b5971ba87ee4b0d208e5b6` read, not run); the checkpoint ships in the package,
  `transkun/pretrained/2.0.pt` (sha256 `50a80010effc2a59ffcd068a95cd2b29bd7f23a27a3515bc3ccd209c89a3d44c`, the same
  file as in the repo). Licence: MIT, [LICENSE](https://github.com/Yujia-Yan/Transkun/blob/main/LICENSE): "MIT
  License / Copyright (c) 2021 Yujia Yan"; the package's classifier says MIT too. No separate statement for the
  weights: they ship inside the MIT package.
- Its README on that checkpoint: "trained without pedal extension of notes, and with data augmentation"; the
  checkpoints of the paper's table are in its Model Cards, not used here.
- Paper: Yan and Duan, "Scoring intervals using non-hierarchical transformer for automatic piano transcription",
  ISMIR 2024, [arXiv 2404.09466](https://arxiv.org/abs/2404.09466) (V1: Yan, Cwitkowitz and Duan, NeurIPS 2021).
- Input: the file's own channels at 44.1 kHz, as its CLI reads them (pydub, then soxr); segments of 16 s every 8 s.
- Needs: MPS here (the CLI's default is the CPU: 28 s for the nocturne there, the same 75 notes); 2.9 to 3.4 s for
  13 to 21 s, 0.7 GB peak.
- Output: velocity its MIDI velocity / 127; its pedal events (negative pitches) left out.

```sh
E=.work/transcribe/cache/engines/transkun
git clone --depth 1 https://github.com/Yujia-Yan/Transkun $E/src   # to read; the wrapper runs the package
uv venv --python 3.11 $E/venv
uv pip install --python $E/venv/bin/python transkun==2.0.1
```

## 5. basic-pitch-py: works

Spotify's own package, the reference for our port (`basic-pitch` in `engines.mjs`, `@audio/neural-transcribe`), named
apart so the two never write to one folder.

- Code and weights: pip `basic-pitch` 0.4.0, Spotify's own ([spotify/basic-pitch](https://github.com/spotify/basic-pitch)),
  the model `saved_models/icassp_2022/nmp.onnx` in the package. Licence: Apache-2.0 (the repository's LICENSE; the
  PyPI record states none). The weights ship inside the package.
- Paper: Bittner et al., "A Lightweight Instrument-Agnostic Model for Polyphonic Note Transcription and Multipitch
  Estimation", ICASSP 2022, [arXiv 2203.09893](https://arxiv.org/abs/2203.09893).
- Input: mono 22,050 Hz, read by the package itself (`librosa.load(path, sr=22050, mono=True)`).
- Its defaults, read in `basic_pitch/inference.py` `predict()` of 0.4.0: onset threshold 0.5, frame threshold 0.3,
  minimum note 127.70 ms (11 frames), no minimum or maximum frequency, `melodia_trick=True`,
  `multiple_pitch_bends=False`, `midi_tempo=120`; `model_output_to_notes` adds `infer_onsets=True` and
  `include_pitch_bends=True` (bends left out of the JSON). The brief's three numbers are its defaults still.
- Backend: on macOS without TensorFlow the package picks CoreML; the wrapper asks for ONNX (onnxruntime 1.32.0, CPU),
  the graph our port starts from. CoreML (`BASIC_PITCH_MODEL=coreml`) gave the same notes on the nocturne (100) and
  the 8-bit loop (138). 1.9 to 2.2 s for 13 to 21 s including the package's own decode, 0.3 GB peak.
- Output: velocity its note amplitude (0 to 1).

```sh
E=.work/transcribe/cache/engines/basic-pitch-py
uv venv --python 3.11 $E/venv
uv pip install --python $E/venv/bin/python "basic-pitch[onnx]==0.4.0" "setuptools<81"
```

## 6. YourMT3+: works (CPU)

- Code: the Hugging Face Space [mimbres/YourMT3](https://huggingface.co/spaces/mimbres/YourMT3) at
  `5e66c1ea173a8186e0d20432b841d3180cc015b5` (31 Jan 2025): `app.py`, `model_helper.py`, `amt/src/`. The GitHub repo
  [mimbres/YourMT3](https://github.com/mimbres/YourMT3) holds only a README and its LICENSE, GPL-3.0 ("GNU GENERAL PUBLIC
  LICENSE Version 3, 29 June 2007"); the Space's card says `license: apache-2.0`. Which applies to the code you run is
  the author's to say: the two disagree.
- Weights: the Space's default model, "YPTF.MoE+Multi (noPS)",
  `amt/logs/2024/mc13_256_g4_all_v7_mt3f_sqr_rms_moe_wf4_n8k2_silu_rope_rp_b36_nops/checkpoints/last.ckpt`
  (561,544,628 bytes, sha256 `ae38e415c79efd5592dcb9b658cdb99ddb11d4c4e1eaa364cab04a052473fc25`, its LFS pointer's oid).
  Licence: only the Space card's `license: apache-2.0`.
- Paper: Chang et al., "YourMT3+: Multi-instrument Music Transcription with Enhanced Transformer Architectures and
  Cross-dataset Stem Augmentation", MLSP 2024, [arXiv 2407.04822](https://arxiv.org/abs/2407.04822).
- Input: mono 16 kHz, 2.048 s segments (the Space: mean of the channels, then `torchaudio.functional.resample`; here
  ffmpeg's downmix and resampler).
- Needs: CPU, fp32 (the Space runs fp16 on its GPU): 20 to 52 s for 13 to 21 s of audio, 7.0 to 7.6 GB peak. `DEVICE=mps`
  runs (10 s on the nocturne) but is not the CPU's result: 84 notes of its 85.
- What the wrapper does: the Space's arguments for that model with `-pr 32`, its `transcribe()` less the MIDI file;
  `program` the General MIDI program the Space writes (its inverse vocabulary), but 100 singing voice, 101 chorus and
  128 drums as the model numbers them (the Space's MIDI maps those to 65, 53 and channel 10). No velocity (the task's
  tokens carry none).
- Its checkpoint is a Lightning checkpoint the Space loads with `weights_only=False`. The wrapper forces `True` and
  allows exactly what `pickletools` shows the pickle builds: tensors, numpy arrays and dtypes, and five classes of the
  Space's own (`TaskManager`, `NoteEventTokenizer`, `FastCodec`, `Event`, `EventRange`). It also sets `HF_HOME` to
  `<E>/hf` and `HF_HUB_OFFLINE=1` (transformers 4.45 otherwise writes a migration marker into `~/.cache/huggingface`;
  one such marker written on 16 Dec was removed) and stubs `wandb`, imported for training's sample tables.

```sh
E=.work/transcribe/cache/engines/yourmt3
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://huggingface.co/spaces/mimbres/YourMT3 $E/space
D=amt/logs/2024/mc13_256_g4_all_v7_mt3f_sqr_rms_moe_wf4_n8k2_silu_rope_rp_b36_nops/checkpoints/last.ckpt
curl -L -o $E/space/$D "https://huggingface.co/spaces/mimbres/YourMT3/resolve/5e66c1ea173a8186e0d20432b841d3180cc015b5/$D"
uv venv --python 3.11 $E/venv
uv pip install --python $E/venv/bin/python torch torchaudio lightning pytorch-lightning "transformers==4.45.1" \
  "numpy==1.26.4" mido mir_eval librosa einops deprecated matplotlib requests
```

The Space also holds a file `amt/src/extras/auth2/token_data.json` (its YouTube download path); nothing here reads it.

## 7. MuScriptor: blocked, gated weights

- Code: [muscriptor/muscriptor](https://github.com/muscriptor/muscriptor) at `2d8f3289cd65b743fb2aee9ce78131214a744ca4`
  (29 Nov 2026), pip `muscriptor` 0.4.0. Licence: MIT, README: "The code in this repository is released under the MIT
  license."
- Weights: [MuScriptor/muscriptor-small](https://huggingface.co/MuScriptor/muscriptor-small) (103M),
  [-medium](https://huggingface.co/MuScriptor/muscriptor-medium) (307M, its default),
  [-large](https://huggingface.co/MuScriptor/muscriptor-large) (1.4B). Licence: CC BY-NC 4.0, README: "The model
  weights, published on HuggingFace, are released under the CC BY-NC 4.0 license (non-commercial use)." Gated
  (`gated: auto` on all three); a file asked for without a token answers 401.
- Paper: [arXiv 2607.08168](https://arxiv.org/abs/2607.08168) (ISMIR 2026).
- Not run, no wrapper written. What the owner does, if they accept those terms: sign in at huggingface.co; on the
  model page of the size wanted, accept the licence (granted at once); then `uvx muscriptor transcribe file.wav` (or
  `--model small|medium|large`). `uvx muscriptor` uses the Hugging Face login of the machine it runs on: the owner's
  own step to take.
  On Apple silicon it runs on Metal by itself. Its CLI writes MIDI; a wrapper would read that MIDI or call its Python
  API (`muscriptor.load_model()`), and is to be written once the weights can be fetched.

## 8. MT3: not attempted past install, not feasible as published

- Code: [magenta/mt3](https://github.com/magenta/mt3) at `7ecf19d75f5d5863ef46c5b47aceba0ab3bcbff9` (27 Oct 2026),
  Apache-2.0. Checkpoints in the public bucket `gs://mt3/checkpoints/` (its README and Colab).
- Blocker, from `uv pip install -e src` (its `setup.py` takes flax, seqio and t5x at git HEAD, unpinned): on Python
  3.11, "flax==0.12.12 depends on Python>=3.12"; on Python 3.12, t5x HEAD depends on `tensorflow-cpu`, and
  "tensorflow-cpu>=2.16.1 has no wheels with a matching platform tag (e.g., macosx_26_0_arm64)" while
  "tensorflow-cpu<=2.15.1 has no wheels with a matching Python ABI tag (cp312)". So the published dependency set has no
  solution on macOS arm64. A path that might work, not tried: pin flax, t5x, seqio and jax to commits of MT3's own era
  (2022 to 2023) and swap `tensorflow-cpu` for `tensorflow`; that is archaeology with no end in sight. The YourMT3+
  Space carries the MT3-architecture checkpoint its paper calls YMT3+ (`notask_all_cross_v6_xk2_amp0811_gm_ext_plus_nops_b72`),
  a PyTorch reproduction, not Google's MT3 weights.

# SOME (openvpi): singing MIDI extraction. Its infer.py for one file: sliced at silences (max_sil_kept=1000),
# each slice through the model, notes placed by the slice's offset; pitch kept fractional, as the model gives it.
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'cache', 'engines', 'some', 'src')
CKPT = os.path.join(HERE, '..', 'cache', 'engines', 'some', 'weights', '0119_continuous256_5spk',
                    'model_ckpt_steps_100000_simplified.ckpt')
sys.path.append(HERE); sys.dont_write_bytecode = True  # after the engine's modules; no __pycache__ here
from _bench import load, note, pairs, write
JOBS = pairs()
sys.path.insert(0, SRC); os.chdir(SRC)

import pathlib, yaml, numpy as np, torch
import inference
from utils.slicer2 import Slicer

with open(pathlib.Path(CKPT).with_name('config.yaml')) as f: config = yaml.safe_load(f)
dev = 'mps' if torch.backends.mps.is_available() else 'cpu'  # MPS: the CPU's notes on the smoke files, 0.2 s where the CPU took 8
infer = inference.MIDIExtractionInference(config=config, model_path=pathlib.Path(CKPT), device=dev)
sr = config['audio_sample_rate']
infer.infer([np.random.default_rng(0).standard_normal(sr).astype(np.float32) * .01])  # warm the device, not timed

for inp, out in JOBS:
  wav = load(inp, sr)
  t0 = time.perf_counter()
  chunks = Slicer(sr=sr, max_sil_kept=1000).slice(wav)
  segs = infer.infer([c['waveform'] for c in chunks])
  secs = time.perf_counter() - t0

  notes = []
  offsets = [c['offset'] for c in chunks]
  for i, (off, s) in enumerate(zip(offsets, segs)):
    ends = off + np.cumsum(s['note_dur'])
    starts = ends - s['note_dur']
    for a, b, m, rest in zip(starts, ends, s['note_midi'], s['note_rest']):
      if i + 1 < len(offsets): b = min(b, offsets[i + 1])  # as build_midi_file clips a slice at the next
      if a < b and not rest: notes.append(note(a, b - a, m))
  write(out, 'some', 'SOME e523eef, v1.0.0-baseline 0119_continuous256_5spk step 100000', secs, notes)

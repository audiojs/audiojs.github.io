# GAME (openvpi): singing MIDI extraction, SOME's successor. Its `infer.py extract` for one file without Lightning's
# trainer: the same slicer, the CLI's defaults (D3PM t0 0, 8 steps; boundary threshold 0.2, radius 0.02 s; presence
# threshold 0.2), language unset, one slice at a time, notes combined as its SaveCombinedFileCallback does.
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'cache', 'engines', 'game', 'src')
MODEL = os.path.join(HERE, '..', 'cache', 'engines', 'game', 'weights', os.environ.get('GAME_MODEL', 'GAME-1.0-large'), 'model.pt')
sys.path.append(HERE); sys.dont_write_bytecode = True  # after the engine's modules; no __pycache__ here
from _bench import load, note, pairs, write
JOBS = pairs()
sys.path.insert(0, SRC); os.chdir(SRC)

import pathlib, torch
from inference.api import load_inference_model
from inference.slicer2 import Slicer
from lib.config.schema import ValidationConfig

torch.manual_seed(0)  # D3PM sampling draws noise
# MPS: on this torch's CPU build a depthwise Conv1d (kernel 31) takes some 60 ms, a 20 s file 150 s
dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
model, _ = load_inference_model(pathlib.Path(MODEL))
model = model.to(dev)
sr = model.inference_config.features.audio_sample_rate
cfg = ValidationConfig(d3pm_sample_t0=0.0, d3pm_sample_steps=8)
t, thr, radius, pthr = (torch.tensor(cfg.d3pm_sample_ts_resolved, device=dev), torch.tensor(0.2, device=dev),
                        torch.tensor(round(0.02 / model.timestep), device=dev), torch.tensor(0.2, device=dev))
run = lambda w, length: [x.cpu() for x in model(
  waveform=w, known_durations=torch.tensor([[length]], device=dev), language=torch.tensor([0], device=dev),
  t=t, boundary_threshold=thr, boundary_radius=radius, score_threshold=pthr)]
with torch.no_grad(): run(torch.randn(1, sr, device=dev) * .01, 1.0)  # warm the device's kernels, not timed

for inp, out in JOBS:
  wav = load(inp, sr)
  t0 = time.perf_counter()
  notes = []
  with torch.no_grad():
    for c in Slicer(sr=sr, threshold=-40., min_length=1000, min_interval=200, max_sil_kept=100).slice(wav):
      w = torch.from_numpy(c['waveform']).float()[None].to(dev)
      length = w.shape[1] / sr
      durs, presence, scores = run(w, length)
      end = durs[0].cumsum(0).clamp(max=length) + c['offset']
      start = torch.cat([torch.tensor([c['offset']]), end[:-1]])
      notes += [(a, b, s) for a, b, s, v in zip(start.tolist(), end.tolist(), scores[0].tolist(), presence[0].tolist())
                if v and b > a]
  secs = time.perf_counter() - t0

  kept, last = [], 0  # save_file: no overlap across slices
  for a, b, s in sorted(notes):
    a = max(a, last); b = max(b, a)
    if b > a: kept.append(note(a, b - a, s)); last = b
  write(out, 'game', f'GAME 69ba01d, {os.path.basename(os.path.dirname(MODEL))} (release v1.0.0)', secs, kept)

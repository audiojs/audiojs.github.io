# Basic Pitch (Bittner et al., ICASSP 2022), Spotify's own package: predict() with its defaults (onset 0.5, frame 0.3,
# minimum note 127.70 ms, melodia trick on, no frequency limits), its ONNX model through onnxruntime. The file goes to
# predict() as it is: the package reads it with librosa at 22,050 Hz mono, so `seconds` includes that decode.
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(HERE); sys.dont_write_bytecode = True  # after the engine's modules; no __pycache__ here
from _bench import note, pairs, write
JOBS = pairs()

import hashlib, importlib.metadata
from basic_pitch import build_icassp_2022_model_path, FilenameSuffix
import numpy as np
from basic_pitch.constants import AUDIO_N_SAMPLES
from basic_pitch.inference import Model, predict
path = build_icassp_2022_model_path(FilenameSuffix[os.environ.get('BASIC_PITCH_MODEL', 'onnx')])
model = Model(path)
model.predict(np.zeros((1, AUDIO_N_SAMPLES, 1), np.float32))  # first call's setup, not timed
sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()[:12] if path.is_file() else 'dir'

for inp, out in JOBS:
  t0 = time.perf_counter()
  _, _, events = predict(inp, model)
  secs = time.perf_counter() - t0

  write(out, 'basic-pitch-py', f"basic-pitch {importlib.metadata.version('basic-pitch')}, {path.name} (sha256 {sha}…)", secs,
        [note(a, b - a, p, amp) for a, b, p, amp, _ in events])

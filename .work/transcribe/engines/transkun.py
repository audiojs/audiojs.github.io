# Transkun V2 (Yan and Duan, ISMIR 2024): piano transcription, the pip package's own checkpoint (pretrained/2.0.pt:
# notes not extended by the pedal, trained with augmentation). Its transcribe.py: the file's own channels at 44.1 kHz,
# segments of 16 s every 8 s (the conf's). Velocity is MIDI's / 127; pedal events left out. On MPS (the CLI's default
# is the CPU): the same notes on the smoke files; the nocturne 3.3 s there, 28 s on the CPU.
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(HERE); sys.dont_write_bytecode = True  # after the engine's modules; no __pycache__ here
from _bench import load, note, pairs, write
JOBS = pairs()

import importlib.resources, importlib.metadata, numpy as np, torch, moduleconf
pre = importlib.resources.files('transkun') / 'pretrained'
conf = moduleconf.parseFromFile(str(pre / '2.0.conf'))['Model']
model = conf.module.TransKun(conf=conf.config)
ckpt = torch.load(str(pre / '2.0.pt'), map_location='cpu')
model.load_state_dict(ckpt.get('best_state_dict', ckpt.get('state_dict')), strict=False)
model.eval(); torch.set_grad_enabled(False)
dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
model = model.to(dev)

for inp, out in JOBS:
  x = load(inp, model.fs, channels=None)
  x = torch.from_numpy(np.ascontiguousarray(x.reshape(-1, 1) if x.ndim == 1 else x.T)).to(dev)  # [frames, channels]
  model.transcribe(torch.zeros(model.fs, x.shape[1], device=dev))  # warm the device, not timed
  t0 = time.perf_counter()
  est = model.transcribe(x, discardSecondHalf=False)
  secs = time.perf_counter() - t0

  write(out, 'transkun', f"transkun {importlib.metadata.version('transkun')}, pretrained/2.0.pt", secs,
        [note(n.start, n.end - n.start, n.pitch, n.velocity / 127) for n in est if n.pitch > 0])

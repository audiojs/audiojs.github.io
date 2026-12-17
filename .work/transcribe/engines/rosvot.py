# ROSVOT (Li et al., ACL 2024): singing note transcription, its word boundary predictor applied (no words given).
# Its inference/rosvot.py run_worker for one file, on the CPU (the script asks for CUDA), thresholds its defaults.
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'cache', 'engines', 'rosvot', 'src')
sys.path.append(HERE); sys.dont_write_bytecode = True  # after the engine's modules; no __pycache__ here
from _bench import load, note, pairs, write
JOBS = pairs()
sys.path.insert(0, SRC); os.chdir(SRC)  # its configs name checkpoints/ from the repo's root

import math, numpy as np, torch
from utils.commons.hparams import set_hparams
from utils.commons.ckpt_utils import load_ckpt
from utils.commons.dataset_utils import pad_or_cut_xd, collate_1d_or_2d
from utils.audio.mel import MelNet
from utils.audio.pitch_utils import norm_interp_f0, denorm_f0, f0_to_coarse, boundary2Interval
from modules.pe.rmvpe import RMVPE
from modules.rosvot.rosvot import MidiExtractor, WordbdExtractor

THR, WBD_THR, MAX_FRAMES = 0.85, 0.5, 30000  # the script's defaults
dev = 'cpu'
hp = set_hparams(config='checkpoints/rosvot/config.yaml', print_hparams=False,
                 hparams_str=f'max_frames={MAX_FRAMES},note_bd_threshold={THR}')
model = MidiExtractor(hp); load_ckpt(model, 'checkpoints/rosvot/model.pt', verbose=False); model.eval()
whp = set_hparams(config='checkpoints/rwbd/config.yaml', print_hparams=False,
                  hparams_str=f'max_frames={MAX_FRAMES},word_bd_threshold={WBD_THR}')
hp.update({'wbd_use_mel_bins': whp['use_mel_bins'], 'min_word_dur': whp['min_word_dur']})
wbd = WordbdExtractor(whp); load_ckpt(wbd, 'checkpoints/rwbd/model.pt', verbose=False); wbd.eval()
pe = RMVPE(hp['pe_ckpt'], device=dev)
mel_net = MelNet(hp); mel_net.to(dev)
sr, hop = hp['audio_sample_rate'], hp['hop_size']

@torch.no_grad()
def transcribe(wav):
  real = (len(wav) + hop - 1) // hop
  T = math.ceil(min(real, MAX_FRAMES) / hp['frames_multiple']) * hp['frames_multiple']
  w = torch.from_numpy(wav)[None]
  nonpad = torch.zeros(1, T); nonpad[0, :real] = 1
  f0s, uvs = pe.get_pitch_batch(w, sample_rate=sr, hop_size=hop, lengths=[real], fmax=hp['f0_max'], fmin=hp['f0_min'])
  f0, uv = norm_interp_f0(f0s[0][:T])
  f0, uv = pad_or_cut_xd(torch.FloatTensor(f0), T, 0), pad_or_cut_xd(torch.FloatTensor(uv), T, 0)
  pitch = collate_1d_or_2d([f0_to_coarse(denorm_f0(f0, uv))])
  uv = collate_1d_or_2d([uv]).long()
  mel = pad_or_cut_xd(mel_net(w), T, 1)
  mel = (mel.transpose(1, 2) * nonpad.unsqueeze(1)).transpose(1, 2)
  nonpad = mel.abs().sum(-1) > 0
  word_bd = wbd(mel=mel[:, :, :hp['wbd_use_mel_bins']], pitch=pitch, uv=uv, non_padding=nonpad, train=False)['word_bd_pred']
  o = model(mel=mel[:, :, :hp['use_mel_bins']], word_bd=word_bd, pitch=pitch, uv=uv, non_padding=nonpad, train=False)
  bd = o['note_bd_pred'][0].cpu().numpy()[:real]
  midi = o['note_pred'][0].cpu().numpy()[:o['note_lengths'][0].item()]
  itv = boundary2Interval(bd) * hop / sr  # words predicted: the script leaves the intervals unregulated
  return midi, itv

transcribe(np.random.default_rng(0).standard_normal(sr).astype(np.float32) * .01)  # first call's setup, not timed
for inp, out in JOBS:
  wav = load(inp, sr)
  t0 = time.perf_counter()
  midi, itv = transcribe(wav)
  secs = time.perf_counter() - t0

  write(out, 'rosvot', 'ROSVOT 3c8332b, checkpoints.zip (Google Drive 1JNtNT37…, rosvot + rwbd + rmvpe)', secs,
        [note(a, b - a, m) for m, (a, b) in zip(midi, itv) if m > 0])

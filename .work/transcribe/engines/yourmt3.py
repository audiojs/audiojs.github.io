# YourMT3+ (Chang et al., MLSP 2024): multi-instrument transcription, the Hugging Face Space's default model,
# "YPTF.MoE+Multi (noPS)", with the Space's own arguments (app.py) and its transcribe() (model_helper.py): mono at
# 16 kHz, 2.048 s segments, 8 at a time, 13 decoding channels mixed. Precision 32 (the Space asks 16 on its GPU).
# The checkpoint is read with torch.load(weights_only=True) where the Space says False: its pickle may build only
# tensors, numpy arrays and the five classes of the Space's own that it names (read with pickletools first).
# program: the General MIDI program the Space writes, but 100 singing voice, 101 chorus, 128 drums (its own numbers).
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
SPACE = os.path.join(HERE, '..', 'cache', 'engines', 'yourmt3', 'space')
sys.path.append(HERE); sys.dont_write_bytecode = True  # after the engine's modules; no __pycache__ here
from _bench import load, note, pairs, write
JOBS = pairs()
sys.path.insert(0, os.path.join(SPACE, 'amt', 'src')); sys.path.insert(0, SPACE); os.chdir(SPACE)  # its logs dir is relative

# offline and in its own folder: transformers otherwise migrates ~/.cache/huggingface and could send a stored token
os.environ.update(HF_HOME=os.path.join(SPACE, '..', 'hf'), HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1')
import types, numpy as np, torch
sys.modules['wandb'] = types.SimpleNamespace(Table=lambda **k: None)  # training's sample tables, unused here
from model_helper import load_model_checkpoint
from utils.task_manager import TaskManager
from utils.tokenizer import NoteEventTokenizer
from utils.event_codec import FastCodec
from utils.note_event_dataclasses import Event, EventRange
torch.serialization.add_safe_globals([TaskManager, NoteEventTokenizer, FastCodec, Event, EventRange,
  np.core.multiarray._reconstruct, np.core.multiarray.scalar, np.ndarray, np.dtype, type(np.dtype(np.int64))])
_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{**k, 'weights_only': True})
from utils.audio import slice_padded_array
from utils.note2event import mix_notes
from utils.event2note import merge_zipped_note_events_and_ties_to_notes

CKPT = 'mc13_256_g4_all_v7_mt3f_sqr_rms_moe_wf4_n8k2_silu_rope_rp_b36_nops@last.ckpt'
args = [CKPT, '-p', '2024', '-tk', 'mc13_full_plus_256', '-dec', 'multi-t5', '-nl', '26', '-enc', 'perceiver-tf',
        '-sqr', '1', '-ff', 'moe', '-wf', '4', '-nmoe', '8', '-kmoe', '2', '-act', 'silu', '-epe', 'rope', '-rp', '1',
        '-ac', 'spec', '-hop', '300', '-atc', '1', '-pr', '32']
dev = os.environ.get('DEVICE', 'cpu')
model = load_model_checkpoint(args=args, device='cpu').to(dev)
sr, frames = model.audio_cfg['sample_rate'], model.audio_cfg['input_frames']
with torch.no_grad(): model.inference_file(bsz=1, audio_segments=torch.zeros(1, 1, frames, device=dev))  # not timed

for inp, out in JOBS:
  audio = torch.from_numpy(load(inp, sr))[None]
  t0 = time.perf_counter()
  with torch.no_grad():
    segs = torch.from_numpy(slice_padded_array(audio, frames, frames).astype('float32')).to(dev).unsqueeze(1)
    tokens, _ = model.inference_file(bsz=8, audio_segments=segs)
    starts = [frames * i / sr for i in range(segs.shape[0])]
    chans = []
    for ch in range(model.task_manager.num_decoding_channels):
      zipped, _, _ = model.task_manager.detokenize_list_batches([a[:, ch, :] for a in tokens], starts, return_events=True)
      chans.append(merge_zipped_note_events_and_ties_to_notes(zipped)[0])
    notes = mix_notes(chans)
  secs = time.perf_counter() - t0

  inv = model.midi_output_inverse_vocab or {}
  prog = lambda n: 128 if n.is_drum else n.program if n.program >= 100 else inv.get(n.program, [n.program])[0]
  write(out, 'yourmt3', f'YourMT3+ Space 5e66c1e, {CKPT} ({dev})', secs,
        [note(n.onset, n.offset - n.onset, n.pitch, None, prog(n)) for n in notes])

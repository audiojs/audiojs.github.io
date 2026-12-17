# The contract every engine's wrapper keeps: any audio in (ffmpeg decodes it at the rate the engine asks for),
# {engine, version, seconds, notes} out, notes sorted by time.
import json, math, os, subprocess, sys
import numpy as np

def pairs():
  """The files to transcribe, read once the model is loaded: `in.wav out.json [in2 out2 ...]`, or `@list`, a
  tab-separated pair a line; absolute, as a wrapper moves into its engine's folder."""
  a = sys.argv[1:]
  if len(a) == 1 and a[0].startswith('@'):
    a = [p for l in open(a[0][1:]) if l.strip() for p in l.rstrip('\n').split('\t')]
  return [(os.path.abspath(i), os.path.abspath(o)) for i, o in zip(a[::2], a[1::2])]

def load(path, sr, channels=1):
  if channels is None:  # the file's own count
    channels = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels',
                                   '-of', 'csv=p=0', path], check=True, capture_output=True, text=True).stdout.strip())
  raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', str(channels), '-ar', str(sr), '-f', 'f32le', '-'],
                       check=True, capture_output=True).stdout
  x = np.frombuffer(raw, dtype=np.float32).copy()
  return x if channels == 1 else x.reshape(-1, channels).T

def hz2midi(f):
  return 69 + 12 * math.log2(f / 440)

def note(time, duration, midi, velocity=None, program=None):
  return {'time': round(float(time), 4), 'duration': round(float(duration), 4),
          'midi': int(midi) if float(midi).is_integer() else round(float(midi), 3),
          'velocity': None if velocity is None else round(float(velocity), 3),
          'program': None if program is None else int(program)}

def write(out, engine, version, seconds, notes):
  notes = sorted(notes, key=lambda n: (n['time'], n['midi']))
  with open(out, 'w') as f:
    json.dump({'engine': engine, 'version': version, 'seconds': round(seconds, 3), 'notes': notes}, f)
  print(f'{engine}: {len(notes)} notes, {seconds:.2f} s', file=sys.stderr)

# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mir_eval==0.8.2", "numpy"]
# ///
# uv run look/octave.py
# the lowest strong partial of Slakh bass notes against their MIDI pitch: a long note each, a Hann-windowed FFT of 0.5 s
import json, subprocess, numpy as np
C = str(__import__('pathlib').Path(__file__).parent.parent / 'cache' / 'corpus' / 'slakh-bass') + '/'
for cid in ['Track01501_S04', 'Track01502_S04', 'Track01514_S01']:
    ref = json.load(open(C + cid + '.json')); x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', C + cid + '.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    for n in sorted(ref, key=lambda n: -n['duration'])[:3]:
        a = int((n['time'] + .05) * 16000); seg = x[a:a + 8000] * np.hanning(8000); S = np.abs(np.fft.rfft(seg, 65536)); f = np.fft.rfftfreq(65536, 1 / 16000)
        lo = (f > 25) & (f < 1000); pk = f[lo][np.argmax(S[lo])]; midi_f = 440 * 2 ** ((n['midi'] - 69) / 12)
        # strength at the MIDI frequency and an octave under it, against the spectrum's peak
        at = lambda hz: S[np.argmin(np.abs(f - hz))] / S[lo].max()
        print(cid, 'MIDI', n['midi'], f'{midi_f:.1f} Hz', 'peak', f'{pk:.1f} Hz', f'level at MIDI {at(midi_f):.2f}, an octave under {at(midi_f / 2):.2f}')

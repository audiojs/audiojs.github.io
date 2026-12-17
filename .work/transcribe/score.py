# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mir_eval==0.8.2", "numpy"]
# ///
"""The engines' notes against a set's truth:  uv run score.py <set> [engine ...]
HALF=0 or HALF=1 scores the set's even or odd clips alone (by their place in index.json): a setting is chosen on one
half and reported on the other.

mir_eval.transcription at its defaults (Raffel et al., ISMIR 2014), as the packages' Vocadito scores were taken: a
note is found where its onset is within 50 ms of a true note's (COn), and its pitch within 50 cents (COnP), and its
offset within 20 % of the true note's length or 50 ms (COnPOff); F-measure, mean over the set's clips and annotators.
Beside them, three shares of the notes an engine wrote, for what a user sees go wrong:
  over    not found at COnP, and within 50 cents of an octave, a twelfth or two octaves over a true note it overlaps
          in time: an overtone written as a note
  octave  not found at COnP, its onset within 50 ms of a true note's and its pitch an octave off, up or down
  void    overlapping no true note at all: a note in noise or silence
A set's onsets follow its annotators' convention: Molina's a note where its pitch begins, M4Singer's where its syllable
does, at its first consonant, some 70 ms before; a model learns its training set's and is off by as much on the other.
So beside them, `lag`, the median of (estimated − true onset) over notes at the same pitch within 200 ms, and `COnP@lag`,
COnP with every estimate moved back by that lag: what the engine finds, the convention aside.
Reads cache/corpus/<set>/index.json (clips: id, truth: {annotator: notes file}) and cache/out/<set>/<engine>/<id>.json;
writes cache/scores/<set>.json, every clip's figures with the means."""
import json, os, sys, warnings
from pathlib import Path
import numpy as np
import mir_eval

warnings.filterwarnings('ignore')
CACHE = Path(__file__).parent / 'cache'
HALF = int(os.environ['HALF']) if os.environ.get('HALF') else None
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)


def load(path):
    n = json.loads(Path(path).read_text())
    n = n['notes'] if isinstance(n, dict) else n
    n = [x for x in n if x['duration'] > 0]
    iv = np.array([[x['time'], x['time'] + x['duration']] for x in n], float).reshape(-1, 2)
    return iv, hz([x['midi'] for x in n])


def clip(ref, est):
    (ri, rp), (ei, ep) = ref, est
    T = mir_eval.transcription
    if not len(ei):
        return dict(COn=0, COnP=0, COnPOff=0, P=0, R=0, notes=0, truth=len(ri), over=0, octave=0, void=0)
    on = T.onset_precision_recall_f1(ri, ei)[2]
    p, r, f, _ = T.precision_recall_f1_overlap(ri, rp, ei, ep, offset_ratio=None)
    off = T.precision_recall_f1_overlap(ri, rp, ei, ep)[2]
    found = {e for _, e in T.match_notes(ri, rp, ei, ep, offset_ratio=None)}
    over = octave = void = 0
    for e in range(len(ei)):
        lap = (ri[:, 0] < ei[e, 1]) & (ri[:, 1] > ei[e, 0])
        if not lap.any(): void += 1
        if e in found: continue
        c = 1200 * np.log2(ep[e] / rp)
        if (lap & np.any(np.abs(c[:, None] - [1200, 1902, 2400]) < 50, 1)).any(): over += 1
        if ((np.abs(ri[:, 0] - ei[e, 0]) <= .05) & (np.abs(np.abs(c) - 1200) < 50)).any(): octave += 1
    n = len(ei)
    return dict(COn=on, COnP=f, COnPOff=off, P=p, R=r, notes=n, truth=len(ri), over=over / n, octave=octave / n, void=void / n)


def moved(est, d):
    iv, p = est[0] - d, est[1]
    keep = iv[:, 1] > 1e-3
    iv = np.maximum(iv[keep], 0)
    return iv, p[keep]


def lag(pairs):
    d = [e - r for (ri, rp), (ei, ep) in pairs for r, a in zip(ri[:, 0], rp) for e in
         [min((t for t, b in zip(ei[:, 0], ep) if abs(t - r) < .2 and abs(1200 * np.log2(b / a)) < 50), key=lambda t: abs(t - r), default=None)] if e is not None]
    return float(np.median(d)) if d else 0.


def score(s, engines):
    index = json.loads((CACHE / 'corpus' / s / 'index.json').read_text())
    res = {}
    for g in engines:
        rows, clips = [], {}
        for k, c in enumerate(index['clips']):
            if HALF is not None and k % 2 != HALF: continue
            f = CACHE / 'out' / s / g / (c['id'] + '.json')
            if not f.exists(): break
            est = load(f)
            clips[c['id']] = {a: (load(CACHE / 'corpus' / s / t), est) for a, t in c['truth'].items()}
        else:
            d = lag([p for v in clips.values() for p in v.values()])
            for k, v in clips.items():
                clips[k] = {a: dict(clip(ref, est), **{'COnP@lag': clip(ref, moved(est, d))['COnP']}) for a, (ref, est) in v.items()}
                rows += clips[k].values()
            keys = rows[0].keys()
            res[g] = dict(mean={k: float(np.mean([r[k] for r in rows])) for k in keys}, lag=d, clips=clips)
    return res


if __name__ == '__main__':
    s, *engines = sys.argv[1:]
    engines = engines or sorted(p.name for p in (CACHE / 'out' / s).iterdir() if p.is_dir())
    res = score(s, engines)
    (CACHE / 'scores').mkdir(exist_ok=True)
    name = s + ('' if HALF is None else f'.half{HALF}')
    (CACHE / 'scores' / f'{name}.json').write_text(json.dumps(res, indent=1))
    print(f'\n{name}, {len(next(iter(res.values()))["clips"]) if res else 0} clips\n')
    print('| engine | COn | COnP | COnPOff | P | R | notes / truth | over | octave | void | lag | COnP@lag |\n|---|---|---|---|---|---|---|---|---|---|---|---|')
    for g, r in sorted(res.items(), key=lambda kv: -kv[1]['mean']['COnP']):
        m = r['mean']
        print(f"| {g} | {m['COn']:.3f} | {m['COnP']:.3f} | {m['COnPOff']:.3f} | {m['P']:.3f} | {m['R']:.3f} | {m['notes'] / m['truth']:.2f} | {m['over']:.1%} | {m['octave']:.1%} | {m['void']:.1%} | {1000 * r['lag']:+.0f} ms | {m['COnP@lag']:.3f} |")
    missing = [g for g in engines if g not in res]
    if missing: print('\nnot every clip written:', ', '.join(missing))

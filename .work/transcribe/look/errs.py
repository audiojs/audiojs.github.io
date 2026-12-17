# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mir_eval==0.8.2", "numpy"]
# ///
# uv run look/errs.py <set> <engine ...>
# why a true note is missed at COnP: no estimate near it; one at its pitch but its onset off; one at its onset but its
# pitch off; merged (an estimate that began on an earlier true note of the same pitch spans its onset)
import json, sys, numpy as np, mir_eval
from pathlib import Path
C = Path(__file__).parent.parent / 'cache'; s = sys.argv[1]
idx = json.loads((C/'corpus'/s/'index.json').read_text())
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
for e in sys.argv[2:]:
    k = dict(found=0, onset=0, early=0, glide=0, pitch=0, merged=0, none=0); extra = dict(split=0, other=0); tot = 0; ne = 0
    for c in idx['clips']:
        f = C/'out'/s/e/(c['id']+'.json')
        if not f.exists(): continue
        est = [n for n in json.loads(f.read_text())['notes'] if n['duration'] > 0]; ref = json.loads((C/'corpus'/s/list(c['truth'].values())[0]).read_text())
        ri = np.array([[r['time'], r['time']+r['duration']] for r in ref]).reshape(-1, 2); rp = hz([r['midi'] for r in ref])
        ei = np.array([[n['time'], n['time']+n['duration']] for n in est]).reshape(-1, 2); ep = hz([n['midi'] for n in est])
        m = mir_eval.transcription.match_notes(ri, rp, ei, ep, offset_ratio=None) if len(est) else []
        fr = {a for a, _ in m}; fe = {b for _, b in m}; tot += len(ref); ne += len(est)
        for i, r in enumerate(ref):
            if i in fr: k['found'] += 1; continue
            near = [n for n in est if abs(n['time']-r['time']) <= .05]
            same = [n for n in est if abs(n['midi']-r['midi']) < .5 and n['time'] < r['time']+r['duration'] and n['time']+n['duration'] > r['time']]
            prev = [q for q in ref if q['time'] < r['time'] - .05]
            span = [n for n in same if n['time'] < r['time']-.05 and any(n['time'] < q['time']+q['duration'] - .02 for q in prev[-1:])]
            if span and abs(prev[-1]['midi'] - r['midi']) < .5: k['merged'] += 1
            elif span: k['glide'] += 1
            elif any(n['time'] < r['time']-.05 for n in same): k['early'] += 1
            elif same: k['onset'] += 1
            elif near: k['pitch'] += 1
            else: k['none'] += 1
        for j, n in enumerate(est):
            if j in fe: continue
            if any(abs(n['midi']-r['midi']) < .5 and r['time'] < n['time']-.05 and n['time'] < r['time']+r['duration'] for r in ref): extra['split'] += 1
            else: extra['other'] += 1
    print(f"{e:16s} truth {tot}: " + ' '.join(f"{a} {v/tot:.1%}" for a, v in k.items()) + f" | estimates {ne}: " + ' '.join(f"{a} {v/ne:.1%}" for a, v in extra.items()))

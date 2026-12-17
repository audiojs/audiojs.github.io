# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mir_eval==0.8.2", "numpy"]
# ///
# uv run look/lag.py <set> <engine ...>
# median onset difference, estimate minus truth, over notes matched by pitch (50 cents) within 200 ms
import json, sys, numpy as np
from pathlib import Path
C = Path(__file__).parent.parent / 'cache'; s = sys.argv[1]
idx = json.loads((C/'corpus'/s/'index.json').read_text())
for e in sys.argv[2:]:
    d = []
    for c in idx['clips']:
        f = C/'out'/s/e/(c['id']+'.json')
        if not f.exists(): continue
        est = json.loads(f.read_text())['notes']; ref = json.loads((C/'corpus'/s/list(c['truth'].values())[0]).read_text())
        for r in ref:
            m = [n['time']-r['time'] for n in est if abs(n['time']-r['time']) < .2 and abs(n['midi']-r['midi']) < .5]
            if m: d.append(min(m, key=abs))
    d = np.array(d); print(f"{e:16s} n={len(d):5d} median {1000*np.median(d):+6.1f} ms  within 50 ms {np.mean(np.abs(d)<=.05):.2f}  within 100 {np.mean(np.abs(d)<=.1):.2f}")

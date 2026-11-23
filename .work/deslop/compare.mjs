import fs from 'node:fs'
const ai = JSON.parse(fs.readFileSync(new URL('figures/generated.json', import.meta.url))), real = JSON.parse(fs.readFileSync(new URL('figures/real.json', import.meta.url)))
const keys = ['loudness', 'lra', 'truepeak', 'plr', 'crest', 'low', 'lowmid', 'pres', 'high', 'air', 'top', 'cliffDrop', 'hfRange', 'hfCrest', 'flat10', 'flat50', 'width', 'widthLow', 'widthHigh', 'correlation']
const q = (v, p) => { const s = v.filter(x => x != null && isFinite(x)).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN }
const f = x => (Math.abs(x) >= 1000 ? Math.round(x) : x.toFixed(Math.abs(x) < 3 ? 2 : 1)).toString().padStart(7)
console.log(`${'figure'.padEnd(12)} generated (n=${ai.length}): p10  p25  median  p75  p90     real (n=${real.length}): p10  p25  median  p75  p90     U`)
for (const k of keys) {
  const a = ai.map(r => r[k]), b = real.map(r => r[k])
  // Mann-Whitney U as the share of (generated, real) pairs where generated is the larger: 0.5 no difference
  let gt = 0, n = 0; for (const x of a) for (const y of b) if (x != null && y != null && isFinite(x) && isFinite(y)) { n++; gt += x > y ? 1 : x === y ? 0.5 : 0 }
  console.log(`${k.padEnd(12)} ${[.1, .25, .5, .75, .9].map(p => f(q(a, p))).join('')}      ${[.1, .25, .5, .75, .9].map(p => f(q(b, p))).join('')}   ${(gt / n).toFixed(2)}`)
}
console.log('\nper generated track:')
console.log('file'.padEnd(34), keys.map(k => k.slice(0, 7).padStart(8)).join(''))
for (const r of ai) console.log(r.file.padEnd(34), keys.map(k => r[k] == null ? '       -' : f(r[k]).padStart(8)).join(''))

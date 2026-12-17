// Notes as an SVG, a lane per engine, MIDI against time:
//   node figure.mjs notes.json out.svg [title]                   engines.mjs's JSON: notes over pYIN's pitch in grey
//   node figure.mjs <set> <clip> out.svg [engine ...]            a clip of the corpus: each engine's notes over the
//                                                               truth's, drawn as outlines; every engine written if none named
// A note is cyan where it is found (onset within 50 ms, pitch within 50 cents of a true note's), red where it is an
// overtone written as a note (an octave, a twelfth or two octaves over a true note it overlaps), amber otherwise.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CACHE = join(dirname(fileURLToPath(import.meta.url)), 'cache'), args = process.argv.slice(2)
let lanes, truth = null, f0 = null, title, out
if (args[0].endsWith('.json')) {
  const r = JSON.parse(readFileSync(args[0], 'utf8'));[, out, title = ''] = args
  lanes = Object.entries(r).filter(([, v]) => v.notes).map(([k, v]) => ({ name: k, about: v.about ?? '', notes: v.notes }))
  f0 = r.f0
} else {
  const [set, clip, o, ...names] = args, index = JSON.parse(readFileSync(join(CACHE, 'corpus', set, 'index.json'), 'utf8'))
  const c = index.clips.find(c => c.id === clip), dir = join(CACHE, 'out', set)
  out = o; title = `${set}, ${clip}`
  truth = JSON.parse(readFileSync(join(CACHE, 'corpus', set, Object.values(c.truth)[0]), 'utf8'))
  lanes = (names.length ? names : readdirSync(dir).sort()).filter(e => existsSync(join(dir, e, clip + '.json')))
    .map(e => { const r = JSON.parse(readFileSync(join(dir, e, clip + '.json'), 'utf8')); return { name: e, about: r.about ?? '', notes: r.notes } })
}

const all = [...lanes.flatMap(l => l.notes), ...(truth ?? [])]
const lo = Math.floor(Math.min(...all.map(n => n.midi)) / 12) * 12 - 1, hi = Math.ceil(Math.max(...all.map(n => n.midi)) / 12) * 12 + 1
const T = Math.max(...all.map(n => n.time + n.duration), ...(f0?.times ?? [0])) + 0.2
const W = 1400, L = 220, lane = 150, H = 40 + lanes.length * (lane + 24)
const x = t => L + t / T * (W - L - 20), y = (k, m) => 40 + k * (lane + 24) + (hi - m) / (hi - lo) * lane
const N = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], nm = m => N[m % 12] + (Math.floor(m / 12) - 1)
const cents = (a, b) => 100 * (a - b), esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const kind = n => {
  if (!truth) return n.midi > 60 ? 'over' : 'found'
  if (truth.some(t => Math.abs(t.time - n.time) <= 0.05 && Math.abs(cents(n.midi, t.midi)) <= 50)) return 'found'
  if (truth.some(t => t.time < n.time + n.duration && t.time + t.duration > n.time && [1200, 1902, 2400].some(d => Math.abs(cents(n.midi, t.midi) - d) < 50))) return 'over'
  return 'other'
}
const ink = { found: '#3fc1d6', over: '#e5484d', other: '#f5a524' }
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Geist, Helvetica, sans-serif"><rect width="100%" height="100%" fill="#1d1d1d"/><text x="20" y="24" fill="#eee" font-size="15" font-weight="600">${esc(title)}</text>`
lanes.forEach((l, i) => {
  const top = 40 + i * (lane + 24), k = l.notes.map(kind), found = k.filter(v => v === 'found').length
  s += `<text x="20" y="${top + 16}" fill="#eee" font-size="13" font-weight="600">${esc(l.name)}</text><text x="20" y="${top + 34}" fill="#999" font-size="11">${esc(l.about.slice(0, 40))}</text>`
  s += `<text x="20" y="${top + 52}" fill="#999" font-size="12">${l.notes.length} notes${truth ? `, ${found} found of ${truth.length}` : ''}</text>`
  for (let m = Math.ceil(lo / 12) * 12; m <= hi; m += 12) s += `<line x1="${L}" x2="${W - 20}" y1="${y(i, m)}" y2="${y(i, m)}" stroke="#fff" stroke-opacity=".12"/><text x="${L - 8}" y="${y(i, m) + 4}" fill="#777" font-size="11" text-anchor="end">${nm(m)}</text>`
  if (truth) for (const t of truth) s += `<rect x="${x(t.time).toFixed(1)}" y="${(y(i, t.midi) - 3).toFixed(1)}" width="${Math.max(2, x(t.time + t.duration) - x(t.time)).toFixed(1)}" height="6" fill="none" stroke="#fff" stroke-opacity=".45"/>`
  if (f0) {
    let d = '', pen = false
    f0.times.forEach((t, j) => { const f = f0.f0[j]; if (f > 0) { const m = 69 + 12 * Math.log2(f / 440); d += (pen ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(i, m).toFixed(1); pen = true } else pen = false })
    s += `<path d="${d}" fill="none" stroke="#888" stroke-width="1.2"/>`
  }
  l.notes.forEach((n, j) => { s += `<rect x="${x(n.time).toFixed(1)}" y="${(y(i, n.midi) - 2.5).toFixed(1)}" width="${Math.max(2, x(n.time + n.duration) - x(n.time)).toFixed(1)}" height="5" fill="${ink[k[j]]}"/>` })
})
for (let t = 0; t <= T; t += Math.max(1, Math.round(T / 15))) s += `<text x="${x(t)}" y="${H - 6}" fill="#777" font-size="11" text-anchor="middle">${t}s</text>`
writeFileSync(out, s + '</svg>')

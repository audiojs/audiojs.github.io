// notes.json (engines.mjs) → an SVG: a lane per engine, its notes over pYIN's f0 in grey, MIDI 28…90
import { readFileSync, writeFileSync } from 'node:fs'
const [, , inp, out, title = ''] = process.argv
const r = JSON.parse(readFileSync(inp)), names = Object.keys(r).filter(k => r[k].notes)
const W = 1200, L = 150, lane = 150, lo = 28, hi = 90, T = Math.max(...r.f0.times) + 0.2, H = 40 + names.length * (lane + 24)
const x = t => L + t / T * (W - L - 20), y = (k, m) => 40 + k * (lane + 24) + (hi - m) / (hi - lo) * lane
const N = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'], nm = m => N[m % 12] + (Math.floor(m / 12) - 1)
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Geist, Helvetica, sans-serif"><rect width="100%" height="100%" fill="#1d1d1d"/><text x="20" y="24" fill="#eee" font-size="15" font-weight="600">${title}</text>`
names.forEach((k, i) => {
  const ns = r[k].notes, top = 40 + i * (lane + 24)
  s += `<text x="20" y="${top + 16}" fill="#eee" font-size="13" font-weight="600">${k.replace(/ \(.*/, '')}</text><text x="20" y="${top + 34}" fill="#999" font-size="12">${(k.match(/\((.*)\)/) || [, ''])[1]}</text><text x="20" y="${top + 52}" fill="#999" font-size="12">${ns.length} notes</text>`
  for (const m of [36, 48, 60, 72, 84]) s += `<line x1="${L}" x2="${W - 20}" y1="${y(i, m)}" y2="${y(i, m)}" stroke="#fff" stroke-opacity=".12"/><text x="${L - 8}" y="${y(i, m) + 4}" fill="#777" font-size="11" text-anchor="end">${nm(m)}</text>`
  let d = '', pen = false
  r.f0.times.forEach((t, j) => { const f = r.f0.f0[j]; if (f > 0) { const m = 69 + 12 * Math.log2(f / 440); d += (pen ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(i, m).toFixed(1); pen = true } else pen = false })
  s += `<path d="${d}" fill="none" stroke="#888" stroke-width="1.2"/>`
  for (const n of ns) { const hiN = n.midi > 60; s += `<rect x="${x(n.time).toFixed(1)}" y="${(y(i, n.midi) - 2.5).toFixed(1)}" width="${Math.max(2, x(n.time + n.duration) - x(n.time)).toFixed(1)}" height="5" fill="${hiN ? '#e5484d' : '#3fc1d6'}"/>` }
})
for (let t = 0; t <= T; t += 1) s += `<text x="${x(t)}" y="${H - 6}" fill="#777" font-size="11" text-anchor="middle">${t}s</text>`
writeFileSync(out, s + '</svg>')

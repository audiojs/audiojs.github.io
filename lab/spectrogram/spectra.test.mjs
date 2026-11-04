// Run: node --test 'lab/**/*.test.mjs'  (what the article says of its methods, checked on a tone and a click)
import test from 'node:test'
import assert from 'node:assert/strict'
import { RATE } from '../kit.js'
import { frames, reassigned, synchrosqueezed, methods } from './spectra.js'

const sine = Float32Array.from({ length: RATE }, (_, i) => Math.sin(2 * Math.PI * 1000 * i / RATE))
const click = new Float32Array(RATE)
click[RATE / 2] = 1
const column = (g, H, c) => g.subarray(c * H, c * H + H)
const sum = a => a.reduce((s, v) => s + v, 0)
// the fewest rows holding 90% of a column's power
const rows90 = col => { const p = [...col].sort((a, b) => b - a), total = sum(p); let s = 0, n = 0; while (s < .9 * total) s += p[n++]; return n }

test('every method draws a grid of W × H powers', () => {
  const x = sine.subarray(0, RATE / 4)
  for (const [name, f] of Object.entries(methods)) {
    const g = f(x, 16, 32, { size: 512 })
    assert.equal(g.length, 16 * 32, name)
    assert.ok(g.every(v => Number.isFinite(v) && v >= 0), name)
  }
})

test('a tone is one row reassigned or synchrosqueezed, several as frames', () => {
  const W = 64, H = 512, view = { scale: 'lin', hi: 5000 }, row = Math.floor(1000 / view.hi * H)
  assert.ok(rows90(column(frames(sine, W, H, view), H, W / 2)) >= 4)
  for (const f of [reassigned, synchrosqueezed]) {
    const col = column(f(sine, W, H, view), H, W / 2)
    assert.ok(rows90(col) <= 2, f.name)
    assert.equal(col.indexOf(Math.max(...col)), row, f.name)
  }
})

// A unit sine through Hann, N = 2048. Squeezed, its bins' values (−1)^k X_k sum to N/2 · h[N/2], the inverse DFT at
// the frame's centre, h[N/2] = 1: the cell reads (N/2)². Reassigned sums their powers: half of N Σ (x h)², by Parseval
// 1.5 (N/4)², Hann's coherent gain 1/2 and noise bandwidth 1.5 bins (Harris 1978, table 1)
test('synchrosqueezing sums complex values, reassignment powers', () => {
  const W = 64, H = 512, N = 2048
  const squeezed = column(synchrosqueezed(sine, W, H), H, W / 2), moved = column(reassigned(sine, W, H), H, W / 2)
  assert.ok(Math.abs(Math.max(...squeezed) / (N / 2) ** 2 - 1) < 1e-3, `${Math.max(...squeezed)}`)
  assert.ok(Math.abs(sum(moved) / (1.5 * (N / 4) ** 2) - 1) < 1e-3, `${sum(moved)}`)
})

test('a click keeps its frames\' width synchrosqueezed, and is one column reassigned', () => {
  const W = 256, H = 256, view = { scale: 'lin', hi: 5000 }
  const width = g => { const p = Array.from({ length: W }, (_, c) => sum(column(g, H, c))), top = Math.max(...p); return p.filter(v => v > top / 100).length }
  const plain = width(frames(click, W, H, view))
  assert.ok(plain >= 8, `${plain}`)
  assert.equal(width(synchrosqueezed(click, W, H, view)), plain)
  assert.equal(width(reassigned(click, W, H, view)), 1)
})

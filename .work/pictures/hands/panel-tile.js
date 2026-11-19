// The set "panel", as tiles: the hand the owner chose for the tools (16 Nov), drawn again for the sheet he asked for
// after three more references (a designer's sheet of grid tiles in many sizes on one lattice; cards a little lighter
// than their ground, a spare drawing and the name at the foot; dark panels with a white waveform of thin bars, notes as
// pills, a spectrogram in bands, a curve on axes).
// Each tool a tile of squared paper, a step lighter than the page's dark (panel-tile.css), the paper across the whole
// of it. One lattice for every tile and the sheet they lie on: a cell 6 units; a track 16 cells across and 10 down; a
// gap 3 cells, so the paper's lines run on across the gaps. A tile is a whole number of tracks, its `span`: s 2 × 2,
// m 4 × 2 (wide), t 2 × 4 (tall), l 4 × 4; every size a whole number of 2 × 2 blocks, so the sheet closes flush. One
// unit is the same length in every tile: a larger tile is more paper with a larger instrument on it, each drawn for
// its own box. The figure stands 2 cells in from the tile's top and sides; the 6 cells at its foot are left to the
// tool's name, which the page sets (it is translated), not the drawing.
// The drawing: thin white bars for a sound (a bar each half cell, between the paper's lines), pills for notes, cells
// of the paper for a level, a line for a curve; flat shapes where they carry it (a key, a wedge, a disc, a step); white
// and two greys (.g1, .g2); the cyan (.hot) once at most, on what is switched on or set; red (.rec) on the recorder
// alone. No word, letter or figure. True where there is a truth, computed here. What could move has a class of its
// own (panel-tile.css lists them); nothing moves yet.
export const lattice = { cell: 6, track: [16, 10], gap: 3 }
const C = lattice.cell, [TW, TH] = lattice.track, TG = lattice.gap
const SPAN = { s: [2, 2], m: [4, 2], t: [2, 4], l: [4, 4] }

const n = v => Math.round(v * 10) / 10
// a number in 0…1, the same each time for the same i
const rnd = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s) }
const hump = (u, at, w) => Math.exp(-(((u - at) / w) ** 2))
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const rad = a => a * Math.PI / 180
// a point at radius r, angle a in degrees clockwise from 12 o'clock
const at = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))]

// shapes, as path data
const poly = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('') + 'z'
const line = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('')
const box = (x0, y0, x1, y1, r = 0) => {
  const w = x1 - x0, h = y1 - y0; r = Math.min(r, w / 2, h / 2)
  if (!r) return `M${n(x0)} ${n(y0)}h${n(w)}v${n(h)}h${n(-w)}z`
  const a = (dx, dy) => `a${n(r)} ${n(r)} 0 0 1 ${n(dx)} ${n(dy)}`
  return `M${n(x0 + r)} ${n(y0)}h${n(w - 2 * r)}${a(r, r)}v${n(h - 2 * r)}${a(-r, r)}h${n(2 * r - w)}${a(-r, -r)}v${n(2 * r - h)}${a(r, -r)}z`
}
const disc = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`
// a ring's piece, r0 to r1, a0 to a1
const wedge = (cx, cy, r0, r1, a0, a1) => {
  const l = a1 - a0 > 180 ? 1 : 0, [x0, y0] = at(cx, cy, r1, a0), [x1, y1] = at(cx, cy, r1, a1), [x2, y2] = at(cx, cy, r0, a1), [x3, y3] = at(cx, cy, r0, a0)
  return `M${n(x0)} ${n(y0)}A${n(r1)} ${n(r1)} 0 ${l} 1 ${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}A${n(r0)} ${n(r0)} 0 ${l} 0 ${n(x3)} ${n(y3)}z`
}
// a path of one tone (the ink where none is named) and one form (a fill, .br a bar, .pl a pill, .ln a line); a group,
// what could move
const el = (cls, d, more = '') => d ? `<path${cls ? ` class="${cls}"` : ''}${more} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
// paths of several tones at once: [[class, d], …], each class one path, in the order first named
const tones = parts => { const by = new Map(); for (const [c, d] of parts) by.set(c, (by.get(c) ?? '') + d); return [...by].map(([c, d]) => el(c, d)).join('') }

// A tile of a size: its box in cells (W × H), and its field, where the figure stands, in cells from the field's top
// left (X(i), Y(j) in units; i 0…ni, j 0…nj)
const tile = size => {
  const [a, b] = SPAN[size], W = a * TW + (a - 1) * TG, H = b * TH + (b - 1) * TG
  return { size, span: [a, b], W, H, ni: W - 4, nj: H - 8, X: i => (2 + i) * C, Y: j => (2 + j) * C }
}
// the paper: a line each cell across the whole tile (its edges are the tile's own)
const paper = F => {
  let d = ''
  for (let i = 1; i < F.W; i++) d += `M${i * C} 0V${F.H * C}`
  for (let j = 1; j < F.H; j++) d += `M0 ${j * C}H${F.W * C}`
  return el('gd', d)
}

// A sound as a waveform's bars: a bar each half cell, between the paper's lines, as high each way about cy as the
// sound's peak there (h × env(x), its grain read off its place, so two pieces of one sound meet); silence a dot
const bars = (x0, x1, cy, h, env, seed = 0, grain = .35) => {
  let d = ''
  for (let k = Math.ceil((x0 - 1.5) / 3); k * 3 + 1.5 <= x1 + 1e-6; k++) {
    const x = k * 3 + 1.5, a = Math.max(.7, h * env(x) * (1 - grain + grain * rnd(seed + k)))
    d += `M${n(x)} ${n(cy - a)}V${n(cy + a)}`
  }
  return d
}
// the same from a floor up (a spectrum's), or from an axis to a value either way (a tone's samples)
const rise = (x0, x1, foot, f) => { let d = ''; for (let k = Math.ceil((x0 - 1.5) / 3); k * 3 + 1.5 <= x1 + 1e-6; k++) { const x = k * 3 + 1.5; d += `M${n(x)} ${n(foot)}V${n(f(x))}` } return d }
// a level in cells of the paper: the cells of columns x0…x1 from row j0 down to row j1, each inset a unit
const cells = (F, i0, i1, j0, j1) => { let d = ''; for (let j = j0; j < j1; j++) d += box(F.X(i0) + 1, F.Y(j) + 1, F.X(i1) - 1, F.Y(j + 1) - 1); return d }
// notes as pills, each [x0, x1, y]: the round ends inside the span
const pills = (notes, r = 2.2) => notes.map(([a, b, y]) => `M${n(a + r)} ${n(y)}H${n(b - r)}`).join('')
// a row of k keys from x0 to x1, gap apart: [x0, x1] each
const row = (x0, x1, k, gap) => { const w = (x1 - x0 - (k - 1) * gap) / k; return Array.from({ length: k }, (_, i) => [x0 + i * (w + gap), x0 + i * (w + gap) + w]) }
// a fader: its slot at x from y0 to y1, its block at y
const fader = (x, y0, y1, y, tone = '', cls = '') => { const b = el(tone, box(x - 10, y - 4, x + 10, y + 4, 1)); return el('g2', box(x - 1, y0, x + 1, y1, 1)) + (cls ? g(cls, b) : b) }

// a voice: syllables, each [where 0…1, how long, how loud]
const SAID = [[.05, .03, .7], [.13, .04, 1], [.21, .028, .55], [.35, .045, .9], [.44, .03, .7], [.52, .035, .45], [.67, .04, 1], [.76, .035, .8], [.9, .05, .6]]
const voice = (x0, x1, said = SAID) => x => { const u = (x - x0) / (x1 - x0); return Math.min(1, said.reduce((s, [a, w, v]) => s + v * hump(u, a, w), 0)) }
// music: a bed, and a beat struck each 1/beats of the span, the bar's first the loudest, each dying away
const music = (x0, x1, beats = 8) => x => {
  const t = (x - x0) / (x1 - x0) * beats, b = Math.floor(t), f = t - b
  return Math.min(1, .3 + .08 * Math.sin(t * 2.1) + (b % 4 === 0 ? .62 : b % 2 ? .3 : .45) * Math.exp(-f / .22))
}
// a click and its ringing, from a
const click = (a, len) => x => x < a ? 0 : Math.min(1, (x - a) / .8) * Math.exp(-(x - a) / len)

// a picture of a size: its box, its span and its SVG
const draw = (size, f) => { const F = tile(size); return { viewBox: `0 0 ${F.W * C} ${F.H * C}`, span: F.span, svg: paper(F) + f(F) } }

const D = {
  // CONVERT
  // One sound in two forms, side by side: as it came, its peaks in bars, white; in its new form the same swells set
  // in the paper's own cells, a column a cell; under them the formats, a row of tags, the one chosen lit (large:
  // the most formats of any tool, read and written)
  'convert-audio': () => draw('l', ({ X, Y }) => {
    const cy = Y(16), h = 90, env = x => { const u = (x - X(0)) / (X(69) - X(0)); return .18 + .82 * Math.min(1, hump(u, .1, .08) + .7 * hump(u, .34, .09) + .95 * hump(u, .62, .1) + .55 * hump(u, .88, .07)) }
    let cols = ''
    for (let i = 36; i < 69; i++) { const k = Math.max(1, Math.round(h * .8 * env(X(i) + 3) / C)); for (let j = -k; j < k; j++) cols += box(X(i) + 1, cy + j * C + 1, X(i + 1) - 1, cy + (j + 1) * C - 1) }
    return g('flow', el('br', bars(X(0), X(33), cy, h, env, 11))) + el('g1', cols)
      + tones(row(X(0), X(69), 6, C).map(([a, b], i) => [i === 2 ? 'hot' : 'ol g1', box(a + .6, Y(38) + .6, b - .6, Y(40) - .6, 2)]))
  }),
  // A film, its frames and holes cut out of it, grey; its sound drawn out under it in bars
  'extract-audio': () => draw('s', ({ X, Y }) => {
    let holes = ''
    for (let i = 0; i < 31; i += 2) holes += box(X(i) + 2, Y(0) + 2, X(i) + 4.4, Y(0) + 5) + box(X(i) + 2, Y(6) - 5, X(i) + 4.4, Y(6) - 2)
    holes += row(X(0) + 3, X(31) - 3, 4, 4).map(([a, b]) => box(a, Y(0) + 9, b, Y(6) - 9, 1)).join('')
    return el('g2', box(X(0), Y(0), X(31), Y(6))) + el('bg', holes) + g('drop', el('br', bars(X(0), X(31), Y(11), 20, voice(X(0), X(31)), 23)))
  }),
  // A screen kept whole, its frame and the play sign; under it the sound it takes, its track's key lit
  'video-audio': () => draw('s', ({ X, Y }) => el('ol g1', box(X(0) + .7, Y(0) + .7, X(31) - .7, Y(9) - .7, 2)) + el('g1', poly([[X(15.5) - 7, Y(4.5) - 9], [X(15.5) + 9, Y(4.5)], [X(15.5) - 7, Y(4.5) + 9]]))
    + el('hot', box(X(0), Y(12.5) - 4, X(0) + 9, Y(12.5) + 4, 1.5)) + g('swap', el('br', bars(X(2), X(31), Y(12.5), 13, music(X(2), X(31), 10), 41)))),
  // A keyboard, an octave and more, the key played lit; over it the sound it makes, each note struck and dying away
  'midi-to-mp3': () => draw('s', ({ X, Y }) => {
    const on = [[X(0), 1], [X(4), .6], [X(8), .85], [X(12), .5], [X(17), 1], [X(21), .7], [X(26), .9]]
    const env = x => Math.max(...on.map(([a, v]) => x < a ? 0 : v * Math.min(1, (x - a) / 1.5) * Math.exp(-(x - a) / 15)))
    const kw = (X(31) - X(0)) / 14, white = k => box(X(0) + k * kw + .6, Y(9), X(0) + (k + 1) * kw - .6, Y(15), 1), played = 2
    // the black keys: after C, D, F, G, A (in twos and threes)
    let black = ''; for (let k = 0; k < 13; k++) if ([0, 1, 3, 4, 5].includes(k % 7)) { const c = X(0) + (k + 1) * kw; black += box(c - 3.6, Y(9), c + 3.6, Y(12.6), 1) }
    return el('br g1', bars(X(0), X(31), Y(3.5), 19, env, 3)) + el('', Array.from({ length: 14 }, (_, k) => k === played ? '' : white(k)).join(''))
      + g('key', el('hot', white(played))) + el('bg', black)
  }),
  // A song heard as notes, chords and all: its peaks above, grey, a swell each chord; under them the chords found
  // (C, A minor, F, D minor), a pill each note on its semitone's row, out of a keyboard stood on end as a piano roll
  // has it (seven white keys to the octave's twelve rows), C up to A; the last found lit (wide: notes run in time)
  'audio-to-midi': () => draw('m', ({ X, Y }) => {
    const CH = [[6, 20, [0, 4, 7]], [22, 36, [0, 4, 9]], [38, 52, [0, 5, 9]], [54, 69, [2, 5, 9]]]
    const env = x => Math.max(...CH.map(([a, b], k) => (.8 + .2 * rnd(k)) * Math.min(1, Math.max(0, x - X(a)) / 1.5) * Math.exp(-Math.max(0, x - X(a)) / 40) * (1 - ease(X(b) - 3, X(b) + 1, x))))
    const foot = Y(15), mid = r => foot - C * (r + .5), wk = 12 * C / 7, keys = []
    for (let k = 0; k < 6; k++) keys.push(['g1', box(X(0), Math.max(foot - 10 * C, foot - (k + 1) * wk) + .6, X(4), foot - k * wk - .6, 1)])
    for (const r of [1, 3, 6, 8]) keys.push(['bg', box(X(0), mid(r) - 3, X(2) + 2, mid(r) + 3, 1)])
    const notes = CH.flatMap(([a, b, rs], k) => rs.map((r, m) => [k === CH.length - 1 && m === 2 ? 'pl hot' : 'pl', pills([[X(a) + 1, X(b) - 1, mid(r)]])]))
    return el('br g1', bars(X(6), X(69), Y(2), 11, env, 31, .3)) + tones(keys) + g('notes', tones(notes))
  }),
  // ANALYZE
  // Loudness, three columns in the paper's cells, as a meter stands them (the moment's, the last seconds', the
  // whole's), the whole's on the target, the target's line lit across; at the side the gain that brought it there
  // (tall: a meter stands up)
  'loudness': () => draw('t', F => {
    const { X, Y } = F, target = 12
    return g('level', el('g1', cells(F, 1, 7, 8, 41)) + el('g2', cells(F, 9, 15, 16, 41)) + el('', cells(F, 17, 23, target, 41)))
      + el('hot', box(X(0), Y(target) - 1, X(25), Y(target) + 1)) + fader(X(28), Y(1), Y(40), Y(target))
  }),
  // A spectrum in bars, falling as music's does, cut off sharp where a lossy coder stopped, the cut found lit; past
  // it, dim, what a lossless file would hold
  'lossless-check': () => draw('s', ({ X, Y }) => {
    const top = x => { const f = Math.max(150, (x - X(0)) / (X(31) - X(0)) * 22050); return Y(0) + 2 + 1.05 * (4.6 * Math.log2(f / 150) + 4 * (rnd(Math.round(x)) - .5)) }
    const cut = X(23)
    return el('br', rise(X(0), cut - 1, Y(15), top)) + el('br g2', rise(cut + 1, X(31), Y(15), top)) + g('scan', el('hot', box(cut - .9, Y(0), cut + .9, Y(15))))
  }),
  // The key and the beat found: the wheel of the twenty-four keys (majors round the outside, their relative minors
  // inside, a fifth apart from wedge to wedge), the key lit, the keys that mix with it lighter the nearer; under it
  // the bar the beat was found in, its sixteenths, the beats taller, the first the tallest (tall: two things found)
  'key-bpm': () => draw('t', ({ X, Y }) => {
    const cx = X(15.5), cy = Y(14), parts = [], d = k => Math.min(k, 12 - k)
    for (let k = 0; k < 12; k++) {
      if (k) parts.push([['', '', 'g1'][d(k)] ?? 'g2', wedge(cx, cy, 54, 84, k * 30 - 14, k * 30 + 14)])
      parts.push([['', 'g1'][d(k)] ?? 'g2', wedge(cx, cy, 24, 50, k * 30 - 14, k * 30 + 14)])
    }
    const beat = Array.from({ length: 16 }, (_, k) => [k ? k % 4 ? 'br g2' : 'br bd g1' : 'br bd', `M${n(X(.5 + 2 * k))} ${n(k ? k % 4 ? Y(37) : Y(34.5) : Y(32))}V${n(Y(41))}`])
    return tones(parts) + g('found', el('hot', wedge(cx, cy, 54, 84, -14, 14))) + tones(beat)
  }),
  // A tuner's fan, a hundredth of a semitone each way: eleven wedges, the middle lit, the needle in it
  'tuner': () => draw('s', ({ X, Y }) => {
    const cx = X(15.5), cy = Y(14), k = 11, s = 120 / k
    const fan = tones(Array.from({ length: k }, (_, i) => [['hot', 'g1'][Math.abs(i - 5)] ?? 'g2', wedge(cx, cy, 36, 78, -60 + i * s + .8, -60 + (i + 1) * s - .8)]))
    const a = 3, [tx, ty] = at(cx, cy, 84, a), [lx, ly] = at(cx, cy, 4.5, a - 90), [rx, ry] = at(cx, cy, 4.5, a + 90)
    return fan + g('needle', el('', poly([[lx, ly], [tx, ty], [rx, ry]])), el('', disc(cx, cy, 5.5)))
  }),
  // A spectrogram in bands: a tune's four notes, each a line at its pitch and its harmonics over it at whole
  // multiples, fainter up
  'spectrogram': () => draw('s', ({ X, Y }) => {
    const NOTE = [[0, 7, 2], [8, 15, 2.5], [16, 23, 5 / 3], [24, 31, 2]], parts = []
    for (const [a, b, f0] of NOTE) for (let h = 1; h * f0 <= 14.5; h++) parts.push([h === 1 ? 'pl' : h < 4 ? 'pl th g1' : 'pl th g2', pills([[X(a) + .5, X(b) - .5, Y(15) - h * f0 * C + (h === 1 ? -1.4 : 0)]], h === 1 ? 2.2 : 1)])
    return g('bands', tones(parts))
  }),
  // A speaker, its cone in rings from the surround in to the cap; beside it what the room gave back, the response
  // across the octaves: low end rolled off, a room's peak and dip, the top falling away (wide: a curve wants its
  // octaves)
  'measure': () => draw('m', ({ X, Y }) => {
    const cx = X(7.5), cy = Y(7.5)
    const db = u => -24 * (1 - ease(0, .2, u)) + 8 * hump(u, .28, .045) - 7 * hump(u, .44, .04) + 2 * Math.sin(u * 21) * (1 - u) - 20 * ease(.76, 1, u)
    const pts = []; for (let x = X(19); x <= X(69) + 1e-6; x += 1) pts.push([x, Y(6) - 1.4 * db((x - X(19)) / (X(69) - X(19)))])
    return tones([['g2', disc(cx, cy, 45)], ['g1', disc(cx, cy, 31)], ['', disc(cx, cy, 13)]]) + g('sweep', el('ln', line(pts), ' stroke-width="2"'))
  }),
  // A click sent and the same click heard back, later, weaker and smeared by the room; between them the delay found,
  // lit
  'latency': () => draw('s', ({ X, Y }) => el('br', bars(X(3), X(11), Y(6), 36, click(X(3), 7), 3, .25)) + g('echo', el('br g1', bars(X(19), X(31), Y(6), 24, click(X(19), 13), 7, .25)))
    + el('hot', box(X(3), Y(13.5) - 1, X(19), Y(13.5) + 1) + box(X(3) - 1, Y(12), X(3) + 1, Y(15)) + box(X(19) - 1, Y(12), X(19) + 1, Y(15)))),
  // Speech above, grey; under it what was said, written out as a subtitle's two lines, a word a block (as long as
  // the word), the word being said lit
  'transcribe': () => draw('s', ({ X, Y }) => {
    const words = (y, ws, lit = -1) => { const tot = ws.reduce((s, w) => s + w, 0) + 5 * (ws.length - 1); let x = X(15.5) - tot / 2; return ws.map((w, k) => { const p = [k === lit ? 'hot' : '', box(x, y, x + w, y + 8, 2)]; x += w + 5; return p }) }
    return el('br g1', bars(X(0), X(31), Y(3), 17, voice(X(0), X(31)), 13)) + g('words', tones([...words(Y(9), [22, 34, 14, 26, 38], 2), ...words(Y(12) + 1, [30, 16, 40, 22])]))
  }),
  // EDIT
  // A voice in a hiss: dots of noise in the paper's cells all over it at the start, thinning out; past them the voice
  // alone, clean, white (wide: the hiss clears along the take)
  'denoise': () => draw('m', ({ X, Y }) => {
    const env = voice(X(0), X(69)), split = X(38), specks = []
    for (let i = 0; i < 46; i++) for (let j = 0; j < 15; j++) {
      const k = i * 31 + j * 7, x = X(i) + 3, dens = 1 - ease(X(8), X(44), x)
      if (rnd(k) < dens * .55) specks.push([rnd(k + 1) < .4 ? 'g1' : 'g2', disc(x, Y(j) + 3, rnd(k + 2) < .3 ? 1.6 : 1.1)])
    }
    return el('br g2', bars(X(0), split, Y(7.5), 40, env, 17)) + g('hiss', tones(specks)) + el('br', bars(split, X(69), Y(7.5), 40, env, 17))
  }),
  // A held tone's first three harmonics wavering, each as far as its multiple (wow slow, flutter fast), set straight
  'dewow': () => draw('s', ({ X, Y }) => {
    const dev = x => (2.6 * Math.sin(2 * Math.PI * x / 62) + .9 * Math.sin(2 * Math.PI * x / 9.4)) * (1 - ease(X(14), X(18), x))
    const band = (k, cls, w) => { const pts = []; for (let x = X(0) + w / 2; x <= X(31) - w / 2 + 1e-6; x += 1) pts.push([x, Y(15 - 4 * k) - k * dev(x)]); return el(`ln ${cls}`, line(pts), ` stroke-width="${w}"`) }
    return g('wobble', band(1, '', 4), band(2, 'g1', 3), band(3, 'g2', 2.2))
  }),
  // A semitone's stair, an octave up, its steps stepping lighter; the step it is set to lit; at the side the tempo,
  // a fader
  'pitch-tempo': () => draw('s', ({ X, Y }) => {
    const set = 7, step = s => box(X(2 * s), Y(14 - s), X(2 * s + 2), Y(15))
    return tones(Array.from({ length: 12 }, (_, s) => s === set ? null : [['g2', 'g1', ''][Math.floor(s / 4)], step(s)]).filter(Boolean))
      + g('step', el('hot', step(set))) + fader(X(28.5), Y(1), Y(14), Y(7))
  }),
  // A talk with long pauses, its phrases grey; under it the same phrases closed up, white, done sooner
  'desilence': () => draw('s', ({ X, Y }) => {
    const PH = [[X(0), X(6)], [X(9), X(14)], [X(18), X(26)], [X(28), X(31)]]
    const env = phrases => x => { const p = phrases.find(([a, b]) => x >= a - 1 && x <= b + 1); return p ? ease(p[0] - 1, p[0] + 3, x) * (1 - ease(p[1] - 3, p[1] + 1, x)) * (.55 + .45 * Math.abs(Math.sin((x - p[0]) * .21 + p[0]))) : 0 }
    let x = X(0); const packed = PH.map(([a, b]) => { const p = [x, x + b - a]; x += b - a + 3; return p })
    return el('br g2', bars(X(0), X(31), Y(3.5), 17, env(PH), 19)) + g('close', el('br', bars(X(0), x - 3, Y(11.5), 17, env(packed), 61)))
  }),
  // A song with its voice taken out: each bar the song as it was, grey, and in it what is left, white; at the side
  // the two faders, the voice's down and lit, the music's up
  'vocal-remover': () => draw('s', ({ X, Y }) => {
    const band = x => .45 + .12 * Math.sin((x - X(0)) * .16) * Math.cos((x - X(0)) * .05), song = x => Math.min(1, .62 * band(x) + .62 * voice(X(0), X(22))(x))
    return el('br g2', bars(X(0), X(22), Y(7.5), 42, song, 5, .12)) + el('br', bars(X(0), X(22), Y(7.5), 30, band, 5, .12))
      + fader(X(25), Y(1), Y(14), Y(13), 'hot', 'fader') + fader(X(29), Y(1), Y(14), Y(2.5))
  }),
  // One song and the four stems it is split into, a lane each: the song above, grey; then the voice's phrases, the
  // drums' hits, the bass's notes (pills at their pitches), the rest's chords; each lane's key at its head, the one
  // heard alone lit (large: one sound into four, each its own kind)
  'stem-splitter': () => draw('l', ({ X, Y }) => {
    const x0 = X(5), x1 = X(69), lane = k => Y(14 + 8 * k)
    const hits = x => { const t = (x - x0) / C / 3, f = t - Math.floor(t); return Math.floor(t) % 2 ? .5 * Math.exp(-f / .12) : Math.exp(-f / .18) }
    const BASS = [[5, 13, 2], [14, 18, 0], [19, 27, 3], [28, 32, 1], [33, 41, 2], [42, 46, 0], [47, 55, 4], [56, 60, 2], [61, 69, 0]]
    const swell = x => Math.max(...[[5, 21], [22, 37], [38, 53], [54, 69]].map(([a, b]) => ease(X(a), X(a) + 8, x) * (1 - ease(X(b) - 10, X(b), x)) * (.7 + .3 * Math.cos((x - X(a)) * .08))))
    const song = x => Math.min(1, .5 * voice(x0, x1)(x) + .35 * hits(x) + .35 * swell(x) + .15)
    return el('br g2', bars(x0, x1, Y(4), 22, song, 2)) + g('lane',
      el('br', bars(x0, x1, lane(0), 18, voice(x0, x1), 3)),
      el('br', bars(x0, x1, lane(1), 18, hits, 9, .2)),
      el('pl wd', pills(BASS.map(([a, b, p]) => [X(a) + 1, X(b) - 1, lane(2) + 9 - p * 4.5]), 2.5)),
      el('br g1', bars(x0, x1, lane(3), 18, swell, 29)))
      + tones([0, 1, 2, 3].map(k => [k === 1 ? 'hot' : 'g2', box(X(0), lane(k) - 5, X(0) + 14, lane(k) + 5, 1.5)]))
  }),
  // Speech's melody: its pitch through the phrase, falling as speech falls, a syllable a disc on it; one syllable
  // pulled up a step, lit, where it was left dim
  'prosody': () => draw('s', ({ X, Y }) => {
    const xs = [3, 7, 11, 14, 18, 22, 27].map(X), lift = 5, up = 14
    const base = x => Y(8) - 16 * hump(x, X(7), 18) - 8 * hump(x, X(18), 16) + .14 * (x - X(0))
    const f = x => base(x) - up * hump(x, xs[lift], 10)
    const pts = []; for (let x = X(1); x <= X(30) + 1e-6; x += 1) pts.push([x, f(x)])
    return el('g2', disc(xs[lift], base(xs[lift]), 4.4)) + el('ln', line(pts), ' stroke-width="2.4"')
      + el('', xs.filter((_, k) => k !== lift).map(x => disc(x, f(x), 4.4)).join('')) + g('drag', el('hot', disc(xs[lift], f(xs[lift]), 5.4)))
  }),
  // MAKE
  // A bar of four beats, a disc each, the one sounding lit; under them its eighths, the beats' own white (wide: a bar
  // runs in time)
  'metronome': () => draw('m', ({ X, Y }) => {
    const beat = k => X(8 + 17 * k)
    return el('g2', [1, 2, 3].map(k => disc(beat(k), Y(5.5), 30)).join('')) + g('beat', el('hot', disc(beat(0), Y(5.5), 30)))
      + tones(Array.from({ length: 8 }, (_, k) => [k % 2 ? 'g2' : '', disc(X(8 + 8.5 * k), Y(13.5), k % 2 ? 2 : 3.2)]))
  }),
  // A take written as it comes in, up to the head; the record key, red
  'recorder': () => draw('s', ({ X, Y }) => el('br', bars(X(0), X(19), Y(7.5), 40, voice(X(0), X(19) + 40), 7)) + g('head', el('', box(X(19) - .8, Y(0), X(19) + .8, Y(15))))
    + el('g2', disc(X(26.5), Y(7.5), 17)) + el('rec', disc(X(26.5), Y(7.5), 11))),
  // A pure tone: its samples, a bar each from the axis to the sine; the dial that sets its pitch, its notch lit, its
  // scale round it (wide: a wave wants its periods)
  'tone-generator': () => draw('m', ({ X, Y }) => {
    const cx = X(7), cy = Y(7.5), a0 = X(17)
    return el('g2', Array.from({ length: 11 }, (_, k) => disc(...at(cx, cy, 40, -135 + k * 27), 1.6)).join('') + disc(cx, cy, 32))
      + g('dial', el('hot', poly([at(cx, cy, 9, 35), at(cx, cy, 28, 37), at(cx, cy, 28, 49), at(cx, cy, 9, 51)])))
      + el('br', rise(a0, X(69), cy, x => cy - 38 * Math.sin(2 * Math.PI * (x - a0) / 104)))
  }),
}

export default Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()]))

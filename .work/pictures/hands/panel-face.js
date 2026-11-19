// The set "panel" as instrument faces with a screen set into each (home/pictures/panel.js as it stood 16 Nov 19:57,
// copied whole, its default export the pictures by slug as the workshop reads them; with panel-face.css, panel.css then)
// The tools' pictures, "panel": each tool an instrument's face (the hand the owner chose, 16 Nov, after a designer's
// sheet of instrument panels and parts: a face, a screen set into it ruled as squared paper, few large flat shapes in
// white and stepped greys; its drafts and the snapshots of each time are the workshop's, .work/pictures/hands/).
//
// The system, held by every tile:
//   lattice  a cell is 6 units, the squared paper's pitch; a tile spans whole tracks of the sheet (a track 16 cells
//            across and 10 down, a gap 3 cells, so the paper runs on across the gaps): s 2 × 2 tracks, m 4 × 2 (wide),
//            t 2 × 4 (tall), l 4 × 4. Its face is its tracks less the 4 cells under it, left to the tool's name (the
//            page's words, under the tile): s 35 × 19 cells, m 73 × 19, t 35 × 45, l 73 × 45
//   face     a step lighter than the page's dark (panel.css); the screen set into it 2 cells in from each edge, darker,
//            the paper ruled on it alone; where the tool has controls the screen gives them a band of the face, whole
//            cells, at its right, its left or its foot, the controls 2 cells from the face's edge too
//   figure   1 cell in from the screen's edges (the field, X and Y below); large: it fills its field, so a larger tile
//            is more instrument, not more paper
//   strokes  three weights and no others: the paper's hairline (1 px at any size); a line that is read, 2 units (a
//            cursor, a cut, the target, a bracket, a glyph); a line that is the subject, 4 units (a response, a
//            contour, a harmonic)
//   parts    each one size wherever it stands: a key 4 × 1.5 cells; a tag 1.5 × 1.5; a fader, its slot 3 units wide
//            the field's height, its block 3 × 1.5 cells; the dial, a disc of 27 units, its scale's dots at 33, its
//            notch; a dot 4.5 units; a beat's disc 15; the record key, its ring 18 and its red 12; a wave, filled, a
//            peak each 1.6 units; a block whole cells
//   inks     white and three greys stepped down to the screen (.g1, .g2, .g3; on the face the controls in .g2); the
//            cyan (.hot) once at most, on what is switched on or set; red (.rec) on the recorder's key alone
// No word, letter or figure: the tool's name is the page's. True where there is a truth (a spectrum falls, harmonics
// stand at whole multiples, black keys come in twos and threes), computed here. What could move has a class of its own
// (panel.css lists them); nothing moves yet. A tool's picture is found by its slug: where it stands on the home is its
// shelf's sheet's order, not the order here
export const lattice = { cell: 6, track: [16, 10], gap: 3, name: 4 }
const C = lattice.cell, [TW, TH] = lattice.track, TG = lattice.gap
const SPAN = { s: [2, 2], m: [4, 2], t: [2, 4], l: [4, 4] }
const MARGIN = 2, PAD = 1, READ = 2, DOT = 4.5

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
// a path of one tone (the white where none is named; .ln a line that is the subject, .dk the screen's own colour cut
// out of what lies on it); a group, what could move
const el = (cls, d, more = '') => d ? `<path${cls ? ` class="${cls}"` : ''}${more} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
// paths of several tones at once: [[class, d], …], each class one path, in the order first named
const tones = parts => { const by = new Map(); for (const [c, d] of parts) if (c != null) by.set(c, (by.get(c) ?? '') + d); return [...by].map(([c, d]) => el(c, d)).join('') }

// A tile of a size, the screen giving its controls a band of the face (right, left, foot: whole cells): its face in
// cells (W × H), the screen (s), the field 1 cell in from it (X(i), Y(j) in units, i 0…ni, j 0…nj), and each band's
// middle in units (zr, zl, zb)
const tile = (size, { right = 0, left = 0, foot = 0 } = {}) => {
  const [a, b] = SPAN[size], W = a * TW + (a - 1) * TG, H = b * TH + (b - 1) * TG - lattice.name
  const s = { x0: MARGIN + left, y0: MARGIN, x1: W - MARGIN - right, y1: H - MARGIN - foot }
  return { size, span: [a, b], W, H, s, ni: s.x1 - s.x0 - 2 * PAD, nj: s.y1 - s.y0 - 2 * PAD, X: i => (s.x0 + PAD + i) * C, Y: j => (s.y0 + PAD + j) * C,
    zr: (s.x1 + W - MARGIN) / 2 * C, zl: (MARGIN + s.x0) / 2 * C, zb: (s.y1 + H - MARGIN) / 2 * C }
}
// the screen and its paper: a line each cell inside it
const screen = ({ s }) => {
  let d = ''
  for (let i = s.x0 + 1; i < s.x1; i++) d += `M${i * C} ${s.y0 * C}V${s.y1 * C}`
  for (let j = s.y0 + 1; j < s.y1; j++) d += `M${s.x0 * C} ${j * C}H${s.x1 * C}`
  return el('sc', box(s.x0 * C, s.y0 * C, s.x1 * C, s.y1 * C)) + el('gd', d)
}
// a picture of a size: its box, its span on the sheet and its SVG
const draw = (size, bands, f) => { const F = tile(size, bands); return { viewBox: `0 0 ${F.W * C} ${F.H * C}`, span: F.span, svg: screen(F) + f(F) } }

// THE PARTS, each one size wherever it stands
// a key, 4 × 1.5 cells, at its top left; a row of them a cell apart: [x0, x1] each
const key = (x, y) => box(x, y, x + 4 * C, y + 1.5 * C, 1.5)
const keys = (x, y, k) => Array.from({ length: k }, (_, i) => key(x + i * 5 * C, y))
// a tag, 1.5 × 1.5 cells, its left edge at x, its middle at y
const tag = (x, y) => box(x, y - .75 * C, x + 1.5 * C, y + .75 * C, 1.5)
// a fader: its slot (3 units wide, from y0 to y1) and its block (3 × 1.5 cells) at y
const fader = (x, y0, y1, y, tone = '', cls = '') => { const b = el(tone, box(x - 1.5 * C, y - .75 * C, x + 1.5 * C, y + .75 * C, 1)); return el('g2', box(x - 1.5, y0, x + 1.5, y1, 1.5)) + (cls ? g(cls, b) : b) }
// the dial: its scale's dots, its disc, its notch at a degrees (a tone of its own)
const dial = (cx, cy, a, tone = '') => el('g2', Array.from({ length: 11 }, (_, k) => disc(...at(cx, cy, 33, -135 + k * 27), 1.6)).join('') + disc(cx, cy, 27))
  + g('dial', el(tone, poly([at(cx, cy, 8, a - 7), at(cx, cy, 24, a - 5), at(cx, cy, 24, a + 5), at(cx, cy, 8, a + 7)])))
// a dot, 4.5 units; a beat's disc, 15; the record key, its ring 18 and its red 12
const dot = (x, y) => disc(x, y, DOT)
const button = (cx, cy) => el('g2', disc(cx, cy, 18)) + el('rec', disc(cx, cy, 12))
// a line that is read, 2 units: across (y) or down (x)
const across = (x0, x1, y) => box(x0, y - READ / 2, x1, y + READ / 2)
const down = (x, y0, y1) => box(x - READ / 2, y0, x + READ / 2, y1)

// A sound as a waveform is drawn: over each step of x its highest and lowest sample, about the line cy; env(x) the
// sound's envelope (0…1), the grain each step's own, read off its place, so two pieces of one sound meet; silence a
// line 1.1 units thick
const STEP = 1.6
const wave = (x0, x1, cy, h, env, seed = 0, grain = .38) => {
  const top = [], bot = [], a = (e, i) => Math.max(.55, h * e * (1 - grain + grain * rnd(i)))
  for (let k = Math.ceil(x0 / STEP); k <= Math.floor(x1 / STEP); k++) {
    const x = k * STEP, e = env(x)
    top.push([x, cy - a(e, seed + k)]); bot.push([x, cy + a(e, seed + k + 7919)])
  }
  return poly([...top, ...bot.reverse()])
}
// a voice: syllables, each [where 0…1, how long, how loud]
const SAID = [[.05, .03, .7], [.13, .04, 1], [.21, .028, .55], [.35, .045, .9], [.44, .03, .7], [.52, .035, .45], [.67, .04, 1], [.76, .035, .8], [.9, .05, .6]]
const voice = (x0, x1, said = SAID) => x => { const u = (x - x0) / (x1 - x0); return Math.min(1, said.reduce((s, [a, w, v]) => s + v * hump(u, a, w), 0)) }
// music: a bed, and a beat struck each 1/beats of the span, the bar's first the loudest, each dying away
const music = (x0, x1, beats = 8) => x => {
  const t = (x - x0) / (x1 - x0) * beats, b = Math.floor(t), f = t - b
  return Math.min(1, .3 + .08 * Math.sin(t * 2.1) + (b % 4 === 0 ? .62 : b % 2 ? .3 : .45) * Math.exp(-f / .22))
}
// a click and its ringing, from a; notes struck, each [where, how loud], dying away over len
const click = (a, len) => x => x < a ? 0 : Math.min(1, (x - a) / .8) * Math.exp(-(x - a) / len)
const struck = (on, len) => x => Math.max(...on.map(([a, v]) => x < a ? 0 : v * Math.min(1, (x - a) / 1.2) * Math.exp(-(x - a) / len)))

const D = {
  // CONVERT
  // One sound in two forms: as it came, its peaks, white; past the gap the same swells set in the paper's own cells,
  // a column a cell, grey. Under the screen the formats it writes, thirteen keys, the one chosen lit (l: the most
  // formats of any tool, read and written)
  'convert-audio': () => draw('l', { foot: 5 }, ({ X, Y, W, zb }) => {
    const cy = Y(17), h = 96, env = x => { const u = (x - X(0)) / (X(67) - X(0)); return .2 + .8 * Math.min(1, hump(u, .1, .09) + .7 * hump(u, .33, .09) + .95 * hump(u, .62, .1) + .6 * hump(u, .88, .08)) }
    let cols = ''
    for (let i = 35; i < 67; i++) { const k = Math.max(1, Math.round(h * .82 * env(X(i) + C / 2) / C)); for (let j = -k; j < k; j++) cols += box(X(i) + .6, cy + j * C + .6, X(i + 1) - .6, cy + (j + 1) * C - .6) }
    const x0 = (W * C - (13 * 5 - 1) * C) / 2
    return g('flow', el('', wave(X(0), X(32), cy, h, env, 11))) + el('g1', cols) + tones(keys(x0, zb - .75 * C, 13).map((d, i) => [i === 2 ? 'hot' : 'g2', d]))
  }),
  // A film, its holes and its frames, grey; the sound drawn out of it under it, white (t: the film over its sound)
  'extract-audio': () => draw('t', {}, ({ X, Y }) => {
    let holes = ''
    for (let i = 0; i < 29; i += 2) holes += box(X(i) + 1.5, Y(0) + 1.5, X(i + 1) - 1.5, Y(1) - 1.5) + box(X(i) + 1.5, Y(11) + 1.5, X(i + 1) - 1.5, Y(12) - 1.5)
    const frames = [1.5, 10.5, 19.5].map(a => box(X(a), Y(2), X(a + 8), Y(10), 1)).join('')
    return el('g2', box(X(0), Y(0), X(29), Y(12))) + el('dk', holes) + el('g3', frames) + g('drop', el('', wave(X(0), X(29), Y(27), 66, voice(X(0), X(29)), 23)))
  }),
  // A screen kept whole, the play sign on it; under it its two sound tracks, each its tag: the one it had dim, the
  // one it takes white, its tag lit (t: the picture over its sound)
  'video-audio': () => draw('t', {}, ({ X, Y }) => el('g2', box(X(0), Y(0), X(29), Y(16), 2)) + el('dk', poly([[X(13), Y(6)], [X(17), Y(8)], [X(13), Y(10)]]))
    + el('g3', tag(X(0), Y(23.5)) + wave(X(3), X(29), Y(23.5), 24, voice(X(3), X(29)), 5, .25))
    + el('hot', tag(X(0), Y(33.5))) + g('swap', el('', wave(X(3), X(29), Y(33.5), 28, music(X(3), X(29), 10), 41, .25)))),
  // A keyboard, three octaves, the key played lit; over it the sound it makes, each note struck and dying away
  // (m: the keyboard's length)
  'midi-to-mp3': () => draw('m', {}, ({ X, Y }) => {
    const kw = (X(67) - X(0)) / 21, white = k => box(X(0) + k * kw + .6, Y(7), X(0) + (k + 1) * kw - .6, Y(13), 1), played = 9
    // the black keys: after C, D, F, G, A (in twos and threes)
    let black = ''; for (let k = 0; k < 20; k++) if ([0, 1, 3, 4, 5].includes(k % 7)) { const c = X(0) + (k + 1) * kw; black += box(c - 3.9, Y(7), c + 3.9, Y(10.6), 1) }
    const on = Array.from({ length: 12 }, (_, i) => [X(0) + i * 5.5 * C, [1, .55, .8, .5][i % 4]])
    return el('g1', wave(X(0), X(67), Y(3), 16, struck(on, 15), 3)) + el('', Array.from({ length: 21 }, (_, k) => k === played ? '' : white(k)).join(''))
      + g('key', el('hot', white(played))) + el('dk', black)
  }),
  // A sound heard as notes, chords and all: the sound, grey, at the left; at the right the chords found (C, A minor,
  // F, G), each note a block on its semitone's row of the paper, out of a keyboard stood on end as a piano roll has
  // it (seven white keys to the octave's twelve rows); the last found lit (m: the sound beside its notes)
  'audio-to-midi': () => draw('m', {}, ({ X, Y }) => {
    const CH = [[31, 39, [0, 4, 7]], [40, 48, [0, 4, 9]], [49, 57, [0, 5, 9]], [58, 67, [2, 7, 11]]]
    const env = x => Math.max(...[0, 6, 12, 18].map((a, k) => (.8 + .2 * rnd(k)) * Math.min(1, Math.max(0, x - X(a)) / 1.5) * Math.exp(-Math.max(0, x - X(a)) / 30)))
    const foot = Y(13), row = r => foot - C * (r + 1), wk = 12 * C / 7, keys = []
    for (let k = 0; k < 8; k++) keys.push(['g1', box(X(25), Math.max(Y(0), foot - (k + 1) * wk) + .6, X(29), foot - k * wk - .6, 1)])
    for (const r of [1, 3, 6, 8, 10]) keys.push(['dk', box(X(25), row(r) + .3, X(27.5), row(r) + C - .3, 1)])
    const notes = CH.flatMap(([a, b, rs], k) => rs.map((r, m) => [k === CH.length - 1 && m === 2 ? 'hot' : '', box(X(a) + .6, row(r) + .6, X(b) - .6, row(r) + C - .6, 1)]))
    return el('g1', wave(X(0), X(22), Y(6.5), 36, env, 31)) + tones(keys) + g('notes', tones(notes))
  }),
  // ANALYZE
  // Loudness, three columns as a meter stands them (the moment's, the last seconds', the whole's), the whole's on the
  // target, the target's line lit across; at the side the gain that brought it there (t: a meter stands up)
  'loudness': () => draw('t', { right: 6 }, ({ X, Y, zr }) => g('level', tones([['g1', box(X(0), Y(6), X(7), Y(39))], ['g2', box(X(8), Y(15), X(15), Y(39))], ['', box(X(16), Y(10), X(23), Y(39))]]))
    + el('hot', across(X(0), X(23), Y(10))) + fader(zr, Y(0), Y(39), Y(10))),
  // A spectrum, falling as music's does, cut off sharp where a lossy coder stopped, the cut found lit; past it, dim,
  // what a lossless file would hold
  'lossless-check': () => draw('s', {}, ({ X, Y }) => {
    const y = x => { const f = Math.max(120, (x - X(0)) / (X(29) - X(0)) * 22050); return Y(0) + 3 + .9 * (4.6 * Math.log2(f / 120) + 3.5 * (rnd(Math.round(x / STEP)) - .5) + 2 * Math.sin(x * .7)) }
    const top = []; for (let x = X(0); x <= X(29) + 1e-6; x += STEP / 2) top.push([Math.min(x, X(29)), y(x)])
    const cut = X(21), yc = y(cut)
    return el('g1', poly([[X(0), Y(13)], ...top.filter(([x]) => x < cut), [cut, yc], [cut, Y(13)]]))
      + el('g3', poly([[cut, Y(13)], [cut, yc], ...top.filter(([x]) => x > cut), [X(29), Y(13)]])) + g('scan', el('hot', down(cut, Y(0), Y(13))))
  }),
  // The key and the beat found: the wheel of the twenty-four keys (majors round the outside, their relative minors
  // inside, a fifth apart from wedge to wedge), the key lit, the keys that mix with it lighter the nearer; under it the
  // bar the beat was found in, its eighths, the beats taller, the first the tallest (t: two things found)
  'key-bpm': () => draw('t', {}, ({ X, Y }) => {
    const cx = X(14.5), cy = Y(14), parts = [], d = k => Math.min(k, 12 - k)
    for (let k = 0; k < 12; k++) {
      if (k) parts.push([['', '', 'g1', 'g2'][d(k)] ?? 'g3', wedge(cx, cy, 54, 84, k * 30 - 14, k * 30 + 14)])
      parts.push([['', 'g1', 'g2'][d(k)] ?? 'g3', wedge(cx, cy, 24, 50, k * 30 - 14, k * 30 + 14)])
    }
    const beat = Array.from({ length: 8 }, (_, k) => [k ? k % 2 ? 'g2' : 'g1' : '', box(X(4 * k), k ? k % 2 ? Y(35) : Y(32) : Y(30), X(4 * k + 1), Y(39))])
    return tones(parts) + g('found', el('hot', wedge(cx, cy, 54, 84, -14, 14))) + tones(beat)
  }),
  // A tuner's fan, a hundredth of a semitone each way: eleven wedges, the middle lit, the needle in it
  'tuner': () => draw('s', {}, ({ X, Y }) => {
    const cx = X(14.5), cy = Y(13), k = 11, s = 120 / k
    const fan = tones(Array.from({ length: k }, (_, i) => [['hot', 'g1', 'g2'][Math.abs(i - 5)] ?? 'g3', wedge(cx, cy, 32, 78, -60 + i * s + .8, -60 + (i + 1) * s - .8)]))
    const a = 3, [tx, ty] = at(cx, cy, 78, a), [lx, ly] = at(cx, cy, 3, a - 90), [rx, ry] = at(cx, cy, 3, a + 90)
    return fan + g('needle', el('', poly([[lx, ly], [tx, ty], [rx, ry]])), el('', dot(cx, cy)))
  }),
  // A spectrogram, a cell of the paper each moment and band, as loud as it is light: a tune's four notes, each its
  // harmonics at whole multiples of its pitch, a band of cells each, weaker up; a breath between two notes
  'spectrogram': () => draw('s', {}, ({ X, Y }) => {
    const NOTE = [[0, 7, 2], [7, 14, 3], [15, 22, 2.5], [22, 29, 2]], parts = [], LV = ['g3', 'g2', 'g1', '']
    for (const [a, b, f0] of NOTE) for (let h = 1; h * f0 <= 13; h++) {
      const j = 13 - Math.round(h * f0), lv = Math.max(0, 3 - Math.floor((h - 1) * 3 / 4))
      for (let i = a; i < b; i++) parts.push([LV[i === a || i === b - 1 ? Math.max(0, lv - 1) : lv], box(X(i) + .6, Y(j) + .6, X(i + 1) - .6, Y(j + 1) - .6)])
    }
    return g('cells', tones(parts))
  }),
  // A speaker, its cone in rings from the surround in to the cap; beside it what the room gave back, the response
  // across the octaves (low end rolled off, a room's peak and dip, the top falling away), and the room's ring dying
  // away (m: the source, its response, its decay)
  'measure': () => draw('m', {}, ({ X, Y }) => {
    const cx = X(6.5), cy = Y(6.5), x0 = X(16), x1 = X(46)
    const db = u => -24 * (1 - ease(0, .2, u)) + 8 * hump(u, .28, .045) - 7 * hump(u, .44, .04) + 2 * Math.sin(u * 21) * (1 - u) - 20 * ease(.76, 1, u)
    const pts = []; for (let x = x0; x <= x1 + 1e-6; x += 1) pts.push([x, Y(5) - 1.4 * db((x - x0) / (x1 - x0))])
    return tones([['g3', disc(cx, cy, 39)], ['g2', disc(cx, cy, 29)], ['g1', disc(cx, cy, 19)], ['', disc(cx, cy, 9)]])
      + g('sweep', el('ln', line(pts))) + el('g2', wave(X(50), X(67), Y(6.5), 36, click(X(50), 24), 13))
  }),
  // A click sent and the same click heard back, later, weaker and smeared by the room; between them the delay found,
  // lit
  'latency': () => draw('s', {}, ({ X, Y }) => el('', wave(X(1), X(11), Y(5.5), 34, click(X(1), 7), 3)) + g('echo', el('g1', wave(X(15), X(29), Y(5.5), 24, click(X(15), 12), 7)))
    + el('hot', across(X(1), X(15), Y(11.5)) + down(X(1), Y(10), Y(13)) + down(X(15), Y(10), Y(13)))),
  // Speech above, grey; under it what was said, written out as a subtitle's two lines, a word a block (as long as
  // the word), the word being said lit (m: speech and its lines)
  'transcribe': () => draw('m', {}, ({ X, Y }) => {
    const words = (y, ws, lit = -1) => { const tot = ws.reduce((s, w) => s + w, 0) + ws.length - 1; let x = 33.5 - tot / 2; return ws.map((w, k) => { const p = [k === lit ? 'hot' : '', box(X(x), y, X(x + w), y + 1.5 * C, 2)]; x += w + 1; return p }) }
    return el('g1', wave(X(0), X(67), Y(3), 18, voice(X(0), X(67)), 13)) + g('words', tones([...words(Y(7.5), [4, 6, 3, 5, 7, 4], 2), ...words(Y(10.5), [5, 3, 7, 4, 6])]))
  }),
  // EDIT
  // A voice in a hiss: specks over all of it at the start, thinning out; past them the voice alone, clean and white
  // (m: the hiss clears along the take)
  'denoise': () => draw('m', {}, ({ X, Y }) => {
    const env = voice(X(0), X(67)), split = X(38), specks = [], lv = ['g1', 'g2', 'g3']
    for (let x = X(0) + 1; x < X(42); x += 4) for (let y = Y(0) + 1; y < Y(13) - 4; y += 4) {
      const k = Math.round(x * 7 + y * 131), dens = 1 - ease(X(6), X(40), x)
      if (rnd(k) < dens * .85) { const s = 1.4 + 1.1 * rnd(k + 3), px = x + 2 * rnd(k + 5), py = y + 2 * rnd(k + 9); specks.push([lv[Math.floor(rnd(k + 1) * 3)], box(px, py, px + s, py + s)]) }
    }
    return el('g2', wave(X(0), split, Y(6.5), 36, env, 17)) + g('hiss', tones(specks)) + el('', wave(split, X(67), Y(6.5), 36, env, 17))
  }),
  // A held tone's first three harmonics wavering, each as far as its multiple (wow slow, flutter fast), set straight
  'dewow': () => draw('s', {}, ({ X, Y }) => {
    const dev = x => (2.4 * Math.sin(2 * Math.PI * x / 62) + .8 * Math.sin(2 * Math.PI * x / 9.4)) * (1 - ease(X(13), X(16), x))
    const band = (k, cls) => { const pts = []; for (let x = X(0) + 2; x <= X(29) - 2 + 1e-6; x += 1) pts.push([x, Y(15 - 4 * k) - k * dev(x)]); return el(`ln${cls ? ` ${cls}` : ''}`, line(pts)) }
    return g('wobble', band(1, ''), band(2, 'g1'), band(3, 'g2'))
  }),
  // A semitone's stair, an octave up, its steps stepping lighter, the step it is set to lit; at the side the tempo, a
  // fader (t: a stair climbs)
  'pitch-tempo': () => draw('t', { right: 5 }, ({ X, Y, zr }) => {
    const set = 7, step = s => box(X(2 * s), Y(39 - 3 * (s + 1)), X(2 * s + 2), Y(39))
    return tones(Array.from({ length: 12 }, (_, s) => s === set ? [null] : [['g3', 'g2', 'g1', ''][Math.floor(s / 3)], step(s)])) + g('step', el('hot', step(set))) + fader(zr, Y(0), Y(39), Y(16))
  }),
  // A talk with long pauses, its phrases grey; under it the same phrases closed up, white, done sooner
  'desilence': () => draw('s', {}, ({ X, Y }) => {
    const PH = [[X(0), X(6)], [X(9), X(14)], [X(18), X(25)], [X(28), X(29)]]
    const env = phrases => x => { const p = phrases.find(([a, b]) => x >= a - 1 && x <= b + 1); return p ? ease(p[0] - 1, p[0] + 2, x) * (1 - ease(p[1] - 3, p[1] + 1, x)) * (.55 + .45 * Math.abs(Math.sin((x - p[0]) * .21 + p[0]))) : 0 }
    let x = X(0); const packed = PH.map(([a, b]) => { const p = [x, x + b - a]; x += b - a + 3; return p })
    return el('g2', wave(X(0), X(29), Y(3), 15, env(PH), 19)) + g('close', el('', wave(X(0), x - 3, Y(10), 15, env(packed), 61)))
  }),
  // A song with its voice taken out: what is left, white, inside the song as it was, grey; at the side the two
  // faders, the voice's down and lit, the music's up
  'vocal-remover': () => draw('s', { right: 8 }, ({ X, Y, ni, s }) => {
    const band = x => .5 + .12 * Math.sin((x - X(0)) * .16) * Math.cos((x - X(0)) * .05), song = x => Math.min(1, .62 * band(x) + .62 * voice(X(0), X(ni))(x))
    return el('g3', wave(X(0), X(ni), Y(6.5), 38, song, 5, .14)) + el('', wave(X(0), X(ni), Y(6.5), 24, band, 5, .14))
      + fader((s.x1 + 2) * C, Y(0), Y(13), Y(12), 'hot', 'fader') + fader((s.x1 + 6) * C, Y(0), Y(13), Y(1.5))
  }),
  // One song and the four stems it is split into, a lane each: the song above, grey; then the voice's phrases, the
  // drums' hits, the bass's notes (blocks at their pitches), the rest's chords; each lane's tag at its head, the one
  // heard alone lit (l: one sound into four, each its own kind)
  'stem-splitter': () => draw('l', {}, ({ X, Y }) => {
    const x0 = X(4), x1 = X(67), lane = k => Y(12 + 8 * k)
    const hits = x => { const t = (x - x0) / C / 3, f = t - Math.floor(t); return Math.floor(t) % 2 ? .5 * Math.exp(-f / .12) : Math.exp(-f / .18) }
    const BASS = [[4, 12, 2], [13, 17, 0], [18, 26, 3], [27, 31, 1], [32, 40, 2], [41, 45, 0], [46, 54, 3], [55, 59, 1], [60, 67, 0]]
    const swell = x => Math.max(...[[4, 20], [21, 36], [37, 52], [53, 67]].map(([a, b]) => ease(X(a), X(a) + 8, x) * (1 - ease(X(b) - 10, X(b), x)) * (.7 + .3 * Math.cos((x - X(a)) * .08))))
    const song = x => Math.min(1, .5 * voice(x0, x1)(x) + .35 * hits(x) + .35 * swell(x) + .15)
    return el('g1', wave(x0, x1, Y(3.5), 20, song, 2)) + g('lane',
      el('', wave(x0, x1, lane(0), 16, voice(x0, x1), 3)),
      el('', wave(x0, x1, lane(1), 16, hits, 9, .2)),
      el('', BASS.map(([a, b, p]) => box(X(a) + .6, lane(2) + (1 - p) * C + .6, X(b) - .6, lane(2) + (2 - p) * C - .6, 1)).join('')),
      el('g2', wave(x0, x1, lane(3), 16, swell, 29)))
      + tones([0, 1, 2, 3].map(k => [k === 1 ? 'hot' : 'g2', tag(X(0), lane(k))]))
  }),
  // Speech's melody: its pitch through the phrase, falling as speech falls, a syllable a dot on it; one syllable
  // pulled up, lit, where it was left dim
  'prosody': () => draw('s', {}, ({ X, Y }) => {
    const xs = [2, 6, 10, 14, 18, 22, 26].map(X), lift = 5, up = 24
    const base = x => Y(8.5) - 22 * hump(x, X(6), 20) - 10 * hump(x, X(17), 16) + .12 * (x - X(0))
    const f = x => base(x) - up * hump(x, xs[lift], 10)
    const pts = []; for (let x = X(0); x <= X(29) + 1e-6; x += 1) pts.push([x, f(x)])
    return el('g3', dot(xs[lift], base(xs[lift]))) + el('ln', line(pts)) + el('', xs.filter((_, k) => k !== lift).map(x => dot(x, f(x))).join('')) + g('drag', el('hot', dot(xs[lift], f(xs[lift]))))
  }),
  // MAKE
  // A pure tone: one sine, its lobes filled, the screen's width; at its left on the face the dial that sets its
  // pitch, under it what it plays, a key each, a glyph on each (sine, lit; square, sawtooth, triangle; noise; a
  // sweep), and its level, a fader down the band's side (l: the tone and all that shapes it)
  'tone-generator': () => draw('l', { left: 20 }, ({ X, Y, ni, nj }) => {
    const cy = Y(nj / 2), pts = []
    for (let x = X(0); x <= X(ni) + 1e-6; x += 1) pts.push([x, cy - 90 * Math.sin(2 * Math.PI * (x - X(0)) / (X(ni) - X(0)) * 2.5)])
    // the keys, two by two under the dial, their glyphs cut out of them
    const kx = [3.5 * C, 8.5 * C], ky = [24 * C, 27 * C, 30 * C], glyph = (x, y, k) => {
      const w = 3 * C, h = 1.5 * C - 3, x0 = x + C / 2, y0 = y + 1.5, ym = y + .75 * C, along = (m, f) => line(Array.from({ length: m + 1 }, (_, i) => [x0 + w * i / m, ym - h / 2 * f(i / m, i)]))
      return [() => along(12, u => Math.sin(2 * Math.PI * u)), () => line([[x0, ym], [x0, y0], [x0 + w / 2, y0], [x0 + w / 2, y0 + h], [x0 + w, y0 + h], [x0 + w, ym]]),
        () => line([[x0, y0 + h], [x0 + w, y0], [x0 + w, y0 + h]]), () => line([[x0, ym], [x0 + w / 4, y0], [x0 + w * 3 / 4, y0 + h], [x0 + w, ym]]),
        () => along(8, (u, i) => i % 2 ? -.9 + .5 * rnd(i) : .9 - .5 * rnd(i + 3)), () => along(24, u => Math.sin(2 * Math.PI * (u + 2.5 * u * u)))][k]()
    }
    const at6 = ky.flatMap(y => kx.map(x => [x, y]))
    return el('', poly([[X(0), cy], ...pts, [X(ni), cy]])) + dial(8 * C, 14 * C, 40) + fader(16.5 * C, 6 * C, 39 * C, 16 * C)
      + tones(at6.map(([x, y], k) => [k ? 'g2' : 'hot', key(x, y)])) + el('lk', at6.map(([x, y], k) => glyph(x, y, k)).join(''))
  }),
  // A bar of four beats, a disc each, the one sounding lit; under them its eighths, a dot each, the beats' own white
  'metronome': () => draw('s', {}, ({ X, Y }) => el('g2', [1, 2, 3].map(k => disc(X(2.5 + 22 / 3 * k), Y(4.5), 15)).join('')) + g('beat', el('hot', disc(X(2.5), Y(4.5), 15)))
    + tones(Array.from({ length: 8 }, (_, k) => [k % 2 ? 'g2' : '', dot(X(2.5 + 11 / 3 * k), Y(11))]))),
  // A take written as it comes in, up to the pen; at the side the record key, red
  'recorder': () => draw('s', { right: 6 }, ({ X, Y, zr, H }) => el('', wave(X(0), X(16), Y(6.5), 38, voice(X(0), X(16) + 40), 7)) + g('pen', el('', down(X(16), Y(0), Y(13))))
    + button(zr, H * C / 2)),
}

export default Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()]))

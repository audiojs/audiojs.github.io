// The set "panel": each tool an instrument's face, after the two pictures the owner sent 16 Nov (twenty dark
// instrument panels, each a display ruled fine with a waveform, a spectrum or a curve on it and a few plain controls;
// a designer's sheet of parts in the same world: squared paper, solid light blocks, stepped greys, a staircase, a pie,
// rings, a fan of wedges, circles in a row, one red cursor).
// One box for all, 200 × 120 units, as the live hand's. The panel's face is the dark (panel.css); set in it a screen
// a shade darker (.sc), ruled as squared paper on one lattice, a line each 6 units from 13, 12 to 187, 108, so a
// figure is 12 units in from the edges at the nearest and the paper's pitch is the same in every picture; a picture's
// screen covers as much of the lattice as it reads on, and its controls stand on the plain face beside. On the paper
// few large flat shapes in the ink and three greys stepped down from it
// to the dark (.g1, .g2, .g3), a curve at most drawn as a line (.ln); controls plain: a disc with a notch, a slot with
// a block, a row of keys. The cyan (.hot) once in a picture at most, on what is switched on or set; red (.rec) on the
// recorder alone. No word, letter or figure: the tool's name stands beside it. True where there is a truth (a
// spectrum falls, harmonics stand at whole multiples, black keys come in twos and threes), computed here, not drawn by
// hand. What could move has a class of its own (panel.css lists them); nothing moves yet.
const W = 200, H = 120, VB = `0 0 ${W} ${H}`
// the lattice: columns 0…29, rows 0…16
const P = 6, NI = 29, NJ = 16, X = i => 13 + P * i, Y = j => 12 + P * j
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
  return `M${n(x0)} ${n(y0)}A${n(r1)} ${n(r1)} 0 ${l} 1 ${n(x1)} ${n(y1)}` + (r0 ? `L${n(x2)} ${n(y2)}A${n(r0)} ${n(r0)} 0 ${l} 0 ${n(x3)} ${n(y3)}z` : `L${n(cx)} ${n(cy)}z`)
}
// a path of one tone (the ink where none is named); a group, what could move
const el = (cls, d, more = '') => d ? `<path${cls ? ` class="${cls}"` : ''}${more} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
// paths of several tones at once: [[tone, d], …], each tone one path
const tones = parts => { const by = new Map(); for (const [c, d] of parts) by.set(c, (by.get(c) ?? '') + d); return [...by].map(([c, d]) => el(c, d)).join('') }

// the screen, a shade darker than the face, and its squared paper, over columns i0…i1 and rows j0…j1 of the lattice
const paper = (i0 = 0, j0 = 0, i1 = NI, j1 = NJ) => {
  let d = ''
  for (let i = i0; i <= i1; i++) d += `M${X(i)} ${Y(j0)}V${Y(j1)}`
  for (let j = j0; j <= j1; j++) d += `M${X(i0)} ${Y(j)}H${X(i1)}`
  return el('sc', box(X(i0), Y(j0), X(i1), Y(j1))) + el('gd', d)
}

// A sound as a waveform is drawn: over each step of x its highest and lowest sample, about the line cy; env(x) the
// sound's envelope (0…1), the grain each step's own, read off its place, so two pieces of one sound meet. Silence is
// a line 1.1 units thick (1.5 px on a wide tile)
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
// a row of k keys from x0 to x1, gap apart: [x0, x1] each
const row = (x0, x1, k, gap) => { const w = (x1 - x0 - (k - 1) * gap) / k; return Array.from({ length: k }, (_, i) => [x0 + i * (w + gap), x0 + i * (w + gap) + w]) }
// a fader: its slot at x from y0 to y1, its block at y
const fader = (x, y0, y1, y, tone = '', cls = '') => { const b = el(tone, box(x - 8, y - 4, x + 8, y + 4, 1)); return el('g3', box(x - 1.5, y0, x + 1.5, y1, 1.5)) + (cls ? g(cls, b) : b) }

const D = {
  // CONVERT
  // One sound in two forms: as it came, its peaks, white; past the gate the same swells set on the lattice, a cell
  // at a time, one stepped grey shape. Under it the formats, a row of keys, the one chosen lit
  'convert-audio': () => {
    const env = x => { const u = (x - X(0)) / (X(29) - X(0)); return .22 + .78 * Math.min(1, hump(u, .14, .1) + .75 * hump(u, .4, .1) + .9 * hump(u, .68, .1) + .6 * hump(u, .93, .08)) }
    const cy = Y(6), h = 30, top = [], bot = []
    for (let i = 15; i < NI; i++) {
      const k = Math.max(1, Math.round(h * .8 * env(X(i) + P / 2) / P))
      top.push([X(i), cy - k * P], [X(i + 1), cy - k * P]); bot.push([X(i), cy + k * P], [X(i + 1), cy + k * P])
    }
    return paper(0, 0, NI, 12) + g('flow', el('', wave(X(0), X(14), cy, h, env, 11))) + el('g1', poly([...top, ...bot.reverse()]))
      + tones(row(X(0), X(29), 6, 6).map(([a, b], i) => [i === 2 ? 'hot' : 'g3', box(a, 94, b, 102, 1.5)]))
  },
  // A film, its frames between the holes, grey; its sound drawn out under it, white
  'extract-audio': () => {
    let holes = ''
    for (let i = 0; i < NI; i += 2) holes += box(X(i) + 1.6, 21, X(i) + 4.4, 24) + box(X(i) + 1.6, 48, X(i) + 4.4, 51)
    return paper() + el('g2', box(X(0), Y(1), X(29), Y(7))) + el('dk', holes)
      + el('g3', row(X(0) + 3, X(29) - 3, 4, 4).map(([a, b]) => box(a, 28, b, 44, 1)).join(''))
      + g('drop', el('', wave(X(0), X(29), 86, 18, voice(X(0), X(29)), 23)))
  },
  // A screen kept whole, the play sign on it; under it its two sound tracks, the one it had dim, the one it takes
  // white and lit
  'video-audio': () => paper() + el('g2', box(X(0), Y(0), X(29), Y(7), 2)) + el('dk', poly([[92, 24], [109, 33], [92, 42]]))
    + el('g3', box(X(0), Y(10) - 4.5, X(0) + 10, Y(10) + 4.5, 1.5) + wave(X(3), X(29), Y(10), 8, voice(X(3), X(29)), 5, .25))
    + el('hot', box(X(0), Y(14) - 4.5, X(0) + 10, Y(14) + 4.5, 1.5)) + g('swap', el('', wave(X(3), X(29), Y(14), 9, music(X(3), X(29), 10), 41, .25))),
  // A keyboard, two octaves, the key played lit; over it the sound it makes, each note struck and dying away
  'midi-to-mp3': () => {
    const on = [[X(0), 1], [X(3), .6], [X(6), .85], [X(9), .5], [X(13), 1], [X(16), .7], [X(20), .9], [X(24), .6]]
    const env = x => Math.max(...on.map(([a, v]) => x < a ? 0 : v * Math.min(1, (x - a) / 1.2) * Math.exp(-(x - a) / 13)))
    const kw = (X(29) - X(0)) / 14, white = k => box(X(0) + k * kw + .6, 72, X(0) + (k + 1) * kw - .6, 106, 1), played = 2
    // the black keys: after C, D, F, G, A (in twos and threes)
    let black = ''; for (let k = 0; k < 14; k++) if ([0, 1, 3, 4, 5].includes(k % 7)) { const c = X(0) + (k + 1) * kw; black += box(c - 3.9, 72, c + 3.9, 93, 1) }
    return paper(0, 0, NI, 9) + el('g1', wave(X(0), X(29), 39, 24, env, 3))
      + el('', Array.from({ length: 14 }, (_, k) => k === played ? '' : white(k)).join('')) + g('key', el('hot', white(played))) + el('dk', black)
  },
  // A song heard as notes, chords and all: its peaks above, grey, a swell each chord; under them the chords found
  // (C, A minor, F, D minor), each note a block on its semitone's row of the lattice, out of a keyboard stood on end
  // as a piano roll has it (its white keys seven to the octave's twelve rows, the black on their own rows), C up to
  // A; the last found lit
  'audio-to-midi': () => {
    const CH = [[5, 11, [0, 4, 7]], [12, 17, [0, 4, 9]], [18, 23, [0, 5, 9]], [24, 29, [2, 5, 9]]]
    const env = x => Math.max(...CH.map(([a, b], k) => (.8 + .2 * rnd(k)) * Math.min(1, Math.max(0, x - X(a)) / 1.5) * Math.exp(-Math.max(0, x - X(a)) / 26) * (1 - ease(X(b) - 2, X(b) + 1, x))))
    const foot = Y(16), row = r => foot - P * (r + 1), wk = 12 * P / 7, keys = []
    for (let k = 0; k < 6; k++) keys.push(['g1', box(X(0), Math.max(row(9), foot - (k + 1) * wk) + .6, X(4), foot - k * wk - .6, 1)])
    for (const r of [1, 3, 6, 8]) keys.push(['dk', box(X(0), row(r), X(2) + 2, row(r) + P, 1)])
    const notes = CH.flatMap(([a, b, rs], k) => rs.map((r, m) => [k === CH.length - 1 && m === 2 ? 'hot' : '', box(X(a) + .6, row(r) + .6, X(b) - .6, row(r) + 5.4, 1)]))
    return paper() + el('g2', wave(X(5), X(29), Y(2.5), 14, env, 31, .3)) + tones(keys) + g('notes', tones(notes))
  },
  // ANALYZE
  // Loudness, three columns as a meter stands them (the moment's, the last seconds', the whole's), the whole's on the
  // target, the target's line lit across; at the side the gain that brought it there, a fader
  'loudness': () => paper(0, 0, 25, NJ)
    + g('level', el('g1', box(X(2), Y(3), X(8), Y(16))) + el('g2', box(X(10), Y(6), X(16), Y(16))) + el('', box(X(18), Y(5), X(24), Y(16))))
    + el('hot', box(X(1), Y(5) - 1, X(25), Y(5) + 1))
    + fader(X(27), Y(1), Y(15), Y(5)),
  // A spectrum, falling as music's does, cut off sharp where a lossy coder stopped, the cut found lit; past it, dim,
  // what a lossless file would hold
  'lossless-check': () => {
    const y = x => { const f = Math.max(120, (x - X(0)) / (X(29) - X(0)) * 22050); return 20 + 1.05 * (4.6 * Math.log2(f / 120) + 3.5 * (rnd(Math.round(x / STEP)) - .5) + 2 * Math.sin(x * .7)) }
    const top = []; for (let x = X(0); x <= X(29) + 1e-6; x += STEP / 2) top.push([Math.min(x, X(29)), y(x)])
    const cut = X(21), yc = y(cut)
    return paper() + el('g1', poly([[X(0), Y(16)], ...top.filter(([x]) => x < cut), [cut, yc], [cut, Y(16)]]))
      + el('g3', poly([[cut, Y(16)], [cut, yc], ...top.filter(([x]) => x > cut), [X(29), Y(16)]]))
      + g('scan', el('hot', box(cut - .9, Y(0), cut + .9, Y(16))))
  },
  // The key found: the wheel of the twenty-four keys (majors round the outside, their relative minors inside, a
  // fifth apart from wedge to wedge), the key lit, its neighbours, the keys that mix with it, lighter the nearer.
  // (The tempo is the wheel's to show when it moves: the key beating at the beat found)
  'key-bpm': () => {
    const cx = 100, cy = Y(8), parts = [], d = k => Math.min(k, 12 - k)
    for (let k = 0; k < 12; k++) {
      if (k) parts.push([['', '', 'g1', 'g2'][d(k)] ?? 'g3', wedge(cx, cy, 30, 46, k * 30 - 14, k * 30 + 14)])
      parts.push([['', 'g1', 'g2'][d(k)] ?? 'g3', wedge(cx, cy, 13, 28, k * 30 - 14, k * 30 + 14)])
    }
    return paper() + tones(parts) + g('found', el('hot', wedge(cx, cy, 30, 46, -14, 14)))
  },
  // A tuner's fan, a hundredth of a semitone each way: eleven wedges, the middle lit, the needle in it
  'tuner': () => {
    const cx = 100, cy = Y(15), k = 11, s = 120 / k
    const fan = tones(Array.from({ length: k }, (_, i) => [['hot', 'g1', 'g2'][Math.abs(i - 5)] ?? 'g3', wedge(cx, cy, 38, 80, -60 + i * s + .8, -60 + (i + 1) * s - .8)]))
    const a = 3, [tx, ty] = at(cx, cy, 86, a), [lx, ly] = at(cx, cy, 5, a - 90), [rx, ry] = at(cx, cy, 5, a + 90)
    return paper() + fan + g('needle', el('', poly([[lx, ly], [tx, ty], [rx, ry]])), el('', disc(cx, cy, 6)))
  },
  // A spectrogram, a cell of the lattice each moment and band (a row a band, the lowest at the foot), as loud as it
  // is light: a tune's notes, each with its harmonics at whole multiples of its pitch, weaker up; a drum's hit on
  // each beat, a column through every band; under all of it the music's floor, falling with frequency
  'spectrogram': () => {
    const NOTE = [2, 2.5, 5 / 3, 2], hit = i => i % 4 === 0 ? 1 : i % 2 === 0 ? .55 : 0
    const parts = [], LV = ['g3', 'g2', 'g1', '']
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
      const t = (i + .5) / NI, b = NJ - 1 - j + .5, f0 = NOTE[Math.min(3, Math.floor(t * 4))]
      let e = 0; for (let h = 1; h <= 7; h++) e += h ** -.75 * hump(b, h * f0, .45)
      e += .36 * hit(i) * (1 - .6 * b / NJ) + .22 * (1 - b / NJ) ** 2 + .03 * rnd(i * 31 + j)
      const lv = e > .74 ? 3 : e > .44 ? 2 : e > .26 ? 1 : e > .16 ? 0 : -1
      if (lv >= 0) parts.push([LV[lv], box(X(i) + .6, Y(j) + .6, X(i + 1) - .6, Y(j + 1) - .6)])
    }
    return paper() + g('cells', tones(parts))
  },
  // A speaker, its cone in rings from the surround in to the cap; beside it what the room gave back, the response
  // across the octaves: low end rolled off, a room's peak and dip, the top falling away
  'measure': () => {
    const cx = X(6), cy = Y(8)
    const db = u => -24 * (1 - ease(0, .2, u)) + 8 * hump(u, .28, .045) - 7 * hump(u, .44, .04) + 2 * Math.sin(u * 21) * (1 - u) - 20 * ease(.76, 1, u)
    const pts = []; for (let x = X(15); x <= X(28) + 1e-6; x += 1) pts.push([x, Y(6) - 1.6 * db((x - X(15)) / (X(28) - X(15)))])
    return paper() + tones([['g3', disc(cx, cy, 37)], ['g2', disc(cx, cy, 28)], ['g1', disc(cx, cy, 18)], ['', disc(cx, cy, 8)]])
      + g('sweep', el('ln', line(pts), ' stroke-width="3.2"'))
  },
  // A click sent and the same click heard back, later, weaker and smeared by the room; between them the delay found,
  // lit
  'latency': () => {
    const click = (a, len) => x => x < a ? 0 : Math.min(1, (x - a) / .8) * Math.exp(-(x - a) / len)
    return paper() + el('', wave(X(4), X(12), Y(7), 40, click(X(4), 7), 3, .3)) + g('echo', el('g1', wave(X(20), X(29), Y(7), 26, click(X(20), 12), 7, .3)))
      + el('hot', box(X(4), 95, X(20), 99) + box(X(4) - 1, 89, X(4) + 1, 105) + box(X(20) - 1, 89, X(20) + 1, 105))
  },
  // Speech above, grey; under it what was said, written out as a subtitle's two lines, a word a block (as long as
  // the word), the word being said lit
  'transcribe': () => {
    const words = (y, ws, lit = -1) => { const tot = ws.reduce((s, w) => s + w, 0) + 5 * (ws.length - 1); let x = 100 - tot / 2; return ws.map((w, k) => { const p = [k === lit ? 'hot' : '', box(x, y, x + w, y + 9, 2)]; x += w + 5; return p }) }
    return paper() + el('g2', wave(X(0), X(29), 33, 17, voice(X(0), X(29)), 13))
      + g('words', tones([...words(68, [22, 34, 14, 26, 38], 2), ...words(84, [30, 16, 40, 22])]))
  },
  // EDIT
  // A voice in a hiss: specks over all of it at the start, thinning out; past them the voice alone, clean and white
  'denoise': () => {
    const env = voice(X(0), X(29)), split = X(15)
    const specks = [], lv = ['g1', 'g2', 'g3']
    for (let x = X(0) + 1; x < X(20); x += 4) for (let y = Y(0) + 1; y < Y(16) - 5; y += 4) {
      const k = Math.round(x * 7 + y * 131), dens = 1 - ease(X(4), X(19), x)
      if (rnd(k) < dens * .85) { const s = 1.4 + 1.1 * rnd(k + 3), px = x + 2.2 * rnd(k + 5), py = y + 2.2 * rnd(k + 9); specks.push([lv[Math.floor(rnd(k + 1) * 3)], box(px, py, px + s, py + s)]) }
    }
    return paper() + el('g2', wave(X(0), split, Y(8), 34, env, 17)) + g('hiss', tones(specks)) + el('', wave(split, X(29), Y(8), 34, env, 17))
  },
  // A held tone's first three harmonics wavering, each as far as its multiple (wow slow, flutter fast), set straight
  'dewow': () => {
    const dev = x => (2.6 * Math.sin(2 * Math.PI * x / 62) + .9 * Math.sin(2 * Math.PI * x / 9.4)) * (1 - ease(X(14), X(17), x))
    // (each band its round ends inside the paper)
    const band = (k, cls, w) => { const pts = []; for (let x = X(0) + w / 2; x <= X(29) - w / 2 + 1e-6; x += 1) pts.push([x, Y(16 - 4 * k) - k * dev(x)]); return el(`ln ${cls}`, line(pts), ` stroke-width="${w}"`) }
    return paper() + g('wobble', band(1, '', 7), band(2, 'g1', 5), band(3, 'g2', 3.6))
  },
  // A semitone's stair, an octave up, its steps stepping lighter; the step it is set to lit; at the side the tempo,
  // a fader
  'pitch-tempo': () => {
    const parts = [], set = 7, step = s => box(X(2 * s), Y(14 - s), X(2 * s + 2), Y(16))
    for (let s = 0; s < 12; s++) if (s !== set) parts.push([['g3', 'g2', 'g1', ''][Math.floor(s / 3)], step(s)])
    return paper(0, 0, 24, NJ) + tones(parts) + g('step', el('hot', step(set))) + fader(X(27), Y(1), Y(15), Y(7))
  },
  // A talk with long pauses, its phrases grey; under it the same phrases closed up, white, done sooner
  'desilence': () => {
    const PH = [[X(0), X(5)], [X(8), X(12)], [X(16), X(23)], [X(26), X(29)]]
    const env = phrases => x => { const p = phrases.find(([a, b]) => x >= a - 1 && x <= b + 1); return p ? ease(p[0] - 1, p[0] + 2, x) * (1 - ease(p[1] - 3, p[1] + 1, x)) * (.55 + .45 * Math.abs(Math.sin((x - p[0]) * .21 + p[0]))) : 0 }
    let x = X(0); const packed = PH.map(([a, b]) => { const p = [x, x + b - a]; x += b - a + 3; return p })
    return paper() + el('g2', wave(X(0), X(29), Y(4), 16, env(PH), 19)) + g('close', el('', wave(X(0), x - 3, Y(12), 16, env(packed), 61)))
  },
  // A song with its voice taken out: what is left, white, inside the song as it was, grey; at the side the two
  // faders, the voice's down and lit, the music's up
  'vocal-remover': () => {
    const band = x => .5 + .12 * Math.sin((x - X(0)) * .16) * Math.cos((x - X(0)) * .05), song = x => Math.min(1, .62 * band(x) + .62 * voice(X(0), X(20))(x))
    return paper(0, 0, 20, NJ) + el('g3', wave(X(0), X(20), Y(8), 42, song, 5, .14)) + el('', wave(X(0), X(20), Y(8), 26, band, 5, .14))
      + fader(X(23), Y(1), Y(15), Y(14), 'hot', 'fader') + fader(X(27), Y(1), Y(15), Y(3))
  },
  // One song in four stems, a lane each: the voice's phrases, the drums' hits, the bass's long notes, the rest's
  // chords; each lane's key at its head, the one heard alone lit
  'stem-splitter': () => {
    const lane = k => Y(4 * k) + 12, x0 = X(3)
    const hits = x => { const t = (x - x0) / P / 2; const f = t - Math.floor(t); return Math.floor(t) % 2 ? .55 * Math.exp(-f / .12) : Math.exp(-f / .2) }
    const bass = [[3, 9], [10, 13], [14, 20], [21, 24], [25, 29]], chords = [[3, 10], [11, 19], [20, 29]]
    const sw = (a, b) => x => ease(X(a), X(a) + 4, x) * (1 - ease(X(b) - 6, X(b), x)) * (.7 + .3 * Math.cos((x - X(a)) * .15))
    return paper() + g('lane',
      el('', wave(x0, X(29), lane(0), 8, voice(x0, X(29), SAID.slice(0, 6).map(([a, w, v]) => [a * 1.5, w * 1.4, v])), 3)),
      el('g1', wave(x0, X(29), lane(1), 8, hits, 9)),
      el('g1', bass.map(([a, b], k) => box(X(a) + .8, lane(2) - (k % 2 ? 4 : 6), X(b) - .8, lane(2) + (k % 2 ? 4 : 6), 1.5)).join('')),
      el('g2', wave(x0, X(29), lane(3), 8, x => Math.max(...chords.map(([a, b]) => sw(a, b)(x))), 29)))
      + tones([0, 1, 2, 3].map(k => [k === 1 ? 'hot' : 'g3', box(X(0), lane(k) - 4, X(0) + 10, lane(k) + 4, 1.5)]))
  },
  // Speech's melody: its pitch through the phrase, falling as speech falls, a syllable a disc on it; one syllable
  // pulled up a step, lit, where it was left dim
  'prosody': () => {
    const xs = [4, 8, 11, 14, 18, 21, 25].map(X), lift = 5, up = 12
    const base = x => 64 - 16 * hump(x, X(8), 16) - 8 * hump(x, X(18), 14) + .14 * (x - X(0))
    const f = x => base(x) - up * hump(x, xs[lift], 9)
    const pts = []; for (let x = X(2); x <= X(27) + 1e-6; x += 1) pts.push([x, f(x)])
    return paper() + el('g2', disc(xs[lift], base(xs[lift]), 5.4)) + el('ln', line(pts), ' stroke-width="3.6"')
      + el('', xs.filter((_, k) => k !== lift).map(x => disc(x, f(x), 5.4)).join('')) + g('drag', el('hot', disc(xs[lift], f(xs[lift]), 6.6)))
  },
  // MAKE
  // A bar of four beats, a disc each, the one sounding lit; under them its eighths, the beats' own white
  'metronome': () => paper()
    + el('g2', [11, 18, 25].map(i => disc(X(i), Y(6), 15)).join('')) + g('beat', el('hot', disc(X(4), Y(6), 15)))
    + tones(Array.from({ length: 8 }, (_, k) => [k % 2 ? 'g2' : '', disc(X(4) + k * 21, Y(13), k % 2 ? 2.6 : 4)])),
  // A take written as it comes in, up to the head; the record key, red
  'recorder': () => paper(0, 0, 22, NJ) + el('', wave(X(0), X(18), Y(8), 38, voice(X(0), X(18) + 30), 7)) + g('head', el('', box(X(18) - .8, Y(0), X(18) + .8, Y(16))))
    + el('g3', disc(167, 60, 18)) + el('rec', disc(167, 60, 12)),
  // A pure tone, one sine, its lobes filled; the dial that sets its pitch, its notch lit, its scale round it
  'tone-generator': () => {
    const cx = 48, cy = 60, pts = []
    for (let x = X(14); x <= X(29) + 1e-6; x += 1) pts.push([x, Y(8) - 30 * Math.sin(2 * Math.PI * (x - X(14)) / 45)])
    return paper(14, 0, NI, NJ) + el('', poly([[X(14), Y(8)], ...pts, [X(29), Y(8)]]))
      + el('g2', Array.from({ length: 11 }, (_, k) => disc(...at(cx, cy, 34, -135 + k * 27), 1.6)).join(''))
      + el('g2', disc(cx, cy, 27)) + g('dial', el('hot', poly([at(cx, cy, 8, 35), at(cx, cy, 24, 37), at(cx, cy, 24, 49), at(cx, cy, 8, 51)])))
  },
}

export default Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, { viewBox: VB, svg: f() }]))

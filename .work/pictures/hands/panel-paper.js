// The set "panel" in the paper hand (home/pictures/panel.js as it stood 16 Nov 21:37, copied whole, its default export
// the pictures by slug as the workshop reads them, its lattice beside; with panel-paper.css, panel.css then)
// The tools' pictures, "panel": each tool a tile of squared paper with its figure drawn on it (the hand the owner
// chose 16 Nov, after a sheet of twenty tool tiles: "essentially grid in the style of hero with elements on it… not
// huge, well-balanced and meaningful. Often it's waveform on the left, divider, and some transformation on the
// right". The hands before it, an instrument's face with a screen set into it among them, are the workshop's,
// .work/pictures/hands/).
//
// The system, held by every tile:
//   lattice  a cell is 6 units, the paper's pitch; a tile spans whole tracks of the sheet (a track 16 cells across
//            and 10 down, a gap 3 cells, so the paper's lines run on across the gaps): s 2 × 2 tracks, m 4 × 2 (wide),
//            t 2 × 4 (tall), l 4 × 4. The picture is its tracks less the 4 cells under it, left to the tool's name
//            (the page's words, under the tile): s 35 × 19 cells, m 73 × 19, t 35 × 45, l 73 × 45
//   paper    the tile one sheet of squared paper edge to edge: its ground a step lighter than the page's dark, its
//            lines the playground's (panel.css), a hairline, 1 px at any size, at every cell; no frame, no inset
//   figure   on the paper with room round it: 3 cells at the least from every edge (an axis or a baseline may run to
//            2); about half the tile to two thirds. A larger tile holds more of its subject (more rows, more
//            stages), never the same parts larger: a part is one size wherever it stands; a stack of lanes runs
//            down the tile, within 4 cells of its top and foot
//   lines    two weights besides the hairline: a line that is read, FINE (the divider, a tick, an arrow, an outline,
//            the scale), and a line that is the subject, LINE (a response, a sine, a contour, a pitch's track)
//   parts    the wave: a lens each half cell along its axis (a hairline), as tall each way as the sound is loud,
//            WAVE cells at its loudest, LANE in a stack of them, LENS units wide at its widest; the divider: a FINE
//            line down the figure's height between a source and its result; a note: a block a cell tall (less half a
//            unit each side) on its semitone's row, a ghost the same in grey, for what was there before; a click: a
//            blade off its baseline; an arrowhead, open; a needle: a LINE from its pivot
//   inks     white and two greys (.g1, .g2); the cyan (.hot) once at most, on what is set or found; red (.rec) on
//            the recorder's head alone
// Where a tool turns one thing into another: the source at the left, the divider, the result at the right. Where it
// measures: the measure plotted on the paper as an instrument would plot it. No word, letter or figure: the tool's
// name is the page's. True where there is a truth (a spectrum falls, harmonics stand at whole multiples, the circle of
// fifths has twelve, a lossy file's spectrum is cut off), computed here. What could move has a class of its own
// (panel.css lists them); nothing moves yet. A tool's picture is found by its slug: where it stands on the home is its
// shelf's sheet's order, not the order here
export const lattice = { cell: 6, track: [16, 10], gap: 3, name: 4 }
const C = lattice.cell, [TW, TH] = lattice.track, TG = lattice.gap
const SPAN = { s: [2, 2], m: [4, 2], t: [2, 4], l: [4, 4] }
// the weights, the wave's lens and its pitch, a note's height (units); a wave's height each way, alone and in a stack
// (cells)
const FINE = 1.4, LINE = 2.2, LENS = 2.6, PITCH = C / 2, NOTE = C - 1
const WAVE = 5, LANE = 3

const n = v => Math.round(v * 100) / 100
const u = c => c * C
// a number in 0…1, the same each time for the same i
const rnd = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s) }
const hump = (t, at, w) => Math.exp(-(((t - at) / w) ** 2))
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const rad = a => a * Math.PI / 180
// a point at radius r, angle a in degrees clockwise from 12 o'clock
const at = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))]

// shapes, as path data, in units
const line = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('')
const poly = pts => line(pts) + 'z'
const box = (x0, y0, x1, y1) => `M${n(x0)} ${n(y0)}H${n(x1)}V${n(y1)}H${n(x0)}z`
const circle = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`
// a ring's piece, r0 to r1, a0 to a1
const wedge = (cx, cy, r0, r1, a0, a1) => {
  const l = a1 - a0 > 180 ? 1 : 0, [x0, y0] = at(cx, cy, r1, a0), [x1, y1] = at(cx, cy, r1, a1), [x2, y2] = at(cx, cy, r0, a1), [x3, y3] = at(cx, cy, r0, a0)
  return `M${n(x0)} ${n(y0)}A${n(r1)} ${n(r1)} 0 ${l} 1 ${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}A${n(r0)} ${n(r0)} 0 ${l} 0 ${n(x3)} ${n(y3)}z`
}
// a path of one tone, filled (the white where none is named); .fn a line that is read, .ln a line that is the
// subject, .hr a hairline, all three drawn, not filled; a group, what could move
const el = (cls, d) => d ? `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
const ink = (kind, tone) => [kind, tone].filter(Boolean).join(' ')

// A tile of a size: its picture's cells across and down (W, H)
const tile = size => { const [a, b] = SPAN[size]; return { size, span: [a, b], W: a * TW + (a - 1) * TG, H: b * TH + (b - 1) * TG - lattice.name } }
// the paper: a hairline at every cell inside the tile, edge to edge
const paper = ({ W, H }) => {
  let d = ''
  for (let i = 1; i < W; i++) d += `M${u(i)} 0V${u(H)}`
  for (let j = 1; j < H; j++) d += `M0 ${u(j)}H${u(W)}`
  return el('gd', d)
}
// a picture of a size: its box, its span on the sheet and its SVG, the figure drawn in cells (f gets the tile)
const draw = (size, f) => { const T = tile(size); return { viewBox: `0 0 ${u(T.W)} ${u(T.H)}`, span: T.span, svg: paper(T) + f(T) } }

// THE PARTS, each one size wherever it stands; every place and length in cells
// A sound: a lens each half cell from x0 to x1 about its axis y, as loud as its envelope env(t) (t 0…1 along it),
// each its own grain, read off its place, so two pieces of one sound meet; at its loudest amp cells each way (or the
// loudness `loud` reaches it, where two sounds share a scale); the axis a hairline under them, a lens the wider the
// louder (LENS at its loudest). Quieter than a lens is wide, a bead; quieter still, the axis alone. `pitch` draws it
// sparser (a body with fewer of them, the same sound)
const wave = (x0, x1, y, amp, env, { seed = 0, grain = .25, tone = '', pitch = PITCH, axis = true, loud } = {}) => {
  const at = []
  for (let k = Math.ceil((u(x0) + LENS) / pitch); k * pitch <= u(x1) - LENS + 1e-9; k++) at.push([k * pitch, env((k * pitch - u(x0)) / (u(x1) - u(x0))) * (1 - grain + grain * rnd(seed + k))])
  const top = loud ?? Math.max(...at.map(([, e]) => e))
  let d = ''
  for (const [x, v] of at) {
    const e = clamp(v / top), a = u(amp) * e, w = LENS * (.6 + .4 * e)
    if (a < .35) continue
    d += `M${n(x)} ${n(u(y) - a)}Q${n(x + w)} ${n(u(y))} ${n(x)} ${n(u(y) + a)}Q${n(x - w)} ${n(u(y))} ${n(x)} ${n(u(y) - a)}z`
  }
  return el(tone, d) + (axis ? el(ink('hr', tone), `M${n(u(x0))} ${n(u(y))}H${n(u(x1))}`) : '')
}
// the divider, down the figure from y0 to y1 at x
const divider = (x, y0, y1) => el('fn g1', `M${n(u(x))} ${n(u(y0))}V${n(u(y1))}`)
// a note from x0 to x1 on the row whose middle is y (a cell tall, less half a unit at each side)
const note = (x0, x1, y) => box(u(x0) + .5, u(y) - NOTE / 2, u(x1) - .5, u(y) + NOTE / 2)
// a click: a blade h cells off its baseline y at x, two thirds of a cell wide, its foot flared to a cell and a half
const spike = (x, y, h) => `M${n(u(x - .75))} ${n(u(y))}Q${n(u(x - .34))} ${n(u(y))} ${n(u(x - .33))} ${n(u(y - .1 * h))}L${n(u(x - .04))} ${n(u(y - h))}H${n(u(x + .04))}L${n(u(x + .33))} ${n(u(y - .1 * h))}Q${n(u(x + .34))} ${n(u(y))} ${n(u(x + .75))} ${n(u(y))}z`
// an open arrowhead at x, y pointing a way (1 right, -1 left; 'up', 'down'), its arms s cells
const head = (x, y, way, s = .6) => way === 'up' || way === 'down'
  ? line([[u(x - s), u(y + (way === 'up' ? s : -s))], [u(x), u(y)], [u(x + s), u(y + (way === 'up' ? s : -s))]])
  : line([[u(x - way * s), u(y - s)], [u(x), u(y)], [u(x - way * s), u(y + s)]])
// a curve through f(t), t 0…1 from x0 to x1 (a point each unit)
const curve = (x0, x1, f) => { const pts = [], k = Math.max(2, Math.round(u(x1 - x0))); for (let i = 0; i <= k; i++) { const t = i / k; pts.push([u(x0 + (x1 - x0) * t), u(f(t))]) } return line(pts) }

// Sounds, as envelopes over t 0…1
// a voice: syllables, each [where, how long, how loud], each struck quick and dying slower
const SAID = [[.05, .035, .7], [.13, .045, 1], [.22, .03, .55], [.36, .05, .9], [.45, .035, .7], [.53, .04, .45], [.68, .045, 1], [.77, .04, .8], [.91, .05, .6]]
const voice = (said = SAID) => t => Math.min(1, said.reduce((s, [a, w, v]) => s + v * hump(t, a, t < a ? w * .75 : w * 1.6), 0))
// a phrase: four bursts, each struck and dying
const phrase = voice([[.08, .05, .9], [.16, .03, .6], [.33, .045, .8], [.42, .03, .45], [.6, .05, 1], [.69, .03, .55], [.85, .045, .75], [.93, .025, .4]])
// a song's body: a bed, its swells, and a beat struck each sixteenth of it, the bar's first the loudest
const song = t => { const b = t * 16, k = Math.floor(b), f = b - k; return Math.min(1, .22 + .55 * Math.min(1, hump(t, .12, .08) + .7 * hump(t, .36, .08) + .95 * hump(t, .63, .09) + .6 * hump(t, .88, .06)) + (k % 4 ? .14 : .3) * Math.exp(-f / .22)) }
// notes struck, each [where, how loud], dying away over len (of t)
const struck = (on, len) => t => Math.max(0, ...on.map(([a, v]) => t < a ? 0 : v * Math.min(1, (t - a) / .012) * Math.exp(-(t - a) / len)))
// drums: a hit each 1/k of the span, the off-beats lighter, each dying fast
const hits = (k = 8) => t => { const b = Math.floor(t * k), f = t * k - b; return (b % 2 ? .55 : 1) * Math.exp(-f / .14) }

const D = {
  // CONVERT
  // One sound as it came, at the left, a wave as tall as a wave stands; past the divider the same sound in the bodies
  // it is written in, a lane each down the tile, each keeping its phrase: every sample (a lens each half cell), fewer
  // (a bar each cell), its level in whole cells (fewer bits, the steps filled), and its outline alone, a dot each cell
  // (l: one sound, many forms)
  'convert-audio': () => draw('l', () => {
    const lanes = [7, 17.5, 28, 38.5], [r0, r1] = [41, 70], at = Array.from({ length: r1 - r0 }, (_, i) => [r0 + i + .5, phrase((i + .5) / (r1 - r0))])
    const top = Math.max(...at.map(([, e]) => e)), h = e => LANE * e / top, axis = y => el('hr', `M${u(r0)} ${n(u(y))}H${u(r1)}`)
    const bars = at.map(([x, e]) => `M${n(u(x))} ${n(u(lanes[1] - h(e)))}V${n(u(lanes[1] + h(e)))}`).join('')
    const steps = at.map(([x, e]) => { const k = Math.round(h(e)); return k ? box(u(x - .5) + 1, u(lanes[2] - k), u(x + .5) - 1, u(lanes[2] + k)) : '' }).join('')
    const dots = at.flatMap(([x, e]) => [circle(u(x), u(lanes[3] - h(e)), 1), circle(u(x), u(lanes[3] + h(e)), 1)]).join('')
    return g('flow', wave(3, 35, 22.75, WAVE, phrase, { seed: 11, grain: .3 })) + divider(38, 4, 41.5)
      + wave(r0, r1, lanes[0], LANE, phrase, { seed: 11, grain: .3 }) + el('ln', bars) + axis(lanes[1]) + el('', steps) + axis(lanes[2]) + el('', dots) + axis(lanes[3])
  }),
  // A strip of film, its holes, its frames and, between the frames and the holes, its sound track; under it the
  // sound drawn out of the track, the same sound, whole (t: the film over its sound)
  'extract-audio': () => draw('t', () => {
    const said = voice()
    return film(6, 19, said, 'g2') + el('fn g1', `M${u(17.5)} ${u(22)}V${u(25)}` + head(17.5, 25, 'down', .5)) + g('drop', wave(3, 32, 32.5, WAVE, said, { seed: 23 }))
  }),
  // Extract's mirror: under the film the sound it takes, white, and an arrow up into it; the film's own track, where
  // the new sound goes in, a ghost (t: the picture kept, its sound changed)
  'video-audio': () => draw('t', () => film(6, 19, voice(), 'g2') + el('fn g1', `M${u(17.5)} ${u(25)}V${u(22)}` + head(17.5, 22, 'up', .5))
    + g('swap', wave(3, 32, 32.5, WAVE, phrase, { seed: 41 }))),
  // Notes, a melody over a bass, a block each on its semitone's row; past the divider the sound they make, each
  // note struck where it begins and dying away (m: notes into sound)
  'midi-to-mp3': () => draw('m', () => {
    const MEL = [[0, 3, 7], [3, 5, 9], [5, 8, 11], [8, 10, 9], [10, 14, 12], [14, 16, 11], [16, 19, 9], [19, 22, 7], [22, 26, 9], [26, 30, 7]], BASS = [[0, 10, 0], [10, 19, 3], [19, 30, 0]]
    const x0 = 3, foot = 15.5, row = r => foot - r
    const on = [...MEL, ...BASS].map(([a]) => a / 30).filter((a, i, all) => all.indexOf(a) === i).map(a => [a, a ? .62 + .38 * rnd(a * 40) : 1])
    return g('notes', el('', [...MEL, ...BASS].map(([a, b, r]) => note(x0 + a, x0 + b, row(r))).join(''))) + divider(36.5, 3, 16)
      + wave(40, 70, 9.5, WAVE, struck(on, .045), { seed: 3, grain: .2 })
  }),
  // A sung line at the left; past the divider the notes found in it, a block each on its semitone's row, where each
  // was sung and as long (m: sound into notes)
  'audio-to-midi': () => draw('m', () => {
    const SUNG = [[0, .12, 2], [.14, .25, 5], [.27, .36, 4], [.39, .55, 7], [.58, .7, 9], [.72, .84, 8], [.86, 1, 12]]
    const env = t => Math.max(0, ...SUNG.map(([a, b]) => ease(a, a + .02, t) * (1 - ease(b - .04, b, t)) * (.75 + .25 * Math.cos((t - a) * 30))))
    return wave(3, 33, 9.5, WAVE, env, { seed: 31 }) + divider(36.5, 3, 16)
      + g('notes', el('', SUNG.map(([a, b, r]) => note(40 + 30 * a, 40 + 30 * b, 15.5 - r)).join('')))
  }),
  // ANALYZE
  // A song's loudness moment by moment, a bar each, standing on the paper's floor: quiet at its start, its choruses
  // loud, a break between; and the target across them, set (t: a meter stands up)
  'loudness': () => draw('t', () => {
    const base = 39.5, top = 7, y = v => base - (v + 44) * (base - top) / 38
    const lufs = i => { const t = (i + .5) / 29; return -32 + 22 * Math.min(1, .15 + .55 * ease(.02, .22, t) + .5 * hump(t, .38, .12) + .55 * hump(t, .8, .13) - .45 * hump(t, .58, .06)) + 6 * (rnd(i * 3 + 1) - .5) }
    let bars = ''
    for (let i = 0; i < 29; i++) bars += `M${u(3.5 + i)} ${u(base)}V${n(u(y(lufs(i))))}`
    return el('fn g1', `M${u(2)} ${u(base)}H${u(33)}`) + g('level', el('ln', bars)) + el('fn hot', `M${u(2)} ${n(u(y(-14)))}H${u(33)}`)
  }),
  // A spectrum of music, falling as music's does, cut off sharp where a lossy coder stopped (16 kHz of 22.05), the
  // paper seen through it; past the cliff the floor alone; the cliff found
  'lossless-check': () => draw('s', () => {
    const x0 = 3, x1 = 32, base = 16, cut = x0 + (x1 - x0) * 16 / 22.05
    const top = x => { const p = (x - x0) / (x1 - x0); return 4.2 + 5 * p ** .55 + 1.8 * (rnd(Math.round(x * 4)) - .5) + .7 * Math.sin(x * 1.3) }
    const pts = []; for (let x = x0; x < cut; x += .25) pts.push([x, top(x)])
    pts.push([cut, top(cut)])
    // (the paper through it: its lines where they cross what is filled)
    let through = ''
    for (let i = x0 + 1; i < cut; i++) through += `M${u(i)} ${u(base)}V${n(u(top(i)))}`
    for (let j = 5; j < base; j++) { let from = null; for (const [x, y] of pts) { if (y < j && from === null) from = x; if ((y >= j || x === cut) && from !== null) { through += `M${n(u(from))} ${u(j)}H${n(u(y < j ? x : x - .25))}`; from = null } } }
    return el('', poly([[x0, base], ...pts, [cut, base]].map(([x, y]) => [u(x), u(y)]))) + el('gd cut', through)
      + el('fn g1', `M${n(u(cut))} ${u(base)}H${u(x1)}`) + g('scan', el('fn hot', `M${n(u(cut))} ${n(u(top(cut)))}V${u(base)}`))
  }),
  // The key and the beat found: the circle of fifths, the twelve majors round the outside, their relative minors
  // inside, the key found filled, the keys that sit beside it (a fifth either way, and the minors of all three)
  // grey; under it the two bars the beat was found in, a tick each eighth, the beats taller, a bar's first the
  // tallest (t: two things found)
  'key-bpm': () => draw('t', () => {
    const cx = u(17.5), cy = u(18), [r0, r1, r2] = [u(4.5), u(8.5), u(12.5)], wd = k => [k * 30 - 15, k * 30 + 15], foot = 38
    let rules = circle(cx, cy, r0) + circle(cx, cy, r1) + circle(cx, cy, r2)
    for (let k = 0; k < 12; k++) { const a = k * 30 + 15; rules += line([at(cx, cy, r0, a), at(cx, cy, r2, a)]) }
    const near = [11, 1].map(k => wedge(cx, cy, r1, r2, ...wd(k))).join('') + [11, 0, 1].map(k => wedge(cx, cy, r0, r1, ...wd(k))).join('')
    let ticks = ''
    for (let b = 0; b < 16; b++) ticks += `M${n(u(4 + b * 27 / 15))} ${u(foot)}V${u(foot - (b % 8 ? b % 2 ? 1 : 2 : 3))}`
    return el('g2', near) + g('found', el('hot', wedge(cx, cy, r1, r2, ...wd(0)))) + el('fn', rules) + el('fn g1', `M${u(3)} ${u(foot)}H${u(32)}`) + g('beat', el('fn', ticks))
  }),
  // A tuner's scale on an arc, fifty cents either way of the note: a tick each five cents, longer each twenty-five,
  // longest at its ends and its middle, the middle's running out past the arc; the needle from its pivot, standing a
  // little sharp
  'tuner': () => draw('s', () => {
    const cx = u(17.5), cy = u(15.4), R = u(11.6), a = v => v / 50 * 72, sharp = 7
    let ticks = ''
    for (let k = -10; k <= 10; k++) { const len = k % 10 === 0 ? 2 : k % 5 === 0 ? 1.3 : .7; ticks += line([at(cx, cy, R + (k ? 0 : u(.8)), a(5 * k)), at(cx, cy, R - u(len), a(5 * k))]) }
    const [x0, y0] = at(cx, cy, R, a(-50)), [x1, y1] = at(cx, cy, R, a(50))
    return el('fn', `M${n(x0)} ${n(y0)}A${n(R)} ${n(R)} 0 0 1 ${n(x1)} ${n(y1)}` + ticks)
      + g('needle', el('ln hot', line([[cx, cy], at(cx, cy, R - u(.6), a(sharp))])), el('hot', circle(cx, cy, u(.6))))
  }),
  // A spectrogram of a plucked note: its harmonics at whole multiples of its pitch, a band each, weaker the higher,
  // fading as it sounds, the higher the sooner; the paper seen through the bands
  'spectrogram': () => draw('s', () => {
    const parts = { '': '', g1: '', g2: '' }, tone = e => e > .45 ? '' : e > .24 ? 'g1' : 'g2'
    let through = ''
    for (let h = 1; h <= 8; h++) {
      const y = u(15 - 1.5 * (h - 1)), th = 5.4 - .5 * (h - 1), e = i => Math.exp(-(i + .5) / 29 * (.55 + .36 * (h - 1))) / (1 + .18 * (h - 1))
      let i = 0
      while (i < 29 && e(i) >= .1) { const t = tone(e(i)); let j = i; while (j < 29 && e(j) >= .1 && tone(e(j)) === t) j++; parts[t] += box(u(3 + i), y - th / 2, u(3 + j), y + th / 2); for (let c = i + 1; c < j; c++) through += `M${u(3 + c)} ${n(y - th / 2)}V${n(y + th / 2)}`; if (j < 29 && e(j) >= .1) through += `M${u(3 + j)} ${n(y - th / 2)}V${n(y + th / 2)}`; i = j }
    }
    return g('cells', ...Object.entries(parts).map(([t, d]) => el(t, d)), el('gd cut', through))
  }),
  // A sweep sent (a sine rising in pitch), the divider, and what the room gave back: its response across the
  // octaves, the low end rolled off, a room's peak and its dip, the top falling away (m: the sweep and its answer)
  'measure': () => draw('m', () => {
    const sweep = curve(3, 22, t => 9.5 - 4 * Math.sin(2 * Math.PI * 2 * (Math.exp(2.6 * t) - 1) / 2.6) * (1 - ease(.92, 1, t)) * ease(0, .04, t))
    const db = t => -9 * (1 - ease(0, .18, t)) + 4 * hump(t, .27, .035) - 5.5 * hump(t, .45, .03) + 1.6 * Math.sin(t * 26) * (1 - t) + 2.5 * hump(t, .7, .04) - 7 * ease(.8, 1, t)
    return el('ln', sweep) + divider(25.5, 3, 16) + el('hr g2', `M${u(28)} ${u(9.5)}H${u(70)}`) + g('sweep', el('ln', curve(29, 70, t => 9.5 - .7 * db(t))))
  }),
  // A click sent and the same click heard back, later and weaker, a blade each off the floor; between them the
  // delay found
  'latency': () => draw('s', () => el('fn g1', `M${u(2)} ${u(15)}H${u(33)}`) + el('', spike(8, 15, 9)) + g('echo', el('', spike(27, 15, 7)))
    + el('fn hot', `M${u(9)} ${u(10)}H${u(26)}` + head(9, 10, -1, .5) + head(26, 10, 1, .5))),
  // Speech, three phrases of a few words, over a line; under it what was said, a dash a word, as long as the word,
  // under where it was said (m: sound becomes text)
  'transcribe': () => draw('m', () => {
    const WORDS = [[.02, .1], [.12, .22], [.24, .3], [.38, .5], [.52, .6], [.68, .74], [.76, .9], [.92, .98]]
    const env = voice(WORDS.flatMap(([a, b], k) => [[a + (b - a) * .3, (b - a) * .3, .85 + .15 * rnd(k)], [a + (b - a) * .75, (b - a) * .22, .55 + .3 * rnd(k + 9)]]))
    const x = t => 3 + 67 * t
    return wave(3, 70, 6.5, LANE, env, { seed: 13 }) + el('fn g1', `M${u(3)} ${u(11.5)}H${u(70)}`)
      + g('words', el('ln', WORDS.map(([a, b]) => `M${n(u(x(a)) + 1.1)} ${u(14.5)}H${n(u(x(b)) - 1.1)}`).join('')))
  }),
  // EDIT
  // A voice in a hiss: specks round it, its quiet filled with noise; past the divider the voice alone, clean (m: the
  // noise taken away)
  'denoise': () => draw('m', () => {
    const said = voice(), noisy = t => Math.max(said(t), .12 + .12 * rnd(Math.round(t * 400)))
    let specks = ''
    for (let x = 3.3; x < 33; x += .6) for (let y = 3.3; y < 15.3; y += .6) {
      const k = Math.round(x * 71 + y * 131), d = Math.abs(y - 9.5), loud = WAVE * said((x - 3) / 30)
      if (d > loud * .7 && rnd(k) < .32 * (1 - ease(2, 6.2, d - loud * .5))) specks += circle(u(x + .45 * rnd(k + 3)), u(y + .45 * rnd(k + 5)), .55 + .4 * rnd(k + 9))
    }
    return g('hiss', el('g1', specks)) + wave(3, 33, 9.5, WAVE, noisy, { seed: 17 }) + divider(36.5, 3, 16) + wave(40, 70, 9.5, WAVE, said, { seed: 17 })
  }),
  // A held tone's first three harmonics, wavering, each as far as its multiple (wow slow, flutter quick); past the
  // divider the same three made steady
  'dewow': () => draw('s', () => {
    const dev = x => .5 * Math.sin(2 * Math.PI * x / 10) + .1 * Math.sin(2 * Math.PI * x / 1.7)
    const harm = k => el(ink('ln', ['', 'g1', 'g2'][k - 1]), curve(3, 16, t => 17.5 - 4 * k - k * dev(3 + 13 * t)) + `M${u(19)} ${u(17.5 - 4 * k)}H${u(32)}`)
    return g('wobble', harm(3), harm(2), harm(1)) + divider(17.5, 3, 16)
  }),
  // A tune's notes, a block each on its semitone's row, where they were left as ghosts; the same tune three
  // semitones higher and a little quicker, white, each over its ghost (m: the notes moved up and closer)
  'pitch-tempo': () => draw('m', () => {
    const TUNE = [[0, 7, 0], [8, 15, 2], [16, 23, 4], [24, 29, 3], [30, 37, 5], [38, 45, 7], [46, 53, 6], [54, 67, 9]]
    const foot = 15.5, k = .94, up = 3
    return el('g2', TUNE.map(([a, b, r]) => note(3 + a, 3 + b, foot - r)).join('')) + g('step', el('', TUNE.map(([a, b, r]) => note(3 + k * a, 3 + k * b, foot - r - up)).join('')))
  }),
  // A talk, its pauses shortened: its phrases closed up, each drawn on toward the one before it
  'desilence': () => draw('s', () => {
    const P = [[3, 10.5], [13.75, 21.25], [24.5, 32]], env = t => ease(0, .08, t) * (1 - ease(.75, 1, t)) * (.4 + .6 * hump(t, .3, .25)) * (.6 + .4 * Math.abs(Math.sin(t * 11 + 1)))
    const arrow = x => `M${u(x + .5)} ${u(9.5)}H${u(x + 1)}M${u(x + 1.5)} ${u(9.5)}H${u(x + 2.75)}` + head(x + 2.75, 9.5, 1, .45)
    return g('close', ...P.map(([a, b], k) => wave(a, b, 9.5, WAVE, env, { seed: 19 + 40 * k, axis: false })))
      + el('fn g1', arrow(10.5) + arrow(21.25))
  }),
  // A song as two lanes, its voice over the rest, both white; past the divider the rest alone, white, the voice taken
  // out of it left a ghost (s: the stem splitter's small kin)
  'vocal-remover': () => draw('s', () => {
    const sung = voice(), rest = t => .62 + .2 * Math.sin(t * 19) * Math.cos(t * 5) + .18 * hits(8)(t)
    const said = (x0, x1, tone) => wave(x0, x1, 6, LANE, sung, { seed: 5, tone }), band = (x0, x1) => wave(x0, x1, 13, LANE, rest, { seed: 9, grain: .2 })
    return said(3, 16) + band(3, 16) + divider(17.5, 3, 16) + g('taken', said(19, 32, 'g2')) + band(19, 32)
  }),
  // A song at the left, a wave as tall as a wave stands; past the divider the four stems it is split into, a lane each
  // down the tile: the voice's phrases, the drums' hits, the bass's notes, the rest's swells (l: one sound into four)
  'stem-splitter': () => draw('l', () => {
    const said = voice(), drums = hits(16), bass = struck(Array.from({ length: 8 }, (_, k) => [k / 8, .75 + .25 * rnd(k)]), .1)
    const pad = t => .12 + .7 * (hump(t, .2, .1) + hump(t, .55, .11) + .8 * hump(t, .88, .07))
    const mix = t => Math.min(1, .65 * song(t) + .4 * said(t))
    const lanes = [7, 17.5, 28, 38.5]
    return wave(3, 34, 22.75, WAVE, mix, { seed: 2 }) + divider(37, 4, 41.5) + g('lane',
      wave(40, 70, lanes[0], LANE, said, { seed: 3 }), wave(40, 70, lanes[1], LANE, drums, { seed: 9, grain: .2 }),
      wave(40, 70, lanes[2], LANE, bass, { seed: 29, grain: .25 }), wave(40, 70, lanes[3], LANE, pad, { seed: 7 }))
  }),
  // Speech's melody: its pitch through the phrase, a syllable a node on it; one syllable lifted, where it was left a
  // ghost
  'prosody': () => draw('s', () => {
    const xs = [4.5, 9.5, 14.5, 19.5, 24.5, 29.5], ys = [12.5, 9, 10.5, 13, 10.5, 14], lift = 3, to = 5.5, sq = .55
    const now = ys.map((y, k) => k === lift ? to : y), node = (x, y) => box(u(x - sq), u(y - sq), u(x + sq), u(y + sq))
    const seg = (pts, k) => line([[u(pts[k][0]), u(pts[k][1])], [u(pts[k + 1][0]), u(pts[k + 1][1])]])
    const was = xs.map((x, k) => [x, ys[k]]), is = xs.map((x, k) => [x, now[k]])
    return el('fn g2', seg(was, lift - 1) + seg(was, lift) + node(xs[lift], ys[lift])) + el('ln', line(is.map(([x, y]) => [u(x), u(y)])))
      + el('fn', xs.map((x, k) => k === lift ? '' : node(x, now[k])).join('')) + g('drag', el('hot', box(u(xs[lift] - sq) - FINE / 2, u(to - sq) - FINE / 2, u(xs[lift] + sq) + FINE / 2, u(to + sq) + FINE / 2)))
  }),
  // MAKE
  // A tone: one sine; under it the shapes it may take, a row of them across the tile, each four cells tall: the sine,
  // set, the square, the sawtooth, the triangle, noise and a sweep (l: the tone and all it may be)
  'tone-generator': () => draw('l', () => {
    const sine = curve(3, 70, t => 14.5 - WAVE * Math.sin(2 * Math.PI * 3.5 * t))
    const y = 32.5, h = 2, w = 7, xs = Array.from({ length: 6 }, (_, k) => 3 + k * (67 - w) / 5), at = pts => line(pts.map(([a, b]) => [u(a), u(b)]))
    const shapes = [
      x => curve(x, x + w, t => y - h * Math.sin(2 * Math.PI * t)),
      x => at([[x, y], [x, y - h], [x + w / 2, y - h], [x + w / 2, y + h], [x + w, y + h], [x + w, y]]),
      x => at([[x, y], [x + w / 2, y - h], [x + w / 2, y + h], [x + w, y - h], [x + w, y]]),
      x => at([[x, y], [x + w / 4, y - h], [x + 3 * w / 4, y + h], [x + w, y]]),
      x => at(Array.from({ length: 15 }, (_, i) => [x + w * i / 14, y + h * (i % 2 ? -1 : 1) * (.25 + .75 * rnd(i + 5)) * (i && i < 14 ? 1 : 0)])),
      x => curve(x, x + w, t => y - h * Math.sin(2 * Math.PI * (t + 1.6 * t * t))),
    ]
    return el('ln', sine) + el('fn hot', shapes[0](xs[0])) + el('fn', shapes.slice(1).map((f, k) => f(xs[k + 1])).join(''))
  }),
  // A bar's beats round a ring, the beats white, the eighths between them grey, the one sounding lit; past the
  // divider the clicks it plays, a beat's taller than an eighth's, the bar's first the tallest
  'metronome': () => draw('s', () => {
    const cx = u(9.5), cy = u(9.5), parts = { '': '', g2: '' }, lit = 2
    for (let k = 0; k < 8; k++) if (k !== lit) parts[k % 2 ? 'g2' : ''] += wedge(cx, cy, u(3.5), u(6.5), k * 45 - 22.5 + 3, k * 45 + 22.5 - 3)
    return el('', parts['']) + el('g2', parts.g2) + g('beat', el('hot', wedge(cx, cy, u(3.5), u(6.5), lit * 45 - 22.5 + 3, lit * 45 + 22.5 - 3)))
      + divider(19.5, 3, 16) + el('fn g1', `M${u(21.5)} ${u(15)}H${u(33)}`) + el('', [8, 2.5, 5, 2.5, 5, 2.5, 5].map((h, k) => spike(23 + 1.5 * k, 15, h)).join(''))
  }),
  // A take written as it comes in, up to the head; past it the time still to come, empty
  'recorder': () => draw('s', () => wave(3, 25, 9.5, WAVE, t => voice()(t * .78), { seed: 7 }) + el('hr g2', `M${u(25)} ${u(9.5)}H${u(32)}`)
    + g('pen', el('fn rec', `M${u(25.5)} ${u(3)}V${u(16)}`))),
}

// A strip of film from y0 to y1 across the tile (cells): its edges, a row of holes along each, three frames, and
// between the frames and the lower holes its sound track (a sound's envelope, drawn small, in a tone; none: the track
// empty, its place a hairline)
function film(y0, y1, env, tone) {
  let holes = ''
  for (let x = 3.5; x < 32; x += 1) holes += box(u(x) - 1.5, u(y0 + 1) - 1.5, u(x) + 1.5, u(y0 + 1) + 1.5) + box(u(x) - 1.5, u(y1 - 1) - 1.5, u(x) + 1.5, u(y1 - 1) + 1.5)
  const fr = [y0 + 2.5, y1 - 4.5], track = y1 - 3
  const frames = [[4, 12], [13.5, 21.5], [23, 31]].map(([a, b]) => box(u(a), u(fr[0]), u(b), u(fr[1]))).join('')
  return el('fn', `M${u(3)} ${u(y0)}H${u(32)}M${u(3)} ${u(y1)}H${u(32)}` + frames) + el('g1', holes)
    + (env ? wave(4, 31, track, .9, env, { seed: 23, tone }) : el('hr g2', `M${u(4)} ${u(track)}H${u(31)}`))
}

export default Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()]))

// The set "panel" as the first devices (home/pictures/panel.js as it stood 16 Nov 22:35, copied whole, its default export the
// pictures by slug as the workshop reads them; with panel-device.css, panel.css then)
// The tools' pictures, "panel": each tool a device, a black panel on the sheet, its processing drawn on it (the hand
// the owner asked for 16 Nov, after a sheet of black devices on a light ground: "so fine and aesthetic, there's charm
// in them. Each device shows some kind of processing in it", with the clarity of the paper hand's figures before it;
// that hand and every earlier one are the workshop's, .work/pictures/hands/).
//
// The system, held by every device:
//   box      W × H units, one size for every tool; at a 1440 px window a unit is about a pixel (a tile a page column,
//            285 px). The margin M on every side
//   head     a line of readouts at the top, one at the left, one at the right, on HEAD; a hairline under it (RULE)
//   field    the figure's room, X0 to X1 across, Y0 to Y1 down: what the tool does to a sound, drawn as an
//            instrument plots it (a source, a divider, its result; a measure on its scale), with a faint grid behind
//            where nothing else rules it
//   foot     a line at the foot, on KEY: small keys, outlined pills, the one set lit, and a readout at the right,
//            where the tool has modes, formats or targets; else a readout, or nothing
//   type     one size (FS, set in panel.css), Geist Mono: numbers, units, a format's name, a note's name, never a word. Each
//            value is the tool's own: what its page shows, sets or computes, or a constant with its source, or read
//            off the drawing's own scale; each named where it is drawn
//   lines    (their weights set in panel.css) a hairline (the grid, an axis: 1 px at any size), a fine line that is
//            read (1 unit: a tick, a divider, an outline, a key), a line that is the subject (1.5: a response, a sine, a
//            contour); a sound is fine strokes (.9), one each STEP, as tall each way as it is loud, a few in grey
//   inks     white and two greys (.g1, .g2); the cyan (.hot) once at most, on what is lit, set or found; red (.rec) on
//            the recorder alone
// No two alike at a glance. What could move has a class of its own (panel.css lists them); nothing moves yet. A tool's
// picture is found by its slug; where it stands on the home is its shelf's order
export const W = 288, H = 200
const M = 14, HEAD = 22, RULE = 31, X0 = M, X1 = W - M, Y0 = 40, Y1 = 156, YM = (Y0 + Y1) / 2
const KEY = 170, KH = 15, KB = KEY + 11, FS = 9.5, ADV = FS * .6
const STEP = 1.3

const n = v => Math.round(v * 100) / 100
// a number in 0…1, the same each time for the same i
const rnd = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s) }
const hump = (t, at, w) => Math.exp(-(((t - at) / w) ** 2))
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const rad = a => a * Math.PI / 180
// a point at radius r, angle a in degrees clockwise from 12 o'clock
const at = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))]
// a value as the pages print it: the minus a true minus
const num = (v, d = 0) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(d)

// shapes, as path data, in units
const line = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('')
const box = (x0, y0, x1, y1) => `M${n(x0)} ${n(y0)}H${n(x1)}V${n(y1)}H${n(x0)}z`
const circle = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`
// a box with round ends (a key, a note): its corners the half of its height, or r
const pill = (x0, y0, x1, y1, r = (y1 - y0) / 2) => `M${n(x0 + r)} ${n(y0)}H${n(x1 - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x1)} ${n(y0 + r)}V${n(y1 - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x1 - r)} ${n(y1)}H${n(x0 + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x0)} ${n(y1 - r)}V${n(y0 + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x0 + r)} ${n(y0)}z`
// a ring's piece, r0 to r1, a0 to a1
const wedge = (cx, cy, r0, r1, a0, a1) => {
  const l = a1 - a0 > 180 ? 1 : 0, [x0, y0] = at(cx, cy, r1, a0), [x1, y1] = at(cx, cy, r1, a1), [x2, y2] = at(cx, cy, r0, a1), [x3, y3] = at(cx, cy, r0, a0)
  return `M${n(x0)} ${n(y0)}A${n(r1)} ${n(r1)} 0 ${l} 1 ${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}A${n(r0)} ${n(r0)} 0 ${l} 0 ${n(x3)} ${n(y3)}z`
}
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = at(cx, cy, r, a0), [x1, y1] = at(cx, cy, r, a1); return `M${n(x0)} ${n(y0)}A${n(r)} ${n(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${n(x1)} ${n(y1)}` }
// a curve through f(t), t 0…1 from x0 to x1, a point each unit
const curve = (x0, x1, f) => { const pts = [], k = Math.max(2, Math.round(x1 - x0)); for (let i = 0; i <= k; i++) { const t = i / k; pts.push([x0 + (x1 - x0) * t, f(t)]) } return line(pts) }
// an open arrowhead at x, y pointing a way (1 right, -1 left; 'up', 'down'), its arms s units
const head = (x, y, way, s = 3) => way === 'up' || way === 'down'
  ? line([[x - s, y + (way === 'up' ? s : -s)], [x, y], [x + s, y + (way === 'up' ? s : -s)]])
  : line([[x - way * s, y - s], [x, y], [x - way * s, y + s]])

// A path of one tone, filled (the white where none is named); .fn a line that is read, .ln a line that is the subject,
// .wv a sound's strokes, .hl a hairline in its tone, .gd the grid's hairline; a group, what could move. A readout:
// <text>, its tone the second grey but where it is named; its anchor where it ends or stands in the middle
const el = (cls, d) => d ? `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
const ink = (...k) => k.filter(Boolean).join(' ')
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const ANCHOR = { start: '', end: ' text-anchor="end"', middle: ' text-anchor="middle"' }
const t = (x, y, s, { a = 'start', tone = '' } = {}) => s ? `<text${tone ? ` class="${tone}"` : ''} x="${n(x)}" y="${n(y)}"${ANCHOR[a]}>${esc(s)}</text>` : ''
// (a readout's width: the mono's advance, .6 em, each letter)
const wide = s => [...s].length * ADV

// THE DEVICE: its head, its field's grid (where asked), the figure, its foot. head: [left, right]; keys: each a word
// of the tool's own (a format, a value) or a glyph ({ glyph: (x, y) => path, w }); lit: the one set; read: the foot's
// readout at the right; grid: [columns, rows] of the faint grid over the field, or none
const device = ({ head: [hl, hr] = [], keys = [], lit = -1, read = '', grid = [10, 4] }, figure) => {
  let foot = '', x = X0
  keys.forEach((k, i) => {
    const w = typeof k === 'string' ? wide(k) + 12 : k.w, on = i === lit
    foot += el(ink('fn', on ? '' : 'g2'), pill(x, KEY, x + w, KEY + KH))
    foot += typeof k === 'string' ? t(x + w / 2, KB, k, { a: 'middle', tone: on ? 'w' : '' }) : el(ink(k.cls ?? 'fn', on ? '' : 'g1'), k.glyph(x + w / 2, KEY + KH / 2))
    x += w + 4
  })
  return t(M, HEAD, hl) + t(W - M, HEAD, hr, { a: 'end' }) + el('gd', `M${M} ${RULE}H${W - M}`)
    + (grid ? lattice(...grid) : '') + figure + (keys.length ? g('keys', foot) : '') + t(W - M, KB, read, { a: 'end' })
}
// the field's faint grid: so many columns and rows of hairlines over it, its edges not drawn
const lattice = (cols, rows) => {
  let d = ''
  for (let i = 1; i < cols; i++) d += `M${n(X0 + (X1 - X0) * i / cols)} ${Y0}V${Y1}`
  for (let j = 1; j < rows; j++) d += `M${X0} ${n(Y0 + (Y1 - Y0) * j / rows)}H${X1}`
  return el('gd', d)
}
const draw = (o, figure) => ({ viewBox: `0 0 ${W} ${H}`, svg: device(o, figure) })

// THE PARTS
// A sound: a fine stroke each STEP from x0 to x1 about its axis y, as loud as its envelope env(t) (t 0…1 along it),
// up and down each its own grain, read off its place (so two pieces of one sound meet), a few in the first grey; amp
// units each way at its loudest (or where `loud` is, when two sounds share a scale). Quieter than half a unit, none.
// The axis a hairline under it
const wave = (x0, x1, y, amp, env, { seed = 0, grain = .4, tone = '', step = STEP, axis = true, loud, dim = .38 } = {}) => {
  const at = []
  for (let x = Math.ceil(x0 / step) * step + step / 2; x <= x1 - step / 2 + 1e-9; x += step) at.push([x, env((x - x0) / (x1 - x0))])
  const top = loud ?? Math.max(...at.map(([, e]) => e))
  let lit = '', dimmed = ''
  for (const [x, e] of at) {
    const k = Math.round(x * 7.3) + seed, a = amp * clamp(e / top)
    const up = a * (1 - grain * rnd(k)), dn = a * (1 - grain * rnd(k + 101))
    if (up + dn < 1) continue
    const d = `M${n(x)} ${n(y - up)}V${n(y + dn)}`
    if (rnd(k + 211) < dim) dimmed += d; else lit += d
  }
  return el(ink('wv', tone), lit) + el(ink('wv', tone || 'g1', tone && 'dim'), dimmed) + (axis ? el(ink('hl', tone || 'g2'), `M${n(x0)} ${n(y)}H${n(x1)}`) : '')
}
// the divider, down the field at x, a source's result past it
const divider = (x, y0 = Y0 + 6, y1 = Y1 - 6) => el('fn g2', `M${n(x)} ${n(y0)}V${n(y1)}`)
// a tick at x on an axis at y, h long up (or down, h negative)
const ticks = (xs, y, h) => xs.map(x => `M${n(x)} ${n(y)}V${n(y - h)}`).join('')
// a piano roll's rows, x0 to x1, a semitone a row from the row whose middle is `foot` up, `h` tall, from midi `lo`
// for `rows` rows, as the editors draw them: a black key's row shaded, a hairline under each C
const BLACK = [1, 3, 6, 8, 10]
const roll = (x0, x1, foot, h, lo, rows) => {
  let shade = '', cs = ''
  for (let i = 0; i < rows; i++) {
    const m = lo + i, y = foot - i * h
    if (BLACK.includes(m % 12)) shade += box(x0, y - h / 2, x1, y + h / 2)
    if (m % 12 === 0) cs += `M${n(x0)} ${n(y + h / 2)}H${n(x1)}`
  }
  return el('sh', shade) + el('gd', cs)
}
// a note from x0 to x1 on the row whose middle is y, h tall, its ends round
const note = (x0, x1, y, h = 4) => pill(x0, y - h / 2, x1, y + h / 2, 1)
// a strip of film from y0 to y1 across the field: its edges, a row of holes along each, frames between, and under the
// frames its sound track (env, drawn small in a tone; none: the track empty, a hairline)
const film = (y0, y1, env, tone = 'g1') => {
  let holes = ''
  for (let x = X0 + 4; x < X1 - 2; x += 8) holes += pill(x, y0 + 3, x + 3.4, y0 + 6, .8) + pill(x, y1 - 6, x + 3.4, y1 - 3, .8)
  const top = y0 + 10, foot = y1 - 17, fw = (X1 - X0 - 8 - 3 * 5) / 4
  let frames = ''
  for (let i = 0; i < 4; i++) { const x = X0 + 4 + i * (fw + 5); frames += box(x, top, x + fw, foot) }
  return el('fn g1', `M${X0} ${y0}H${X1}M${X0} ${y1}H${X1}`) + el('g2', holes) + el('fn', frames)
    + (env ? wave(X0 + 4, X1 - 4, y1 - 11.5, 2.6, env, { seed: 23, tone, axis: false, grain: .2, dim: 0 }) : el('hl g2', `M${X0 + 4} ${y1 - 11.5}H${X1 - 4}`))
}
// keys drawn, not written: a wave's shape (the tone generator's), a dot (the recorder's), a few dots (a metronome's)
const shape = f => ({ w: 26, glyph: (x, y) => f(x - 7, x + 7, y, 3.4) })
const SHAPES = [
  shape((a, b, y, h) => curve(a, b, s => y - h * Math.sin(2 * Math.PI * s))),
  shape((a, b, y, h) => line([[a, y], [a, y - h], [(a + b) / 2, y - h], [(a + b) / 2, y + h], [b, y + h], [b, y]])),
  shape((a, b, y, h) => line([[a, y + h], [(a + b) / 2, y - h], [(a + b) / 2, y + h], [b, y - h]])),
  shape((a, b, y, h) => line([[a, y + h], [(a + b) / 2, y - h], [b, y + h]])),
]
const dots = (k, w = 24) => ({ w, cls: '', glyph: (x, y) => Array.from({ length: k }, (_, i) => circle(x + (i - (k - 1) / 2) * 4, y, 1.1)).join('') })

// Sounds, as envelopes over t 0…1
// a voice: syllables, each [where, how long, how loud], each struck quick and dying slower
const SAID = [[.05, .035, .7], [.13, .045, 1], [.22, .03, .55], [.36, .05, .9], [.45, .035, .7], [.53, .04, .45], [.68, .045, 1], [.77, .04, .8], [.91, .05, .6]]
const voice = (said = SAID) => s => Math.min(1, said.reduce((a, [p, w, v]) => a + v * hump(s, p, s < p ? w * .75 : w * 1.6), 0))
// a phrase: four bursts, each struck and dying
const phrase = voice([[.08, .05, .9], [.16, .03, .6], [.33, .045, .8], [.42, .03, .45], [.6, .05, 1], [.69, .03, .55], [.85, .045, .75], [.93, .025, .4]])
// a song's body: a bed, its swells, and a beat struck each sixteenth of it, the bar's first the loudest
const song = s => { const b = s * 16, k = Math.floor(b), f = b - k; return Math.min(1, .22 + .55 * Math.min(1, hump(s, .12, .08) + .7 * hump(s, .36, .08) + .95 * hump(s, .63, .09) + .6 * hump(s, .88, .06)) + (k % 4 ? .14 : .3) * Math.exp(-f / .22)) }
// notes struck, each [where, how loud], dying away over len (of t)
const struck = (on, len) => s => Math.max(0, ...on.map(([a, v]) => s < a ? 0 : v * Math.min(1, (s - a) / .012) * Math.exp(-(s - a) / len)))
// drums: a hit each 1/k of the span, the off-beats lighter, each dying fast
const hits = (k = 8) => s => { const b = Math.floor(s * k), f = s * k - b; return (b % 2 ? .55 : 1) * Math.exp(-f / .14) }

// (a log frequency axis from lo to hi Hz over x0…x1)
const logx = (x0, x1, lo, hi) => f => x0 + (x1 - x0) * Math.log(f / lo) / Math.log(hi / lo)
// (scientific pitch: a midi number's name, as the pages spell it; and its frequency at A4 = 440 Hz)
const NAME = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], named = m => NAME[m % 12] + (Math.floor(m / 12) - 1)
const hz = m => 440 * 2 ** ((m - 69) / 12)

const D = {
  // CONVERT
  // A file as it came, at the left, every sample a stroke; past the divider the same sound written in the format
  // chosen, coarser. Head: a source (WAV at 44.1 kHz, one of the rates the page offers) and what it becomes, MP3 at
  // 256 kbps (FORMATS' label, the bitrate selected by default). Keys: the formats the page writes, MP3 lit (its
  // default)
  'convert-audio': () => draw({ head: ['WAV 44.1 kHz', 'MP3 256 kbps'], keys: ['MP3', 'WAV', 'FLAC', 'M4A', 'OGG'], lit: 0 },
    g('flow', wave(X0, 128, YM, 46, phrase, { seed: 11 })) + divider(144) + el('fn g1', head(148, YM, 1, 3))
    + wave(160, X1, YM, 46, phrase, { seed: 11, step: 3.9, grain: .25, dim: .15 })),
  // A strip of film, its holes, its frames and under them its sound track; under it the sound drawn out of the track,
  // the same sound, whole. Head: a video it reads (MP4) and the codec of its track (AAC: the page's list). Keys: what
  // it saves, MP3 lit (the shell's default), at 256 kbps
  'extract-audio': () => draw({ head: ['MP4', 'AAC'], keys: ['MP3', 'WAV', 'FLAC', 'M4A', 'ALAC'], lit: 0, read: '256 kbps', grid: null },
    film(42, 96, voice()) + el('fn g1', `M144 101V113` + head(144, 113, 'down', 2.6)) + g('drop', wave(X0, X1, 136, 18, voice(), { seed: 23 }))),
  // The video's lanes as an editor lays them: its frames, copied as they are; under them its sound, taken out, a ghost;
  // under that the sound that goes in, an arrow up into its place. Head: the videos it takes (MP4, MOV). Keys: the
  // codecs it writes the new track in, AAC lit (the first)
  'video-audio': () => {
    let frames = ''
    for (let i = 0; i < 6; i++) { const x = X0 + i * 43.5; frames += box(x + .5, 44, x + 42, 68) + line([[x + 4, 64], [x + 15, 54], [x + 22, 60], [x + 29, 52], [x + 38, 64]]) }
    return draw({ head: ['MP4', 'MOV'], keys: ['AAC', 'Opus', 'ALAC', 'FLAC'], lit: 0, grid: null },
      el('fn g1', frames) + g('swap', wave(X0 + 18, X1, 96, 11, phrase, { seed: 41, tone: 'g2' }), wave(X0 + 18, X1, 134, 14, voice(), { seed: 9 }))
      + el('fn hot', `M${X0 + 6} 134V100` + head(X0 + 6, 100, 'up', 2.6)))
  },
  // Notes, a melody over a bass, each on its semitone's row of a piano roll (a black key's row shaded); past the divider the
  // sound they make, each note struck where it begins and dying away. Head: the file (MID) and what it becomes (MP3).
  // Keys: the rates it renders at, 44.1 kHz lit (its default); the tempo at 100 % (its default, as the page shows it)
  'midi-to-mp3': () => {
    const MEL = [[0, 3, 7], [3, 5, 9], [5, 8, 11], [8, 10, 9], [10, 14, 12], [14, 16, 11], [16, 19, 9], [19, 22, 7], [22, 26, 9], [26, 30, 7]], BASS = [[0, 10, 0], [10, 19, 3], [19, 30, 0]]
    const rh = 7.4, foot = 150, x = s => X0 + 4 + s * 108 / 30
    const on = [...MEL, ...BASS].map(([a]) => a / 30).filter((a, i, all) => all.indexOf(a) === i).map(a => [a, a ? .62 + .38 * rnd(a * 40) : 1])
    return draw({ head: ['MID', 'MP3'], keys: ['44.1 kHz', '48 kHz'], lit: 0, read: '100 %', grid: [10, 0] },
      roll(X0, 128, foot, rh, 60, 14) + g('notes', el('', [...MEL, ...BASS].map(([a, b, r]) => note(x(a) + .6, x(b) - .6, foot - r * rh)).join('')))
      + divider(144) + wave(160, X1, YM, 40, struck(on, .045), { seed: 3, grain: .3 }))
  },
  // A sung line at the left; past the divider the notes found in it, each on its semitone's row of a piano roll, where
  // it was sung and as long. Head: their range (D4 to C5, as the page reports a pitch range: the rows drawn) and the
  // file it writes (MID). Keys: the grids it quantizes to, 1/16 lit (its default); the shortest note it keeps, 128 ms
  // (its default)
  'audio-to-midi': () => {
    const SUNG = [[0, .12, 2], [.14, .25, 5], [.27, .36, 4], [.39, .55, 7], [.58, .7, 9], [.72, .84, 7], [.86, 1, 12]]
    const env = s => Math.max(0, ...SUNG.map(([a, b]) => ease(a, a + .02, s) * (1 - ease(b - .04, b, s)) * (.75 + .25 * Math.cos((s - a) * 30))))
    const rh = 7.4, foot = 150, x = s => 160 + s * (X1 - 160)
    const rows = SUNG.map(([, , r]) => r), range = `${named(60 + Math.min(...rows))}–${named(60 + Math.max(...rows))}`
    return draw({ head: [range, 'MID'], keys: ['1/8', '1/16', '1/32'], lit: 1, read: '128 ms', grid: [10, 0] },
      wave(X0, 128, YM, 40, env, { seed: 31 }) + divider(144) + roll(160, X1, foot, rh, 60, 14)
      + g('notes', el('', SUNG.map(([a, b, r]) => note(x(a) + .6, x(b) - .6, foot - r * rh)).join(''))))
  },
  // ANALYZE
  // A song's loudness block by block (each 400 ms, ITU-R BS.1770's momentary block), a stroke each from the floor:
  // quiet at its start, its choruses loud, a break between; on a scale of LUFS at the left; and the target across them,
  // set. Head: the song's integrated loudness, computed from the blocks drawn as BS.1770 gates and averages them, and
  // the true-peak ceiling (−1 dBTP, the first the page offers). Keys: the targets the page offers, −14 lit
  'loudness': () => {
    const x0 = 42, base = Y1, y = v => base - (v + 44) * (base - Y0) / 40, k = 77
    const lufs = i => { const s = (i + .5) / k; return -32 + 22 * Math.min(1, .15 + .55 * ease(.02, .22, s) + .5 * hump(s, .38, .12) + .55 * hump(s, .8, .13) - .45 * hump(s, .58, .06)) + 5 * (rnd(i * 3 + 1) - .5) }
    const L = Array.from({ length: k }, (_, i) => lufs(i)), mean = v => 10 * Math.log10(v.reduce((a, l) => a + 10 ** (l / 10), 0) / v.length)
    const kept = L.filter(l => l > -70), gate = mean(kept) - 10, integrated = mean(kept.filter(l => l > gate))
    let bars = '', dim = ''
    L.forEach((l, i) => { const d = `M${n(x0 + 1 + i * 3)} ${base}V${n(y(l))}`; rnd(i + 7) < .25 ? dim += d : bars += d })
    const scale = [-10, -20, -30, -40]
    return draw({ head: [`${num(integrated, 1)} LUFS`, '−1 dBTP'], keys: ['−14', '−16', '−18', '−23', '−24'], lit: 0, read: 'LUFS', grid: null },
      el('gd', scale.map(v => `M${x0} ${n(y(v))}H${X1}`).join('')) + scale.map(v => t(X0 + 20, y(v) + 3.4, num(v), { a: 'end' })).join('')
      + g('level', el('wv', bars), el('wv g1', dim)) + el('fn hot', `M${x0} ${n(y(-14))}H${X1}`))
  },
  // A song's spectrum as the page plots it: on a log scale of frequency (its lines at 50 Hz to 20 kHz, the decades
  // named), 90 dB from its peak to its floor; music's fall, cut off sharp at 16 kHz where a lossy coder stopped, the
  // floor past it; the cutoff found, dashed, as the page marks it. Head: the file's rate (44.1 kHz) and the cutoff
  // (16.0 kHz, as the page reports it). Foot: the plot's range, and the highest frequency the file could hold, its
  // Nyquist (22.1 kHz, as the page says it)
  'lossless-check': () => {
    const fx = logx(X0, X1, 20, 22050), y0 = Y0 + 2, y1 = Y1 - 12, dy = v => y0 + (y1 - y0) * -v / 90, cut = 16000
    // (music's spectrum: a swell in the bass, then falling some 4.4 dB an octave, a grain on it)
    const db = f => { const o = Math.log2(f / 500); return -6 - 4.4 * Math.max(0, o) + 2.4 * Math.min(0, o) + 5 * hump(Math.log2(f), Math.log2(80), .7) + 4.5 * (rnd(Math.round(f / 37)) - .5) }
    const pts = []
    for (let x = X0; x <= X1; x += 1) { const f = 20 * (22050 / 20) ** ((x - X0) / (X1 - X0)); pts.push([x, f < cut ? dy(Math.min(-2, db(f))) : dy(-84 + 3 * rnd(x))]) }
    const under = pts.filter((_, i) => i % 2 === 0).map(([x, y]) => `M${n(x)} ${y1}V${n(y + 1.5)}`).join('')
    const grid = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]
    return draw({ head: ['44.1 kHz', '16.0 kHz'], read: '22.1 kHz', grid: null },
      el('gd', grid.map(f => `M${n(fx(f))} ${y0}V${y1}`).join('') + [1, 2, 3].map(j => `M${X0} ${n(y0 + (y1 - y0) * j / 4)}H${X1}`).join(''))
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1 + 1, s, { a: 'middle' })).join('')
      + el('wv g2', under) + el('ln', line(pts)) + g('scan', el('fn hot dash', `M${n(fx(cut))} ${y0}V${y1}`)) + t(X0, KB, '90 dB'))
  },
  // The key and the tempo found: the circle of fifths, the twelve keys named round it (as the page spells them), the
  // majors' ring outside, their minors' inside; the key found lit (C), the keys beside it grey (a fifth either way, and
  // its minor); beside it the beat found in the music, a tick each eighth on a scale of seconds, two bars of four at
  // 120 BPM. Head: the key found as the page codes it (Camelot 8B: its table) and the tempo. Keys: what the page says
  // to mix it with, 8B lit (its neighbours: 7B, 9B, 8A)
  'key-bpm': () => {
    const cx = 64, cy = YM + 1, [r0, r1, r2, rl] = [17, 29, 42, 51], wd = k => [k * 30 - 15 + 1.2, k * 30 + 15 - 1.2]
    const FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'A♭', 'E♭', 'B♭', 'F']
    let rings = ''
    for (let k = 0; k < 12; k++) rings += wedge(cx, cy, r1, r2, ...wd(k)) + wedge(cx, cy, r0, r1 - 2.5, ...wd(k))
    const near = [11, 1].map(k => wedge(cx, cy, r1, r2, ...wd(k))).join('') + wedge(cx, cy, r0, r1 - 2.5, ...wd(0))
    const bx = 138, bw = X1 - bx, sx = s => bx + bw * s / 4, base = 146
    let tk = ''
    for (let e = 0; e <= 16; e++) tk += `M${n(sx(e / 4))} ${base}V${n(base - (e % 8 === 0 ? 16 : e % 2 === 0 ? 10 : 5))}`
    return draw({ head: ['8B', '120 BPM'], keys: ['8B', '7B', '9B', '8A'], lit: 0, grid: null },
      el('fn g2', rings) + el('g2', near) + g('found', el('hot', wedge(cx, cy, r1, r2, ...wd(0))))
      + FIFTHS.map((s, k) => { const [x, y] = at(cx, cy, rl, k * 30); return t(x, y + 3.4, s, { a: 'middle', tone: k ? '' : 'w' }) }).join('')
      + wave(bx, X1, 86, 30, hits(16), { seed: 5, grain: .3, axis: false }) + el('hl g2', `M${bx} ${base}H${X1}`) + g('beat', el('fn', tk))
      + [0, 1, 2, 3, 4].map(s => t(sx(s), Y1 + 1, s === 4 ? '4 s' : String(s), { a: s === 4 ? 'end' : 'middle' })).join(''))
  },
  // A tuner's scale on an arc, fifty cents either way of the note (as the page's meter): a tick each five cents,
  // longer each twenty-five, a fine one each cent inside it, the five either side of the note where the page calls it
  // in tune a band; the needle from
  // its pivot, standing 7 cents sharp. Head: the note heard (A4) and what the page says of it: its frequency, computed
  // (440 × 2^(7/1200) = 441.8 Hz) and its cents. Foot: the reference the page sets, A4 = 440 Hz
  'tuner': () => {
    const cx = 144, cy = 150, R = 86, a = c => c / 50 * 60, sharp = 7
    let tk = ''
    for (let c = -50; c <= 50; c += 5) { const len = c % 50 === 0 ? 9 : c % 25 === 0 ? 7 : 4; tk += line([at(cx, cy, R, a(c)), at(cx, cy, R - len, a(c))]) }
    let fine = ''
    for (let c = -49; c < 50; c++) if (c % 5) fine += line([at(cx, cy, R - 12, a(c)), at(cx, cy, R - 14.5, a(c))])
    return draw({ head: ['A4', `${(440 * 2 ** (sharp / 1200)).toFixed(1)} Hz +${sharp} ¢`], read: 'A4 = 440 Hz', grid: null },
      el('g2', wedge(cx, cy, R - 9, R, a(-5), a(5))) + el('fn', arc(cx, cy, R, a(-50), a(50)) + tk) + el('hl g1', fine) + el('hl g2', arc(cx, cy, R - 12, a(-50), a(50)))
      + [-50, -25, 0, 25, 50].map(c => { const [x, y] = at(cx, cy, R + (Math.abs(c) === 50 ? 17 : 10), a(c)); return t(x, y + 3, c > 0 ? `+${c}` : num(c), { a: 'middle' }) }).join('')
      + g('needle', el('ln hot', line([[cx, cy], at(cx, cy, R - 12, a(sharp))])), el('hot', circle(cx, cy, 2.6))))
  },
  // A spectrogram of two plucked notes, A2 then D3, on the page's log scale of frequency (the decades named at the
  // left): each note's harmonics at whole multiples of its pitch, closer the higher, as a log scale sets them, each a
  // row of short strokes, weaker the higher, fading as it sounds, the higher the sooner; each pluck's first moment a
  // smear across them; under it all the floor's faint grain. Head: the strongest frequency (110 Hz, as the page reports
  // it: the first note's fundamental, the loudest drawn) and the analysis' resolution at the window set and 44.1 kHz
  // (44100 / 2048 = 21.5 Hz, as the page reports it). Keys: the windows it offers, 2048 lit (its default); its
  // picture's range, 90 dB
  'spectrogram': () => {
    const x0 = 42, y0 = Y0 + 2, y1 = Y1 - 2, fy = f => y1 - (y1 - y0) * Math.log(f / 20) / Math.log(22050 / 20)
    const tones = ['', 'g1', 'g2'], rows = { '': '', g1: '', g2: '' }
    let smear = '', floor = ''
    for (const [f0, from, to, loudest] of [[110, x0 + 4, X1, 1], [146.83, x0 + 118, X1, .8]]) {
      for (let h = 1; f0 * h < 9000 && h <= 16; h++) {
        const y = fy(f0 * h), life = 1 / (.32 + .16 * (h - 1)), loud = loudest / (1 + .3 * (h - 1))
        for (let x = from + 3; x < to - 2; x += 4) {
          const e = loud * Math.exp(-(x - from) / (X1 - x0) / life * 2.4) * (.8 + .2 * rnd(h * 97 + x)), k = e > .5 ? '' : e > .24 ? 'g1' : e > .08 ? 'g2' : null
          if (k !== null) rows[k] += `M${n(x)} ${n(y)}H${n(x + 3)}`
        }
      }
      for (let y = fy(70); y > fy(12000); y -= 1.6) if (rnd(y * 13 + from) < .75) smear += `M${n(from)} ${n(y)}H${n(from + 1.5 + 2.5 * rnd(y + from))}`
    }
    for (let x = x0 + 2; x < X1; x += 4) for (let y = y0 + 2; y < y1; y += 3) if (rnd(x * 31 + y * 7) < .09) floor += `M${n(x)} ${n(y)}h1.6`
    return draw({ head: ['110 Hz', `${(44100 / 2048).toFixed(1)} Hz`], keys: ['1024', '2048', '4096'], lit: 1, read: '90 dB', grid: null },
      el('gd', [100, 1000, 10000].map(f => `M${x0} ${n(fy(f))}H${X1}`).join('')) + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(X0 + 20, fy(f) + 3.4, s, { a: 'end' })).join('')
      + g('cells', el('hl g2', floor), el('fn g2', smear), ...tones.slice().reverse().map(k => el(ink('fn', k), rows[k]))))
  },
  // A sweep sent (a sine whose pitch rises exponentially, as the page's log sweep does, drawn over a shorter span of
  // pitch) and, past the divider, what the room gave back: its response on a log scale (the decades named), 0 dB at
  // 1 kHz where the page levels it, set; the low end rolled off, a room's peaks and dips under 200 Hz, the top falling
  // away. Head: the sweep's span and length (20 Hz to 20 kHz in 3 s, as the page plays it). Keys: its levels, −10 dB lit
  // (its default); the rate it plays at, 48 kHz
  'measure': () => {
    const sweep = curve(X0, 104, s => YM - 26 * Math.sin(2 * Math.PI * 3 * (Math.exp(2.4 * s) - 1) / 2.4) * ease(0, .05, s) * (1 - ease(.95, 1, s)))
    const x0 = 132, fx = logx(x0, X1, 30, 20000), y0 = Y0 + 4, y1 = Y1 - 12, dy = v => (y0 + y1) / 2 - v * 2.4
    const db = f => { const o = Math.log2(f / 1000); return -14 * (1 - ease(Math.log2(30 / 1000), Math.log2(90 / 1000), o)) + 7 * hump(o, Math.log2(55 / 1000), .25) - 9 * hump(o, Math.log2(110 / 1000), .2) + 5 * hump(o, Math.log2(170 / 1000), .18) + 1.4 * Math.sin(o * 5) * (o > 0 ? .6 : 1) - 12 * ease(Math.log2(9000 / 1000), Math.log2(20000 / 1000), o) }
    const pts = []
    for (let x = x0; x <= X1; x += 1) { const f = 30 * (20000 / 30) ** ((x - x0) / (X1 - x0)); pts.push([x, dy(db(f) - db(1000))]) }
    return draw({ head: ['20 Hz – 20 kHz', '3 s'], keys: ['−20 dB', '−10 dB', '−4 dB'], lit: 1, read: '48 kHz', grid: null },
      el('ln', sweep) + el('hl g2', `M${X0} ${YM}H104`) + divider(118)
      + el('gd', [100, 1000, 10000].map(f => `M${n(fx(f))} ${y0}V${y1}`).join('') + `M${x0} ${n(dy(0))}H${X1}`)
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1 + 1, s, { a: 'middle' })).join('')
      + g('sweep', el('ln', line(pts))) + el('hot', circle(fx(1000), dy(0), 2.2)))
  },
  // A chirp sent (the page's: a sweep up from 500 Hz to 10 kHz in 100 ms, its strokes closer as it rises) and the
  // same chirp heard back through the microphone, later and weaker, on one clock; between their starts the delay
  // found. Head: the chirp. Keys: the levels the page plays it at, −12 dBFS lit (its default)
  'latency': () => {
    const sx = 26, ms = 1.5, chirp = (x0, y, amp, tone) => {
      // (a stroke at each crest of a linear chirp over its 100 ms, drawn slower: its crests 8 units apart at its start,
      // 1.6 at its end; crest k where f0 τ + (f1 − f0) τ² / 2L = k)
      const L = 100 * ms, f0 = 1 / 8, f1 = 1 / 1.6, q = (f1 - f0) / (2 * L)
      let d = ''
      for (let k = 0; ; k++) { const tau = (-f0 + Math.sqrt(f0 * f0 + 4 * q * k)) / (2 * q); if (tau > L) break; const e = Math.min(1, (k + 1) / 3) * (1 - ease(.9, 1, tau / L)); d += `M${n(x0 + tau)} ${n(y - amp * e)}V${n(y + amp * e)}` }
      return el(ink('wv', tone), d)
    }
    const late = 34
    return draw({ head: ['500 Hz – 10 kHz', '100 ms'], keys: ['−24', '−18', '−12', '−6'], lit: 2, read: 'dBFS', grid: null },
      el('hl g2', `M${sx} 70H${X1}M${sx} 128H${X1}`) + chirp(sx, 70, 16) + g('echo', chirp(sx + late * ms, 128, 10, 'g1'))
      + el('gd', [0, 25, 50, 75, 100, 125, 150].map(v => `M${n(sx + v * ms)} ${Y0}V${Y1 - 10}`).join(''))
      + [0, 50, 100, 150].map(v => t(sx + v * ms, Y1 + 1, v === 150 ? '150 ms' : String(v), { a: 'middle' })).join('')
      + el('fn hot', `M${sx} 99H${n(sx + late * ms)}` + head(sx, 99, -1, 2.6) + head(sx + late * ms, 99, 1, 2.6)))
  },
  // Speech, a few words, on a scale of seconds; under it what was said, a dash a word, as long as the word, under where
  // it was said; over the words the cue they make, from its first word's start to its last's end. Head: that cue's
  // times as an SRT file writes them (computed from the scale). Keys: the files it writes, SRT lit; the model it loads
  // by default (Base, 136 MB)
  'transcribe': () => {
    const WORDS = [[1.02, 1.38], [1.46, 1.9], [1.98, 2.2], [2.5, 2.96], [3.04, 3.3], [3.42, 3.82], [3.88, 4.2]], sx = s => X0 + (X1 - X0) * s / 5
    const env = voice(WORDS.flatMap(([a, b], k) => [[(a + (b - a) * .3) / 5, (b - a) * .3 / 5, .85 + .15 * rnd(k)], [(a + (b - a) * .75) / 5, (b - a) * .22 / 5, .55 + .3 * rnd(k + 9)]]))
    const srt = s => `00:00:0${Math.floor(s)},${String(Math.round((s % 1) * 1000)).padStart(3, '0')}`
    const [s0, s1] = [WORDS[0][0], WORDS.at(-1)[1]]
    return draw({ head: [srt(s0), srt(s1)], keys: ['TXT', 'SRT', 'VTT'], lit: 1, read: '136 MB', grid: null },
      wave(X0, X1, 74, 28, env, { seed: 13 })
      + el('fn g1', `M${n(sx(s0))} 112V108H${n(sx(s1))}V112`) + g('words', el('ln', WORDS.map(([a, b]) => `M${n(sx(a) + 1)} 122H${n(sx(b) - 1)}`).join('')))
      + el('hl g2', `M${X0} 146H${X1}`) + el('fn g2', ticks([0, 1, 2, 3, 4, 5].map(sx), 146, 4)))
  },
  // EDIT
  // A voice in a hiss: specks round it, its quiet filled with noise; past the divider the voice alone, clean. Head:
  // what it saves by default (MP3 at 256 kbps). Keys: its thirteen methods, the first, the classifier's own choice, lit
  // (their names are words, so the keys are bare)
  'denoise': () => {
    const said = voice(), noisy = s => Math.max(said(s), .2 + .12 * rnd(Math.round(s * 400)))
    let specks = ''
    for (let x = X0 + 1; x < 128; x += 2.2) for (let y = Y0 + 4; y < Y1 - 4; y += 2.2) {
      const k = Math.round(x * 71 + y * 131), d = Math.abs(y - YM), loud = 38 * said((x - X0) / (128 - X0))
      if (d > loud * .75 && rnd(k) < .3 * (1 - ease(10, 44, d - loud * .5))) specks += circle(x + .8 * rnd(k + 3), y + .8 * rnd(k + 5), .45 + .3 * rnd(k + 9))
    }
    return draw({ head: ['MP3', '256 kbps'], keys: Array.from({ length: 13 }, () => dots(1, 12)), lit: 0 },
      g('hiss', el('g1', specks)) + wave(X0, 128, YM, 38, noisy, { seed: 17 }) + divider(144) + wave(160, X1, YM, 38, said, { seed: 17 }))
  },
  // A held tone's first three harmonics, each wavering as far as its multiple (wow slow, flutter quick); past the
  // divider the same three made steady. Head: wow's band (under about 6 Hz, as the page defines it) and the speed it is
  // brought back to (100 % of nominal). Keys: its three methods, the second lit, locking to a reference tone (their
  // names are words); that tone's frequency, 50 Hz, its default
  'dewow': () => {
    const dev = x => .5 * Math.sin(2 * Math.PI * x / 64) + .14 * Math.sin(2 * Math.PI * x / 9)
    const ys = [134, 98, 62], harm = k => el(ink('ln', ['', 'g1', 'g2'][k - 1]), curve(X0, 128, s => ys[k - 1] - k * 6 * dev(X0 + 114 * s)) + `M160 ${ys[k - 1]}H${X1}`)
    return draw({ head: ['< 6 Hz', '100 %'], keys: [dots(1), dots(1), dots(1)], lit: 1, read: '50 Hz', grid: [10, 4] },
      g('wobble', harm(3), harm(2), harm(1)) + divider(144))
  },
  // A tune's notes on their semitones' rows of a piano roll, where they were left as ghosts; the same tune three
  // semitones higher and a little quicker (105 %), white, each over its ghost. Head: the two set as the page reports
  // them (+3 st, 105 %). Foot: its two sliders, each its knob where it is set (−12 to +12 semitones, 50 to 200 %)
  'pitch-tempo': () => {
    const TUNE = [[0, 7, 0], [8, 15, 2], [16, 23, 4], [24, 29, 3], [30, 37, 5], [38, 45, 7], [46, 53, 6], [54, 67, 9]]
    const rh = 5.8, foot = 150, up = 3, k = 1 / 1.05, x = s => X0 + 4 + s * (X1 - X0 - 8) / 67
    const slider = (x0, x1, v, lo, hi, mid) => { const kx = x0 + (x1 - x0) * (v - lo) / (hi - lo); return el('fn g2', `M${x0} ${KEY + KH / 2}H${x1}` + ticks([x0, mid, x1], KEY + KH / 2 + 3, 6)) + el('', pill(kx - 3, KEY + 1, kx + 3, KEY + KH - 1, 1.5)) }
    return draw({ head: ['+3 st', '105 %'], grid: [10, 0] },
      roll(X0, X1, foot, rh, 60, 19) + el('g2', TUNE.map(([a, b, r]) => note(x(a) + .6, x(b) - .6, foot - r * rh, 3.6)).join(''))
      + g('step', el('', TUNE.map(([a, b, r]) => note(x(k * a) + .6, x(k * b) - .6, foot - (r + up) * rh, 3.6)).join('')))
      + slider(X0, 128, up, -12, 12, (X0 + 128) / 2) + slider(160, X1, 105, 50, 200, 160 + (X1 - 160) * 50 / 150))
  },
  // A talk with its pauses, on a scale of seconds, a ghost; under it the same talk, its pauses longer than 0.5 s
  // shortened to 0.25 s (the page's defaults), each phrase drawn on toward the one before it, each join marked. Head: its length before
  // and after, computed (4.0 s, 2.9 s). Keys: the pauses it looks for, longer than 0.5 s lit; what it leaves, 0.25 s
  'desilence': () => {
    const P = [[.1, 1], [1.9, 2.7], [3.4, 4]], sx = s => X0 + (X1 - X0) * s / 4, env = s => ease(0, .08, s) * (1 - ease(.75, 1, s)) * (.4 + .6 * hump(s, .3, .25)) * (.6 + .4 * Math.abs(Math.sin(s * 11 + 1)))
    let shift = 0, prev = 0
    const Q = P.map(([a, b]) => { const gap = a - prev; if (gap > .5) shift += gap - .25; prev = b; return [a - shift, b - shift] })
    const was = P.at(-1)[1], now = Q.at(-1)[1]
    return draw({ head: [`${was.toFixed(1)} s`, `${now.toFixed(1)} s`], keys: ['0.3', '0.5', '0.75', '1', '2'], lit: 1, read: '0.25 s', grid: null },
      P.map(([a, b], k) => wave(sx(a), sx(b), 66, 14, env, { seed: 19 + 40 * k, tone: 'g2', axis: false })).join('') + el('hl g2', `M${X0} 66H${X1}`)
      + el('hl g2 dash', P.map(([a], k) => a === Q[k][0] ? '' : `M${n(sx(a))} 82L${n(sx(Q[k][0]))} 112`).join(''))
      + el('fn g1', Q.slice(1).map(([a], k) => { const m = sx((Q[k][1] + a) / 2); return P[k + 1][0] === a ? '' : head(m - 1.5, 128, 1, 2.4) + head(m + 1.5, 128, -1, 2.4) }).join(''))
      + g('close', ...Q.map(([a, b], k) => wave(sx(a), sx(b), 128, 14, env, { seed: 19 + 40 * k, axis: false })), el('hl g2', `M${X0} 128H${n(sx(now))}`))
      + el('fn g2', ticks([0, 1, 2, 3, 4].map(sx), Y1, 4)))
  },
  // A song as two lanes, its voice over the rest; past the divider the rest alone, the voice taken out of it left a
  // ghost. Head: the model it loads by default (SCNet, 13 MB) and how clean its vocals come (9.88 dB SDR, median on
  // MUSDB18's test previews, as the page reports it). Keys: what it saves, MP3 lit (its default), at 256 kbps
  'vocal-remover': () => {
    const sung = voice(), rest = s => .62 + .2 * Math.sin(s * 19) * Math.cos(s * 5) + .18 * hits(8)(s)
    return draw({ head: ['13 MB', '9.88 dB'], keys: ['MP3', 'WAV', 'FLAC'], lit: 0, read: '256 kbps' },
      wave(X0, 128, 68, 16, sung, { seed: 5 }) + wave(X0, 128, 128, 16, rest, { seed: 9, grain: .3 }) + divider(144)
      + g('taken', wave(160, X1, 68, 16, sung, { seed: 5, tone: 'g2' })) + wave(160, X1, 128, 16, rest, { seed: 9, grain: .3 }))
  },
  // A song at the left; past the divider the four stems it is split into, a lane each, each its separation's score at
  // its end (the page's SDR for each with SCNet: vocals 9.88, drums 9.43, bass 8.35, other 6.15 dB). Head: the model
  // (13 MB) and the scores' unit. Keys: what it saves, WAV lit (its first), 16-bit
  'stem-splitter': () => {
    const said = voice(), drums = hits(16), bass = struck(Array.from({ length: 8 }, (_, k) => [k / 8, .75 + .25 * rnd(k)]), .1)
    const pad = s => .12 + .7 * (hump(s, .2, .1) + hump(s, .55, .11) + .8 * hump(s, .88, .07))
    const mix = s => Math.min(1, .65 * song(s) + .4 * said(s)), lanes = [52, 82, 112, 142], x0 = 124, x1 = 236
    return draw({ head: ['13 MB', 'dB'], keys: ['WAV', 'FLAC', 'MP3'], lit: 0, read: '16-bit' },
      wave(X0, 98, YM, 40, mix, { seed: 2 }) + divider(111) + g('lane',
        wave(x0, x1, lanes[0], 10, said, { seed: 3 }), wave(x0, x1, lanes[1], 10, drums, { seed: 9, grain: .2 }),
        wave(x0, x1, lanes[2], 10, bass, { seed: 29, grain: .25 }), wave(x0, x1, lanes[3], 10, pad, { seed: 7 }))
      + ['9.88', '9.43', '8.35', '6.15'].map((v, k) => t(X1, lanes[k] + 3.4, v, { a: 'end' })).join(''))
  },
  // Speech's melody as the editor draws it: a row each semitone, the black keys' rows shaded, C and G named at the
  // left; a syllable a note on the row of its centre, its pitch through it a line over it; one syllable lifted from F3
  // to A3, where it was left a ghost. Head: the lifted syllable as the editor names it (A3, 220.0 Hz: noteToHz). Keys:
  // its engines, the first, automatic, lit (their names are words); the move, F3 to A3
  'prosody': () => {
    const lo = 47, rows = 14, rh = (Y1 - Y0 - 4) / rows, y = m => Y1 - 2 - (m - lo + .5) * rh, x0 = 40
    let shade = ''
    for (let m = lo; m < lo + rows; m++) if (BLACK.includes(m % 12)) shade += box(x0, y(m) - rh / 2, X1, y(m) + rh / 2)
    // (each syllable its centre, in semitones, and how far its pitch moves through it; a phrase falling to its end)
    const SYL = [[52.2, 1.4], [54.6, .8], [56, -1], [53, -.8], [54.4, 1], [53.2, -.8], [51.6, -1], [50.4, -1.6]]
    const slot = (X1 - x0 - 4) / SYL.length, lift = 3, from = 53, to = 57
    let notes = '', contour = '', ghost = '', lifted = ''
    SYL.forEach(([c, d], k) => {
      const a = x0 + 4 + k * slot + 2, b = a + slot * .8, dm = k === lift ? to - from : 0
      const pitch = m => u => y(c + m + d * (u - .5) + .3 * Math.sin(u * 6 + k * 2)), block = m => pill(a, y(c + m) - rh * .42, b, y(c + m) + rh * .42, 1.5)
      if (k === lift) { ghost += block(0) + curve(a, b, pitch(0)); lifted += block(dm) } else notes += block(0)
      contour += curve(a, b, pitch(dm))
    })
    return draw({ head: [named(to), `${hz(to).toFixed(1)} Hz`], keys: [dots(1), dots(1), dots(1)], lit: 0, read: `${named(from)} → ${named(to)}`, grid: null },
      el('sh', shade) + el('gd', [48, 55, 60].map(m => `M${x0} ${n(y(m) + rh / 2)}H${X1}`).join('')) + [48, 55, 60].map(m => t(X0 + 20, y(m) + 3.4, named(m), { a: 'end' })).join('')
      + el('g2', notes) + el('fn g2', ghost) + g('drag', el('hot', lifted)) + el('ln', contour))
  },
  // MAKE
  // A bar's beats round a ring, numbered, its eighths between them, the beat sounding lit; beside it the clicks it
  // plays on a scale of seconds, the bar's first the tallest, a beat's taller than an eighth's. Head: its tempo (120
  // BPM, its default) and a beat's length at it (60 000 / 120 = 500 ms). Keys: the clicks a beat (one, two, three,
  // four: none, eighths, triplets, sixteenths), two lit; the tempos it keeps
  'metronome': () => {
    const cx = 60, cy = YM + 2, parts = { '': '', g2: '' }, lit = 2
    for (let k = 0; k < 8; k++) if (k !== lit * 2) parts[k % 2 ? 'g2' : ''] += k % 2 ? wedge(cx, cy, 30, 38, k * 45 - 14, k * 45 + 14) : wedge(cx, cy, 26, 42, k * 45 - 18, k * 45 + 18)
    const bx = 128, sx = s => bx + (X1 - bx) * s / 2, base = 140
    let clicks = ''
    for (let e = 0; e < 8; e++) clicks += `M${n(sx(e / 4))} ${base}V${n(base - (e === 0 ? 46 : e % 2 ? 14 : 28))}`
    return draw({ head: ['120 BPM', `${60000 / 120} ms`], keys: [dots(1), dots(2), dots(3), dots(4)], lit: 1, read: '20 – 300 BPM', grid: null },
      el('', parts['']) + el('g2', parts.g2) + g('beat', el('hot', wedge(cx, cy, 26, 42, lit * 2 * 45 - 18, lit * 2 * 45 + 18)))
      + [1, 2, 3, 4].map(b => { const [x, y] = at(cx, cy, 51, (b - 1) * 90); return t(x, y + 3.4, String(b), { a: 'middle', tone: b === lit + 1 ? 'w' : '' }) }).join('')
      + el('hl g2', `M${bx} ${base}H${X1}`) + el('fn', clicks) + el('fn g2', ticks([0, .5, 1, 1.5, 2].map(sx), base + 4, 4))
      + [0, .5, 1, 1.5, 2].map(s => t(sx(s), Y1 + 1, s === 2 ? '2 s' : String(s), { a: s === 2 ? 'end' : 'middle' })).join(''))
  },
  // A take written as it comes in, on a scale of seconds, up to the head; past it the time still to come, empty. Head:
  // the time it has run as the page shows it (0:07, read off the scale) and the rate it records at (usually 48 kHz,
  // as the page says). Keys: the record key, red; what it saves, MP3 lit (its default), at 256 kbps
  'recorder': () => {
    const sx = s => X0 + 26 * s, now = 7
    return draw({ head: [`0:0${now}`, '48 kHz'], keys: [{ w: 22, cls: 'rec', glyph: (x, y) => circle(x, y, 3.6) }, 'MP3', 'WAV', 'FLAC'], lit: 1, read: '256 kbps', grid: null },
      wave(X0, sx(now), YM - 4, 36, s => voice()(s * .78), { seed: 7 }) + el('hl g2 dash', `M${n(sx(now))} ${YM - 4}H${X1}`)
      + el('fn g2', ticks(Array.from({ length: 11 }, (_, s) => sx(s)), Y1, 4)) + g('pen', el('fn rec', `M${n(sx(now))} ${Y0 + 2}V${Y1 - 8}`), el('rec', circle(sx(now), Y0 + 2, 2.2))))
  },
  // A tone, its default (A4, 440 Hz, a sine), on a scale of milliseconds: two periods and a little more, one period
  // bracketed (1000 / 440 = 2.27 ms). Keys: its shapes, drawn, the sine lit; the level it plays at by default, −18 dBFS
  'tone-generator': () => {
    const sx = ms => X0 + (X1 - X0) * ms / 5, f = .44, amp = 36, y = YM - 6, p = 1 / f
    return draw({ head: ['440 Hz', 'A4'], keys: SHAPES, lit: 0, read: '−18 dBFS', grid: [10, 4] },
      el('ln', curve(X0, X1, s => y - amp * Math.sin(2 * Math.PI * f * 5 * s))) + el('hl g2', `M${X0} ${y}H${X1}`)
      + el('fn g1', `M${n(sx(p / 4))} ${y - amp - 8}H${n(sx(p + p / 4))}` + ticks([sx(p / 4), sx(p + p / 4)], y - amp - 5, 6)) + t(sx(p * .75), y - amp - 11, `${p.toFixed(2)} ms`, { a: 'middle' })
      + [0, 1, 2, 3, 4, 5].map(ms => t(sx(ms), Y1 + 1, ms === 5 ? '5 ms' : String(ms), { a: ms === 5 ? 'end' : ms === 0 ? 'start' : 'middle' })).join(''))
  },
}

export default Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()]))

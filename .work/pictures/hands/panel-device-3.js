// The set "panel" as the third devices (home/pictures/panel.js as it stood 17 Nov 07:46, copied whole, its default export
// the pictures by slug as the workshop reads them; with panel-device-3.css, panel.css then). Its video pair stacked:
// the film over the sound drawn out of it, the old track over the new
// The tools' pictures, "panel": each tool a device, a black panel on the sheet, its processing drawn on it (the hand
// the owner asked for 16 Nov, after a sheet of black devices on a light ground: "so fine and aesthetic, there's charm
// in them. Each device shows some kind of processing in it", with the clarity of the paper hand's figures before it;
// drawn again smaller the same night, after a sheet of devices that carry their options on their title's line. Every
// earlier hand is the workshop's, .work/pictures/hands/).
//
// The system, held by every device:
//   box      W × H units, one size for every tool; at a 1440 px window a unit is about a pixel (four across in the
//            tray, 220 px each). The margin M on every side
//   grid     under everything, a soft regular grid of hairlines (1 px at any size, panel.css), one for all: a line
//            each GRID units from the device's middle both ways, so the divider stands on one and every wave's bars
//            fall between its lines the same way in every device
//   head     the line of chrome at the top, on HB: a readout at the left, white; at the right the tool's keys, its
//            modes, formats or targets, each its word in the grey, the one set lit, a white chip with its word cut in
//            the dark (keys drawn, not written, where their names are words); a tool with none, a second readout there
//   foot     where it says something true and useful, a second line set as the head is, at the foot, on FB: what the
//            halves are (a source's form and its result's), or a second setting of the tool's; else none, and the
//            field runs on to the margin
//   field    between them, X0 to X1 across, Y0 to Y1 (Y1F over a foot) down: what the tool does to a sound, drawn as an
//            instrument plots it. Where it turns one thing into another, the source is the left half and the result
//            the right, the divider white at the device's middle between them, nothing between: the source runs up to
//            it and the result begins at it. An axis only where the figure is read against it, its figures at the
//            field's foot
//   type     one size (9 units, panel.css), Geist Mono: numbers, units, a format's name, a note's name, a key's code,
//            never a word. Each value the tool's own (what its page shows, sets or computes, a constant with its
//            source, or read off the drawing's own scale), named where it is drawn
//   wave     one wave everywhere: a bar of one width (1 unit) at one pitch (2 units), on the device's own lattice (a
//            bar at every odd unit, a divider at an even one), every bar of a wave white; a wave taken away, or the
//            one that was there before, the same bars all in the grey
//   lines    a hairline (the grid, an axis: 1 px at any size), a fine line that is read (1 unit: a divider, a tick,
//            an outline), a line that is the subject (1.5: a response, a sine, a contour)
//   inks     white and one grey (.g); the cyan (.hot) once at most, on what is lit, set or found; red (.rec) on the
//            recorder alone
// No two alike at a glance. What could move has a class of its own (panel.css lists them); nothing moves yet. A tool's
// picture is found by its slug; where it stands on the home is its shelf's order
export const W = 216, H = 136
const M = 10, X0 = M, X1 = W - M, XM = W / 2, Y0 = 28, Y1 = H - M, YM = (Y0 + Y1) / 2, Y1F = 110, YMF = (Y0 + Y1F) / 2
// (the head's baseline and its chips; the foot's, as far from the device's foot as the head's are from its top)
const HB = 17.3, CHIP = [8.5, 19.5], FCHIP = [H - CHIP[1], H - CHIP[0]], FB = FCHIP[0] + HB - CHIP[0], ADV = 9 * .6, PITCH = 2, GRID = 12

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
// a box with round corners, r
const rounded = (x0, y0, x1, y1, r) => `M${n(x0 + r)} ${n(y0)}H${n(x1 - r)}A${r} ${r} 0 0 1 ${n(x1)} ${n(y0 + r)}V${n(y1 - r)}A${r} ${r} 0 0 1 ${n(x1 - r)} ${n(y1)}H${n(x0 + r)}A${r} ${r} 0 0 1 ${n(x0)} ${n(y1 - r)}V${n(y0 + r)}A${r} ${r} 0 0 1 ${n(x0 + r)} ${n(y0)}z`
// a ring's piece, r0 to r1, a0 to a1
const wedge = (cx, cy, r0, r1, a0, a1) => {
  const l = a1 - a0 > 180 ? 1 : 0, [x0, y0] = at(cx, cy, r1, a0), [x1, y1] = at(cx, cy, r1, a1), [x2, y2] = at(cx, cy, r0, a1), [x3, y3] = at(cx, cy, r0, a0)
  return `M${n(x0)} ${n(y0)}A${n(r1)} ${n(r1)} 0 ${l} 1 ${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}A${n(r0)} ${n(r0)} 0 ${l} 0 ${n(x3)} ${n(y3)}z`
}
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = at(cx, cy, r, a0), [x1, y1] = at(cx, cy, r, a1); return `M${n(x0)} ${n(y0)}A${n(r)} ${n(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${n(x1)} ${n(y1)}` }
// a curve through f(t), t 0…1 from x0 to x1, a point each unit
const curve = (x0, x1, f) => { const pts = [], k = Math.max(2, Math.round(x1 - x0)); for (let i = 0; i <= k; i++) { const t = i / k; pts.push([x0 + (x1 - x0) * t, f(t)]) } return line(pts) }
// an open arrowhead at x, y pointing a way (1 right, -1 left; 'up', 'down'), its arms s units
const head = (x, y, way, s = 2.4) => way === 'up' || way === 'down'
  ? line([[x - s, y + (way === 'up' ? s : -s)], [x, y], [x + s, y + (way === 'up' ? s : -s)]])
  : line([[x - way * s, y - s], [x, y], [x - way * s, y + s]])
// ticks at xs on an axis at y, h long up (down, h negative)
const ticks = (xs, y, h) => xs.map(x => `M${n(x)} ${n(y)}V${n(y - h)}`).join('')

// A path of one tone, filled (the white where none is named); .fn a line that is read, .ln a line that is the subject,
// .wv a wave's bars, .hl a hairline; .cut the panel's own dark, cut out of what lies under it; a group, what could
// move. A readout: <text>, white but where it is named; its anchor where it ends or stands in the middle
const el = (cls, d) => d ? `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
const ink = (...k) => k.filter(Boolean).join(' ')
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const ANCHOR = { start: '', end: ' text-anchor="end"', middle: ' text-anchor="middle"' }
const t = (x, y, s, { a = 'start', tone = '' } = {}) => s ? `<text${tone ? ` class="${tone}"` : ''} x="${n(x)}" y="${n(y)}"${ANCHOR[a]}>${esc(s)}</text>` : ''
// (a readout's width: the mono's advance, .6 em, each letter)
const wide = s => [...s].length * ADV

// THE DEVICE: its grid, its head, its foot where it has one, and the figure. A line of chrome, at baseline y with its
// chips between cy: read, the readout at the left (mark: a sign before it, { w, d, cls }); keys, each a word of the
// tool's own (a format, a value) or a glyph ({ glyph: (x, y) => path, w, stroke }); lit, the one set; right, a second
// readout where there are no keys. The head and the foot are one group, so a device too small to hold their readouts
// loses them whole (panel.css)
const row = (y, cy, { read = '', mark, keys = [], lit = -1, right = '' }) => {
  let x = X1, chrome = ''
  const laid = keys.map(k => ({ k, w: typeof k === 'string' ? wide(k) + 6 : k.w })).reverse()
  laid.forEach(({ k, w }, i) => {
    x -= w; const on = keys.length - 1 - i === lit
    if (on) chrome += el('chip', rounded(x, cy[0], x + w, cy[1], 2))
    chrome += typeof k === 'string' ? t(x + w / 2, y, k, { a: 'middle', tone: on ? 'on' : 'g' }) : el(ink(k.stroke && 'fn', on ? 'cut' : 'g'), k.glyph(x + w / 2, (cy[0] + cy[1]) / 2))
    x -= 3
  })
  const lead = mark ? mark.w : 0
  if (keys.length && M + lead + wide(read) + 8 > x) throw Error(`panel: "${read}" runs into its keys`)
  if (right && M + lead + wide(read) + 8 > X1 - wide(right)) throw Error(`panel: "${read}" runs into "${right}"`)
  return (mark ? el(mark.cls, mark.d) : '') + t(M + lead, y, read) + (keys.length ? g('keys', chrome) : t(X1, y, right, { a: 'end' }))
}
// (the grid: a hairline each GRID units from the middle both ways, the device's edges not drawn)
const GRIDS = (() => { let d = ''; for (let x = XM % GRID; x < W; x += GRID) if (x > 0) d += `M${x} 0V${H}`; for (let y = (H / 2) % GRID; y < H; y += GRID) if (y > 0) d += `M0 ${y}H${W}`; return el('gd', d) })()
const device = ({ foot, ...head }, figure) => GRIDS + g('chrome', row(HB, CHIP, head), foot ? row(FB, FCHIP, foot) : '') + figure
const draw = (o, figure) => ({ viewBox: `0 0 ${W} ${H}`, svg: device(o, figure) })

// THE PARTS
// The wave: a bar at every odd unit from x0 to x1 (two even units: a divider's place), about its axis y, as loud as its
// envelope env(t) (t 0…1 along it), up and down each its own grain, read off its place, so two pieces of one sound
// meet; amp units each way at its loudest (or where `loud` is, when two sounds share a scale); half a unit each way
// at the least, so a quiet stretch is still the wave. tone: the grey for a wave taken away or one that was; dots: the
// bar's body a column of dots at the same pitch (a sound written in another form)
const wave = (x0, x1, y, amp, env, { seed = 0, grain = .35, tone = '', loud, dots = false } = {}) => {
  const xs = []
  for (let x = Math.ceil((x0 - 1) / PITCH) * PITCH + 1; x <= x1 - 1 + 1e-9; x += PITCH) xs.push(x)
  const at = xs.map(x => [x, env((x - x0) / (x1 - x0))]), top = loud ?? Math.max(...at.map(([, e]) => e))
  let d = ''
  for (const [x, e] of at) {
    const k = Math.round(x * 7.3) + seed, a = amp * clamp(e / top)
    const up = Math.max(.5, a * (1 - grain * rnd(k))), dn = Math.max(.5, a * (1 - grain * rnd(k + 101)))
    if (!dots) d += `M${n(x)} ${n(y - up)}V${n(y + dn)}`
    else for (let v = -Math.floor(up / PITCH) * PITCH; v <= dn + 1e-9; v += PITCH) d += circle(x, y + v, .55)
  }
  return dots ? el(tone, d) : el(ink('wv', tone), d)
}
// the divider, white, down the field at the device's middle (an even unit, a line of the grid)
const divider = (y1 = Y1, y0 = Y0) => el('fn', `M${XM} ${n(y0)}V${n(y1)}`)
// a piano's keys down a column, x0 to x1, a semitone a row from the row whose middle is `foot` up, `h` tall, from midi
// `lo` for `rows` rows: the white keys white, as tall as their row and half of each black row beside them, a hair
// between two; the black keys cut in the panel's dark over them, three fifths as long, from the side `black` names
const BLACK = [1, 3, 6, 8, 10]
const keyboard = (x0, x1, foot, h, lo, rows, black = 'left') => {
  let white = '', cut = ''
  const top = foot - (rows - .5) * h, bottom = foot + h / 2, b0 = black === 'left' ? x0 : x1 - (x1 - x0) * .6, b1 = black === 'left' ? x0 + (x1 - x0) * .6 : x1
  for (let i = 0; i < rows; i++) {
    const m = lo + i, y = foot - i * h
    if (BLACK.includes(m % 12)) { cut += box(b0, y - h / 2 + .3, b1, y + h / 2 - .3); continue }
    const up = BLACK.includes((m + 1) % 12) ? h / 2 : 0, down = BLACK.includes((m + 11) % 12) ? h / 2 : 0
    white += box(x0, Math.max(top, y - h / 2 - up) + .35, x1, Math.min(bottom, y + h / 2 + down) - .35)
  }
  return el('', white) + el('cut', cut)
}
// a note from x0 to x1 on the row whose middle is y, h tall
const note = (x0, x1, y, h) => rounded(x0, y - h / 2, x1, y + h / 2, .8)
// a row of rows' middles: the row of midi m, `foot` the middle of the row of midi `lo`, h tall
const rowOf = (foot, h, lo) => m => foot - (m - lo) * h

// keys drawn, not written: a wave's shape (the tone generator's), a few dots (a metronome's clicks a beat)
const shape = f => ({ w: 18, stroke: true, glyph: (x, y) => f(x - 5, x + 5, y, 2.6) })
const SHAPES = [
  shape((a, b, y, h) => curve(a, b, s => y - h * Math.sin(2 * Math.PI * s))),
  shape((a, b, y, h) => line([[a, y], [a, y - h], [(a + b) / 2, y - h], [(a + b) / 2, y + h], [b, y + h], [b, y]])),
  shape((a, b, y, h) => line([[a, y + h], [(a + b) / 2, y - h], [(a + b) / 2, y + h], [b, y - h]])),
  shape((a, b, y, h) => line([[a, y + h], [(a + b) / 2, y - h], [b, y + h]])),
]
const dotsKey = k => ({ w: 6 + 3.4 * k, glyph: (x, y) => Array.from({ length: k }, (_, i) => circle(x + (i - (k - 1) / 2) * 3.4, y, .95)).join('') })

// Sounds, as envelopes over t 0…1
// a voice: syllables, each [where, how long, how loud], each struck quick and dying slower
const voice = said => s => Math.min(1, said.reduce((a, [p, w, v]) => a + v * hump(s, p, s < p ? w * .75 : w * 1.6), 0))
const SAID = voice([[.05, .035, .7], [.13, .045, 1], [.22, .03, .55], [.36, .05, .9], [.45, .035, .7], [.53, .04, .55], [.68, .045, 1], [.77, .04, .8], [.91, .05, .6]])
// a voice that speaks across its middle (a divider's place)
const ACROSS = voice([[.05, .04, .75], [.15, .05, 1], [.28, .04, .7], [.4, .05, .9], [.5, .06, 1], [.62, .04, .65], [.74, .05, .95], [.88, .04, .7], [.96, .03, .5]])
// a song's body: a bed, its swells, and a beat struck each sixteenth of it, the bar's first the loudest
const song = s => { const b = s * 16, k = Math.floor(b), f = b - k; return Math.min(1, .3 + .5 * Math.min(1, hump(s, .12, .1) + .7 * hump(s, .4, .1) + .95 * hump(s, .7, .12) + .8 * hump(s, .95, .08)) + (k % 4 ? .14 : .3) * Math.exp(-f / .22)) }
// notes struck, each [where, how loud], dying away over len (of t)
const struck = (on, len) => s => Math.max(0, ...on.map(([a, v]) => s < a ? 0 : v * Math.min(1, (s - a) / .012) * Math.exp(-(s - a) / len)))
// drums: a hit each 1/k of the span, the off-beats lighter, each dying fast
const hits = (k = 8) => s => { const b = Math.floor(s * k), f = s * k - b; return (b % 2 ? .55 : 1) * Math.exp(-f / .14) }

// (a log scale of frequency from lo to hi Hz over x0…x1)
const logx = (x0, x1, lo, hi) => f => x0 + (x1 - x0) * Math.log(f / lo) / Math.log(hi / lo)
// (scientific pitch: a midi number's name, as the pages spell it; and its frequency at A4 = 440 Hz)
const NAME = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], named = m => NAME[m % 12] + (Math.floor(m / 12) - 1)
const hz = m => 440 * 2 ** ((m - 69) / 12)
// (a film's strip from y0 to y1 across x0…x1: its edges, its holes along its top and its foot, three plain frames)
const film = (x0, x1, y0, y1) => {
  let holes = ''
  for (let x = x0 + 2; x < x1 - 2; x += 6) holes += box(x, y0 + 2, x + 2.6, y0 + 4.4) + box(x, y1 - 4.4, x + 2.6, y1 - 2)
  const fw = (x1 - x0 - 4 * 3) / 3
  let frames = ''
  for (let i = 0; i < 3; i++) { const x = x0 + 3 + i * (fw + 3); frames += box(x, y0 + 7, x + fw, y1 - 7) }
  return el('fn', `M${x0} ${y0}H${x1}M${x0} ${y1}H${x1}` + frames) + el('', holes)
}

const D = {
  // CONVERT
  // One sound, as it came in the left half, as it is written in the right, past the divider at the middle: the same
  // bars at the same pitch, their body a column of dots there, the sound in another form. Head: what it writes MP3 at,
  // 256 kbps (the bitrate selected by default); the formats it writes, MP3 lit (its default). Foot: what the halves
  // are, a WAV (a form it reads) and the MP3 it writes
  'convert-audio': () => draw({ read: '256 kbps', keys: ['MP3', 'WAV', 'FLAC', 'M4A', 'OGG'], lit: 0, foot: { read: 'WAV', right: 'MP3' } },
    g('flow', wave(X0, XM, YMF, 34, s => ACROSS(s * .5), { seed: 11, loud: 1 })) + divider(Y1F) + wave(XM, X1, YMF, 34, s => ACROSS(.5 + s * .5), { seed: 11, loud: 1, dots: true })),
  // A strip of film, its holes along its top and its foot, three plain frames; under it the sound drawn out of it,
  // whole. Head: a video it reads (MP4: its FAQ's list); the formats it saves, MP3 lit (the shell's default)
  'extract-audio': () => draw({ read: 'MP4', keys: ['MP3', 'WAV', 'FLAC', 'M4A', 'ALAC'], lit: 0 },
    film(X0, X1, Y0 + 2, 72) + g('drop', wave(X0, X1, 102, 18, SAID, { seed: 23 }))),
  // The video's two lanes: its own sound, a film's sign before it, the one taken out (grey); the new one in its
  // place, the sign of the swap before it, in the cyan. Head: a video it takes (MP4); the codecs it writes the new
  // track in, AAC lit (the first)
  'video-audio': () => {
    const sign = 20, filmSign = box(X0 + 1, 48, X0 + 9, 58)
    const swap = line([[X0 + 1, 96], [X0 + 9, 96]]) + head(X0 + 9, 96, 1, 2) + line([[X0 + 9, 102], [X0 + 1, 102]]) + head(X0 + 1, 102, -1, 2)
    return draw({ read: 'MP4', keys: ['AAC', 'Opus', 'ALAC', 'FLAC'], lit: 0 },
      el('fn g', filmSign + `M${X0 + 1} 51H${X0 + 9}M${X0 + 1} 55H${X0 + 9}`) + el('fn', swap)
      + g('swap', wave(sign, X1, 53, 15, SAID, { seed: 41, tone: 'g' }), wave(sign, X1, 99, 15, ACROSS, { seed: 9, tone: 'hot' })))
  },
  // Notes, a melody over a bass, each on its semitone's row, in the left half, up to the divider at the middle; past it
  // the sound they make, each note struck where it begins and dying away. Head: what it writes MP3 at (256 kbps, the
  // shell's MP3); the rates it renders at, 44.1 kHz lit (its default). Foot: what the halves are, the MIDI file it
  // reads and the MP3 it writes
  'midi-to-mp3': () => {
    const MEL = [[0, 3, 7], [3, 5, 9], [5, 8, 11], [8, 10, 9], [10, 14, 12], [14, 16, 11], [16, 19, 9], [19, 22, 7], [22, 26, 9], [26, 30, 7]], BASS = [[0, 10, 0], [10, 19, 3], [19, 30, 0]]
    const rh = 6, foot = Y1F - 4, x = s => X0 + s * (XM - X0) / 30
    const on = [...MEL, ...BASS].map(([a]) => a / 30).filter((a, i, all) => all.indexOf(a) === i).map(a => [a, a ? .62 + .38 * rnd(a * 40) : 1])
    return draw({ read: '256 kbps', keys: ['44.1 kHz', '48 kHz'], lit: 0, foot: { read: 'MID', right: 'MP3' } },
      g('notes', el('', [...MEL, ...BASS].map(([a, b, r]) => note(x(a) + .5, x(b) - .5, foot - r * rh, rh - 1.4)).join('')))
      + divider(Y1F) + wave(XM, X1, YMF, 34, struck(on, .045), { seed: 3 }))
  },
  // A sung line in the left half, up to the divider at the middle; past it the notes found in it, each on its
  // semitone's row, where it was sung and as long, the first from the divider on. Head: their range (D4–C5, as the
  // page reports a pitch range: the rows drawn); the grids it quantizes to, 1/16 lit (its default). Foot: what the
  // halves are, a WAV (a form it reads) and the MIDI file it writes
  'audio-to-midi': () => {
    const SUNG = [[0, .12, 2], [.14, .25, 5], [.27, .36, 4], [.39, .55, 7], [.58, .7, 9], [.72, .84, 7], [.86, 1, 12]]
    const rh = 6, foot = Y1F - 4, x = s => XM + s * (X1 - XM)
    const rows = SUNG.map(([, , r]) => r), range = `${named(60 + Math.min(...rows))}–${named(60 + Math.max(...rows))}`
    return draw({ read: range, keys: ['1/8', '1/16', '1/32'], lit: 1, foot: { read: 'WAV', right: 'MID' } },
      wave(X0, XM, YMF, 34, s => .35 + .65 * Math.abs(Math.sin(s * 9.4 + .3)) * (.6 + .4 * rnd(Math.round(s * 30))), { seed: 31 }) + divider(Y1F)
      + g('notes', el('', SUNG.map(([a, b, r]) => note(x(a) + .5, x(b) - .5, foot - r * rh, rh - 1.4)).join(''))))
  },
  // ANALYZE
  // A song's loudness block by block (each 400 ms, ITU-R BS.1770's momentary block), a bar each from the floor: quiet
  // at its start, its choruses loud, a break between; the target across them, set, dotted. Head: the song's integrated
  // loudness, computed from the blocks drawn as BS.1770 gates and averages them; the targets the page offers, −14 lit.
  // Foot: its second setting, the true-peak ceilings the page offers, −1 dBTP lit (the first)
  'loudness': () => {
    const base = Y1F, y = v => base - (v + 44) * (base - Y0 - 2) / 40, xs = []
    for (let x = X0 + 1; x < X1; x += PITCH) xs.push(x)
    const lufs = i => { const s = (i + .5) / xs.length; return -32 + 22 * Math.min(1, .15 + .55 * ease(.02, .22, s) + .5 * hump(s, .38, .12) + .55 * hump(s, .8, .13) - .45 * hump(s, .58, .06)) + 5 * (rnd(i * 3 + 1) - .5) }
    const L = xs.map((_, i) => lufs(i)), mean = v => 10 * Math.log10(v.reduce((a, l) => a + 10 ** (l / 10), 0) / v.length)
    const kept = L.filter(l => l > -70), gate = mean(kept) - 10, integrated = mean(kept.filter(l => l > gate))
    return draw({ read: `${num(integrated, 1)} LUFS`, keys: ['−14', '−16', '−18', '−23', '−24'], lit: 0, foot: { read: 'dBTP', keys: ['−1', '−2', '−0.3'], lit: 0 } },
      g('level', el('wv', xs.map((x, i) => `M${x} ${base}V${n(y(L[i]))}`).join(''))) + el('fn hot dot', `M${X0} ${n(y(-14))}H${X1}`))
  },
  // A song's spectrum as the page plots it, on a log scale of frequency (its decades named at the foot), 90 dB from
  // its peak to its floor: music's fall, its body in bars, cut off sharp at 16 kHz where a lossy coder stopped, the
  // floor past it; the cutoff found, dashed, as the page marks it. Head: the file's rate (44.1 kHz) and the cutoff
  // (16.0 kHz, as the page reports it)
  'lossless-check': () => {
    const fx = logx(X0, X1, 20, 22050), fof = x => 20 * (22050 / 20) ** ((x - X0) / (X1 - X0)), y0 = Y0 + 2, y1 = Y1 - 11, dy = v => y0 + (y1 - y0) * -v / 90, cut = 16000
    // (music's spectrum: a swell in the bass, then falling some 4.4 dB an octave, a grain on it)
    const db = f => { const o = Math.log2(f / 500); return -6 - 4.4 * Math.max(0, o) + 2.4 * Math.min(0, o) + 5 * hump(Math.log2(f), Math.log2(80), .7) + 4.5 * (rnd(Math.round(f / 37)) - .5) }
    const level = x => fof(x) < cut ? dy(Math.min(-2, db(fof(x)))) : dy(-84 + 3 * rnd(x))
    const pts = []
    for (let x = X0; x <= X1; x += 1) pts.push([x, level(x)])
    let body = ''
    for (let x = X0 + 1; x < X1; x += PITCH) body += `M${x} ${y1}V${n(level(x) + 1.5)}`
    return draw({ read: '44.1 kHz', right: '16.0 kHz' },
      el('wv g', body) + el('ln', line(pts)) + el('hl g', `M${X0} ${y1}H${X1}` + ticks([100, 1000, 10000].map(fx), y1 + 2, 2))
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join('')
      + g('scan', el('fn hot dash', `M${n(fx(cut))} ${y0 - 2}V${y1}`)))
  },
  // The key found: a wheel of the twelve notes (C at its top, the semitones on round it), each wedge as strong as the
  // note is in the key, by Krumhansl and Kessler's profile of a minor key (1982), A minor's, the key found lit; beside
  // it the key's seven notes, in the tool's own spelling, a bar each as long. Head: the key as the page codes it
  // (Camelot 8A: its table); what the page says to mix it with (its neighbours: 7A, 9A, 8B)
  'key-bpm': () => {
    const KK = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], tonic = 9, of = m => KK[(m - tonic + 12) % 12], top = Math.max(...KK), low = Math.min(...KK)
    const cx = 54, cy = YM + 1, r0 = 11, r1 = 44, NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
    let wedges = ''
    for (let m = 0; m < 12; m++) if (m !== tonic) wedges += `<path fill-opacity="${n(.14 + .86 * (of(m) - low) / (top - low))}" d="${wedge(cx, cy, r0, r1, m * 30 - 15 + .6, m * 30 + 15 - .6)}"/>`
    const SCALE = [9, 11, 0, 2, 4, 5, 7], rh = (Y1 - Y0) / 7, bx = 124, bw = X1 - bx
    return draw({ read: '8A', right: '7A 9A 8B' },
      g('wheel', wedges) + g('found', el('hot', wedge(cx, cy, r0, r1, tonic * 30 - 15 + .6, tonic * 30 + 15 - .6)))
      + SCALE.map((m, k) => t(108, Y0 + rh * (k + .5) + 3.2, NAMES[m], { tone: m === tonic ? '' : 'g' })).join('')
      + el('', SCALE.map((m, k) => box(bx, Y0 + rh * (k + .5) - 2, bx + bw * of(m) / top, Y0 + rh * (k + .5) + 2)).join('')))
  },
  // A tuner's scale on an arc, fifty cents either way of the note (as the page's meter): a tick each five cents,
  // longer each twenty-five, a fine one each cent inside them, the five either side of the note where the page calls
  // it in tune a band; the needle from its pivot, standing 7 cents sharp. Head: the note heard (A4) and what the page
  // says of it: its frequency, computed (440 × 2^(7/1200) = 441.8 Hz), and its cents. Foot: the reference it tunes
  // to, A4 = 440 Hz (its default)
  'tuner': () => {
    const cx = XM, cy = Y1F - 2, R = 64, a = c => c / 50 * 60, sharp = 7
    let tk = '', fine = ''
    for (let c = -50; c <= 50; c += 5) { const len = c % 50 === 0 ? 8 : c % 25 === 0 ? 6 : 3.5; tk += line([at(cx, cy, R, a(c)), at(cx, cy, R - len, a(c))]) }
    for (let c = -49; c < 50; c++) if (c % 5) fine += line([at(cx, cy, R - 10, a(c)), at(cx, cy, R - 12, a(c))])
    return draw({ read: 'A4', right: `${(440 * 2 ** (sharp / 1200)).toFixed(1)} Hz +${sharp} ¢`, foot: { read: 'A4 = 440 Hz' } },
      el('g', wedge(cx, cy, R - 8, R, a(-5), a(5))) + el('fn', arc(cx, cy, R, a(-50), a(50)) + tk) + el('hl g', fine)
      + [-50, 0, 50].map(c => { const [x, y] = at(cx, cy, R + (c ? 13 : 8), a(c)); return t(x, y + 3.2, c > 0 ? `+${c}` : num(c), { a: 'middle', tone: 'g' }) }).join('')
      + g('needle', el('ln hot', line([[cx, cy], at(cx, cy, R - 10, a(sharp))])), el('hot', circle(cx, cy, 2.2))))
  },
  // A spectrogram of two plucked notes, A2 then D3, on the page's log scale of frequency (the decades named at the
  // left): each note's harmonics at whole multiples of its pitch, closer the higher, as a log scale sets them, each a
  // row of short strokes, white while it is strong, grey as it fades, the higher the sooner; each pluck's first moment
  // a smear across them. Head: the strongest frequency (110 Hz, as the page reports it: the first note's
  // fundamental, the loudest drawn); the windows it offers, 2048 lit (its default)
  'spectrogram': () => {
    const x0 = 30, y0 = Y0 + 1, y1 = Y1 - 1, fy = f => y1 - (y1 - y0) * Math.log(f / 20) / Math.log(22050 / 20)
    let bright = '', faint = '', smear = ''
    for (const [f0, from, loudest] of [[110, x0 + 2, 1], [146.83, x0 + 92, .8]]) {
      for (let h = 1; f0 * h < 9000 && h <= 16; h++) {
        const y = fy(f0 * h), life = 1 / (.32 + .16 * (h - 1)), loud = loudest / (1 + .3 * (h - 1))
        for (let x = from + 2; x < X1 - 1; x += 3) {
          const e = loud * Math.exp(-(x - from) / (X1 - x0) / life * 2.4) * (.8 + .2 * rnd(h * 97 + x))
          if (e > .3) bright += `M${n(x)} ${n(y)}H${n(x + 2)}`; else if (e > .08) faint += `M${n(x)} ${n(y)}H${n(x + 2)}`
        }
      }
      for (let y = fy(70); y > fy(12000); y -= 2) if (rnd(y * 13 + from) < .75) smear += `M${n(from)} ${n(y)}H${n(from + 1 + 2 * rnd(y + from))}`
    }
    return draw({ read: '110 Hz', keys: ['1024', '2048', '4096'], lit: 1 },
      el('hl g', [100, 1000, 10000].map(f => `M${x0} ${n(fy(f))}H${x0 + 3}`).join('')) + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(x0 - 3, fy(f) + 3.2, s, { a: 'end', tone: 'g' })).join('')
      + g('cells', el('fn g', smear + faint), el('fn', bright)))
  },
  // A sweep sent (a sine whose pitch rises exponentially, as the page's log sweep does, drawn over a shorter span of
  // pitch) in the left half, up to the divider at the middle; past it what the room gave back: its response on a log
  // scale (the decades named at the foot: it is read against them), its body in bars under it, 0 dB at 1 kHz where
  // the page levels it, set; the low end rolled off, a room's peaks and dips under 200 Hz, the top falling away. Head:
  // the sweep's length (3 s, as the page plays it); its levels, −10 dB lit (its default)
  'measure': () => {
    const sweep = curve(X0, XM, s => YM - 26 * Math.sin(2 * Math.PI * 3.6 * (Math.exp(2.4 * s) - 1) / 2.4) * ease(0, .04, s))
    const fx = logx(XM, X1, 30, 20000), fof = x => 30 * (20000 / 30) ** ((x - XM) / (X1 - XM)), y1 = Y1 - 11, dy = v => (Y0 + y1) / 2 - 8 - v * 2.2
    const db = f => { const o = Math.log2(f / 1000); return -14 * (1 - ease(Math.log2(30 / 1000), Math.log2(90 / 1000), o)) + 7 * hump(o, Math.log2(55 / 1000), .25) - 9 * hump(o, Math.log2(110 / 1000), .2) + 5 * hump(o, Math.log2(170 / 1000), .18) + 1.4 * Math.sin(o * 5) * (o > 0 ? .6 : 1) - 12 * ease(Math.log2(9000 / 1000), Math.log2(20000 / 1000), o) }
    const level = x => dy(db(fof(x)) - db(1000)), pts = []
    for (let x = XM; x <= X1; x += 1) pts.push([x, level(x)])
    let body = ''
    for (let x = XM + 1; x < X1; x += PITCH) body += `M${x} ${y1}V${n(level(x) + 1.5)}`
    return draw({ read: '3 s', keys: ['−20 dB', '−10 dB', '−4 dB'], lit: 1 },
      el('ln', sweep) + el('wv g', body) + g('sweep', el('ln', line(pts))) + divider() + el('hl g', `M${XM} ${y1}H${X1}` + ticks([100, 1000, 10000].map(fx), y1 + 2, 2))
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join('')
      + el('hot', circle(fx(1000), dy(0), 2)))
  },
  // A chirp sent (the page's: a sweep from 500 Hz to 10 kHz in 100 ms, its level even, so its wave a flat block of
  // bars, faded in and out), and the same chirp heard back through the microphone, later and weaker, on one clock (0
  // to 150 ms, named at the foot); between their starts the delay found. Head: the level it plays at (−12 dBFS, its
  // default) and the chirp
  'latency': () => {
    const ms = (X1 - X0) / 150, x = v => X0 + v * ms, late = 34, block = s => ease(0, .04, s) * (1 - ease(.92, 1, s))
    return draw({ read: '−12 dBFS', right: '500 Hz – 10 kHz' },
      wave(x(0), x(100), 46, 13, block, { seed: 4, grain: .12 }) + g('echo', wave(x(late), x(late + 100), 88, 8, block, { seed: 8, grain: .12 }))
      + el('hl g', `M${X0} ${Y1 - 11}H${X1}` + ticks([0, 50, 100, 150].map(x), Y1 - 9, 2))
      + [0, 50, 100, 150].map(v => t(x(v), Y1, v === 150 ? '150 ms' : String(v), { a: v ? v === 150 ? 'end' : 'middle' : 'start', tone: 'g' })).join('')
      + el('fn hot', `M${x(0)} 67H${n(x(late))}` + head(x(0), 67, -1) + head(x(late), 67, 1) + `M${x(0)} 63V71M${n(x(late))} 63V71`))
  },
  // Speech, a few words; under each burst a box, a word found, as long as it, under where it was said (boxes, not
  // words). Head: the first word's start as an SRT file writes it (read off the drawing's time, 5 s across); the files
  // it writes, SRT lit
  'transcribe': () => {
    const WORDS = [[1.02, 1.38], [1.46, 1.9], [1.98, 2.2], [2.5, 2.96], [3.04, 3.3], [3.42, 3.82], [3.88, 4.2]], sx = s => X0 + (X1 - X0) * s / 5
    const env = voice(WORDS.flatMap(([a, b], k) => [[(a + (b - a) * .3) / 5, (b - a) * .3 / 5, .85 + .15 * rnd(k)], [(a + (b - a) * .75) / 5, (b - a) * .22 / 5, .55 + .3 * rnd(k + 9)]]))
    const srt = s => `00:00:0${Math.floor(s)},${String(Math.round((s % 1) * 1000)).padStart(3, '0')}`
    return draw({ read: srt(WORDS[0][0]), keys: ['TXT', 'SRT', 'VTT'], lit: 1 },
      wave(X0, X1, 64, 26, env, { seed: 13 }) + g('words', el('fn', WORDS.map(([a, b]) => rounded(sx(a) + .5, 102, sx(b) - .5, 112, 1)).join(''))))
  },
  // EDIT
  // One voice, in a hiss in the left half (specks round it, its quiet filled with noise), up to the divider at the
  // middle; clean past it. Head: what it saves by default (MP3, at 256 kbps)
  'denoise': () => {
    const noisy = s => Math.max(ACROSS(s * .5), .22 + .1 * rnd(Math.round(s * 300)))
    let specks = ''
    for (let x = X0 + 1; x < XM - 1; x += 2) for (let y = Y0 + 2; y < Y1 - 2; y += 2) {
      const k = Math.round(x * 71 + y * 131), d = Math.abs(y - YM), loud = 38 * ACROSS((x - X0) / (XM - X0) * .5)
      if (d > loud * .8 && rnd(k) < .32 * (1 - ease(8, 40, d - loud * .5))) specks += circle(x, y, .5)
    }
    return draw({ read: 'MP3', right: '256 kbps' },
      g('hiss', el('g', specks)) + wave(X0, XM, YM, 38, noisy, { seed: 17, loud: 1 }) + divider() + wave(XM, X1, YM, 38, s => ACROSS(.5 + s * .5), { seed: 17, loud: 1 }))
  },
  // A held tone's first three harmonics, each wavering as far as its multiple (wow slow, flutter quick), in the left
  // half, up to the divider at the middle; past it the same three made steady. Head: wow's band (under about 6 Hz, as
  // the page defines it) and the speed it is brought back to (100 % of nominal)
  'dewow': () => {
    const dev = x => .5 * Math.sin(2 * Math.PI * x / 52) + .14 * Math.sin(2 * Math.PI * x / 7.5), ys = [110, 76, 42]
    const harm = k => el(ink('ln', k > 1 && 'g'), curve(X0, XM, s => ys[k - 1] - k * 5 * dev(X0 + (XM - X0) * s) * (1 - ease(.9, 1, s))) + `M${XM} ${ys[k - 1]}H${X1}`)
    return draw({ read: '< 6 Hz', right: '100 %' }, g('wobble', harm(3), harm(2), harm(1)) + divider())
  },
  // A tune's notes on their semitones' rows, the piano's keys down the roll's left edge, where they were left grey; the
  // same tune three semitones higher and a little quicker (105 %), white, each over its ghost. Head: the two set as
  // the page reports them (+3 st, 105 %)
  'pitch-tempo': () => {
    const TUNE = [[0, 7, 0], [8, 15, 2], [16, 23, 4], [24, 29, 3], [30, 37, 5], [38, 45, 7], [46, 53, 6], [54, 67, 9]]
    const rh = 6, foot = Y1 - 3, up = 3, k = 1 / 1.05, k1 = X0 + 10, x = s => k1 + 2 + s * (X1 - k1 - 2) / 67
    return draw({ read: '+3 st', right: '105 %' },
      keyboard(X0, k1, foot, rh, 60, 16, 'left') + el('g', TUNE.map(([a, b, r]) => note(x(a) + .5, x(b) - .5, foot - r * rh, rh - 1.4)).join(''))
      + g('step', el('', TUNE.map(([a, b, r]) => note(x(k * a) + .5, x(k * b) - .5, foot - (r + up) * rh, rh - 1.4)).join(''))))
  },
  // A talk, its pauses shaded where they are longer than 0.5 s; under it what is kept, white, and what is cut, grey:
  // each such pause shortened to 0.25 s (the page's defaults). Head: its length before and after, computed (4.0 s,
  // 2.9 s: the drawing's 4 s across); the pauses it looks for, longer than 0.5 s lit
  'desilence': () => {
    const P = [[.1, 1], [1.9, 2.7], [3.4, 4]], sx = s => X0 + (X1 - X0) * s / 4
    const env = s => Math.max(0, ...P.map(([a, b]) => { const u = (s * 4 - a) / (b - a); return u < 0 || u > 1 ? 0 : ease(0, .1, u) * (1 - ease(.8, 1, u)) * (.45 + .55 * Math.abs(Math.sin(u * 9 + a))) }))
    const gaps = P.slice(1).map(([a], k) => [P[k][1], a]).filter(([a, b]) => b - a > .5)
    const cut = gaps.map(([a, b]) => [a + .125, b - .125]), removed = cut.reduce((s, [a, b]) => s + b - a, 0), was = P.at(-1)[1]
    let kept = '', gone = ''
    const edges = [0, ...cut.flat(), was]
    for (let i = 0; i < edges.length - 1; i++) (i % 2 ? (d => gone += d) : (d => kept += d))(box(sx(edges[i]) + (i ? .5 : 0), 106, sx(edges[i + 1]) - (i < edges.length - 2 ? .5 : 0), 112))
    return draw({ read: `${was.toFixed(1)} → ${(was - removed).toFixed(1)} s`, keys: ['0.3', '0.5', '0.75', '1', '2'], lit: 1 },
      el('sh', gaps.map(([a, b]) => box(sx(a), Y0, sx(b), 94)).join('')) + wave(X0, X1, 62, 24, env, { seed: 19 })
      + g('close', el('', kept), el('g', gone)))
  },
  // A song as two lanes, a sign before each: its voice, a microphone, and the rest, a note; in the left half both as
  // they came, up to the divider at the middle; past it the voice taken out, grey, the rest kept, white. Head: how
  // clean the voice comes out with the model it loads by default (9.88 dB SDR, SCNet's median on MUSDB18's test
  // previews, as the page reports it); what it saves, MP3 lit (its default)
  'vocal-remover': () => {
    const rest = s => .62 + .2 * Math.sin(s * 19) * Math.cos(s * 5) + .18 * hits(8)(s), x0 = X0 + 14, half = (env, a) => s => env(a + s * .5)
    const mic = rounded(X0 + 3, 44, X0 + 7, 52, 2) + `M${X0 + 1.5} 50a3.5 3.5 0 0 0 7 0M${X0 + 5} 53.5V57M${X0 + 3} 57H${X0 + 7}`
    const crotchet = circle(X0 + 4, 103, 2.2) + `M${X0 + 6.2} 103V93l3 1.6`
    return draw({ read: '9.88 dB', keys: ['MP3', 'WAV', 'FLAC'], lit: 0 },
      el('fn', mic + crotchet) + wave(x0, XM, 50, 16, half(SAID, 0), { seed: 5, loud: 1 }) + wave(x0, XM, 98, 16, half(rest, 0), { seed: 9, loud: 1 }) + divider()
      + g('taken', wave(XM, X1, 50, 16, half(SAID, .5), { seed: 5, loud: 1, tone: 'g' })) + wave(XM, X1, 98, 16, half(rest, .5), { seed: 9, loud: 1 }))
  },
  // A song in the left half, up to the divider at the middle; past it the four stems it is split into, a lane each,
  // from the divider on: the voice's phrases, the drums' hits, the bass's notes, the rest's swells. Head: the model it
  // loads by default (SCNet, 13 MB); what it saves, WAV lit (its first)
  'stem-splitter': () => {
    const drums = hits(16), bass = struck(Array.from({ length: 8 }, (_, k) => [k / 8, .75 + .25 * rnd(k)]), .1)
    const pad = s => .12 + .7 * (hump(s, .2, .1) + hump(s, .55, .11) + .8 * hump(s, .88, .07))
    const mix = s => Math.min(1, .65 * song(s) + .4 * SAID(s)), lanes = [40, 65, 90, 115]
    return draw({ read: '13 MB', keys: ['WAV', 'FLAC', 'MP3'], lit: 0 },
      wave(X0, XM, YM, 42, mix, { seed: 2 }) + divider() + g('lane',
        wave(XM, X1, lanes[0], 9, SAID, { seed: 3 }), wave(XM, X1, lanes[1], 9, drums, { seed: 9 }),
        wave(XM, X1, lanes[2], 9, bass, { seed: 29 }), wave(XM, X1, lanes[3], 9, pad, { seed: 7 })))
  },
  // Speech's melody as the editor draws it: a row each semitone, the black keys' rows shaded, C and G named at the
  // left; a syllable a note on the row of its centre, its pitch through it a line over it; one syllable lifted from F3
  // to A3, where it was left grey. Head: the lifted syllable as the editor names it (A3, 220.0 Hz: noteToHz) and the
  // move (F3 to A3; the editor: ", was F3")
  'prosody': () => {
    const lo = 47, rows = 14, rh = (Y1 - Y0 - 3) / rows, y = m => Y1 - (m - lo + .5) * rh, x0 = 30
    let shade = ''
    for (let m = lo; m < lo + rows; m++) if (BLACK.includes(m % 12)) shade += box(x0, y(m) - rh / 2, X1, y(m) + rh / 2)
    // (each syllable its centre, in semitones, and how far its pitch moves through it; a phrase falling to its end)
    const SYL = [[52.2, 1.4], [54.6, .8], [56, -1], [53, -.8], [54.4, 1], [53.2, -.8], [51.6, -1], [50.4, -1.6]]
    const slot = (X1 - x0) / SYL.length, lift = 3, from = 53, to = 57
    let notes = '', contour = '', ghost = '', lifted = ''
    SYL.forEach(([c, d], k) => {
      const a = x0 + k * slot + 1, b = a + slot * .82, dm = k === lift ? to - from : 0
      const pitch = m => u => y(c + m + d * (u - .5) + .3 * Math.sin(u * 6 + k * 2)), block = m => rounded(a, y(c + m) - rh * .42, b, y(c + m) + rh * .42, 1)
      if (k === lift) { ghost += block(0); lifted += block(dm) } else notes += block(0)
      contour += curve(a, b, pitch(dm))
    })
    return draw({ read: `${named(to)} ${hz(to).toFixed(1)} Hz`, right: `${named(from)} → ${named(to)}` },
      el('sh', shade) + [48, 55, 60].map(m => t(x0 - 4, y(m) + 3.2, named(m), { a: 'end', tone: 'g' })).join('')
      + el('g', notes + ghost) + g('drag', el('hot', lifted)) + el('ln', contour))
  },
  // MAKE
  // A bar's beats round a ring, numbered, its eighths between them, the beat sounding lit; beside it the clicks it
  // plays on a scale of seconds (named at the foot), the bar's first the tallest, a beat's taller than an eighth's.
  // Head: its tempo (120 BPM, its default); the clicks a beat (one, two, three, four: none, eighths, triplets,
  // sixteenths), two lit
  'metronome': () => {
    const cx = 52, cy = YM + 1, lit = 2
    let beats = '', eighths = ''
    for (let k = 0; k < 8; k++) if (k !== lit * 2) k % 2 ? eighths += wedge(cx, cy, 21, 27, k * 45 - 13, k * 45 + 13) : beats += wedge(cx, cy, 17, 31, k * 45 - 17, k * 45 + 17)
    const bx = 106, sx = s => bx + (X1 - bx) * s / 2, base = Y1 - 11
    let clicks = ''
    for (let e = 0; e < 8; e++) clicks += `M${n(sx(e / 4))} ${base}V${n(base - (e === 0 ? 56 : e % 2 ? 16 : 32))}`
    return draw({ read: '120 BPM', keys: [dotsKey(1), dotsKey(2), dotsKey(3), dotsKey(4)], lit: 1 },
      el('', beats) + el('g', eighths) + g('beat', el('hot', wedge(cx, cy, 17, 31, lit * 2 * 45 - 17, lit * 2 * 45 + 17)))
      + [1, 2, 3, 4].map(b => { const [x, y] = at(cx, cy, 38, (b - 1) * 90); return t(x, y + 3.2, String(b), { a: 'middle', tone: b === lit + 1 ? '' : 'g' }) }).join('')
      + el('fn', clicks) + el('hl g', `M${bx} ${base}H${X1}` + ticks([0, .5, 1, 1.5, 2].map(sx), base + 2, 2))
      + [0, 1, 2].map(s => t(sx(s), Y1, s === 2 ? '2 s' : String(s), { a: s ? s === 2 ? 'end' : 'middle' : 'start', tone: 'g' })).join(''))
  },
  // A take written as it comes in, in the left half, up to the head at the middle, red; past it nothing yet. Head: the
  // record key and the time it has run as the page shows it (0:07, the take drawn seven seconds long); what it saves,
  // MP3 lit (its default)
  'recorder': () => draw({ read: '0:07', mark: { w: 10, cls: 'rec', d: circle(M + 3.2, HB - 3.3, 3.2) }, keys: ['MP3', 'WAV', 'FLAC'], lit: 0 },
    wave(X0, XM, YM, 40, s => SAID(s * .78), { seed: 7 }) + g('pen', el('fn rec', `M${XM} ${Y0 + 1}V${Y1 - 1}`), el('rec', circle(XM, Y0 + 1, 2)))),
  // A tone, its default (A4, 440 Hz, a sine): two periods and a little more over 5 ms, one period bracketed (1000 /
  // 440 = 2.27 ms). Head: its note and frequency; its shapes, drawn, the sine lit. Foot: the level it plays at
  // (−18 dBFS, its default) and the rates it writes, 48 kHz lit (its default)
  'tone-generator': () => {
    const sx = ms => X0 + (X1 - X0) * ms / 5, f = .44, amp = 24, y = YMF + 9, p = 1 / f
    return draw({ read: 'A4 440 Hz', keys: SHAPES, lit: 0, foot: { read: '−18 dBFS', keys: ['44.1 kHz', '48 kHz'], lit: 1 } },
      el('ln', curve(X0, X1, s => y - amp * Math.sin(2 * Math.PI * f * 5 * s))) + el('hl g', `M${X0} ${y}H${X1}`)
      + el('fn g', `M${n(sx(p / 4))} ${y - amp - 5}H${n(sx(p + p / 4))}` + ticks([sx(p / 4), sx(p + p / 4)], y - amp - 3, 4)) + t(sx(p * .75), y - amp - 8, `${p.toFixed(2)} ms`, { a: 'middle', tone: 'g' }))
  },
}

export default Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()]))

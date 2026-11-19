// The set "panel" as the ninth devices (home/pictures/panel.js as it stood 17 Nov 12:18, copied whole, its default export the
// pictures by slug as the workshop reads them; with panel-device-9.css, panel.css then, its first motion): a film of
// outlined frames, the MIDI rolls as tall as the wave, the spectrogram's notes threaded, motion played once
// The tools' pictures, "panel": each tool a device, a black panel on the sheet, its processing drawn on it (the hand
// the owner asked for 16 Nov, after a sheet of black devices on a light ground: "so fine and aesthetic, there's charm
// in them. Each device shows some kind of processing in it", with the clarity of the paper hand's figures before it;
// drawn again smaller the same night, set right on the 17th: each figure its own soft grid, no line of labels under
// it ("label at the top is enough"), words where they make a device read at once. Every earlier hand is the
// workshop's, .work/pictures/hands/).
//
// The system, held by every device:
//   box      W × H units, one size for every tool; at a 1440 px window a unit is about a pixel (four across in the
//            tray, 220 px each). The margin M on every side
//   head     the one line of chrome, at the top, on HB, all of it in the one grey: at its left and at its right a
//            readout, only where it says something a reader needs and the tool's own page shows it (a format and its
//            bitrate, a key and a tempo, a cutoff, a round trip, a method); a label before a value where the value
//            needs naming (CUTOFF 16.0 kHz). Every device at least one; a side may be empty. Nothing under the figure
//   field    under it, X0 to X1 across, Y0 to Y1 down: what the tool does to a sound, drawn as an instrument plots it.
//            Where it turns one thing into another, the source is the left half and the result the right, the
//            divider white at the device's middle between them, nothing between: the source runs up to it and the
//            result begins at it. Where the tool's answer is a value (a loudness, a note, a tempo), the value large
//            (Geist, on BIGB), a quiet figure under it. An axis only where the figure is read against it, its figures
//            at the field's foot or its left
//   grid     the figure's own, in its plot area only, of its kind: a wave's time lines, even steps of time; a piano
//            roll's stripes, the black keys' rows a shade lighter; a plot's lines of its axes, a value, a
//            wheel, a video's frames, a spectrogram's runs none. In a device of two halves each half its own. Every line one quiet strength, its ends fading
//            out over FADE units, no frame
//   type     two sizes: the readouts' (9 units, Geist Mono) and the large value's (Geist). Words where they make a
//            device read at once, in the tool's own terms and spelling. Each value the tool's own (what its page
//            shows, sets or computes, a constant with its source, or the drawing's own example, read off its scale),
//            named where it is drawn
//   wave     one wave everywhere: a bar of one width (1 unit) at one pitch (2 units), on the device's own lattice (a
//            bar at every odd unit, a divider and a time line at an even one), each bar as far over its line as under
//            it; its loudest bar WAVE.one units each way where it stands alone in the field or in a half, WAVE.two in
//            one of two lanes, WAVE.four in one of four (whatever its envelope); every bar of a wave white, a wave
//            taken away, or the one that was there before, the same bars all in the grey. (A spectrum's body is bars
//            from its floor, .bd: not a wave)
//   lines    a hairline (a grid's, an axis: 1 px at any size), a fine line that is read (1 unit: the divider, a
//            tick, an outline), a line that is the subject (1.5: a response, a sine, a contour, a beat)
//   inks     white and one grey (.g) (a spectrogram's runs as they die two flat steps under the white: .l1, .l2,
//            flush, no gradient); the cyan (.hot) once at most, on what is lit, set or found; red (.rec) on the
//            recorder alone
// No two alike at a glance. What could move has a class of its own (panel.css lists them); nothing moves yet. A tool's
// picture is found by its slug; where it stands on the home is its shelf's order
export const W = 216, H = 136
const M = 10, X0 = M, X1 = W - M, XM = W / 2, Y0 = 28, Y1 = H - M, YM = (Y0 + Y1) / 2
// (the head's baseline; the large value's baseline; the mono's advance, .6 em; the wave's pitch; a grid line's fade)
const HB = 17.3, BIGB = 62, ADV = 9 * .6, PITCH = 2, FADE = 8
// a wave's loudest bar, each way of its line: alone in the field or in a half, in one of two lanes, in one of four
// (alone, a fifth under the 28 the transcriber's and the silence remover's were made one at, as it was still heavy)
const WAVE = { one: 22, two: 12, four: 6 }
// the middle of lane i of k, down the field
const lane = (i, k) => Y0 + (Y1 - Y0) * (i + .5) / k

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
// a curve through f(t), t 0…1 from x0 to x1, a point each unit
const curve = (x0, x1, f) => { const pts = [], k = Math.max(2, Math.round(x1 - x0)); for (let i = 0; i <= k; i++) { const t = i / k; pts.push([x0 + (x1 - x0) * t, f(t)]) } return line(pts) }
// an open arrowhead at x, y pointing a way (1 right, -1 left), its arms s units
const head = (x, y, way, s = 2.4) => line([[x - way * s, y - s], [x, y], [x - way * s, y + s]])
// ticks at xs on an axis at y, h long up (down, h negative)
const ticks = (xs, y, h) => xs.map(x => `M${n(x)} ${n(y)}V${n(y - h)}`).join('')

// A path of one tone, filled (the white where none is named); .fn a line that is read, .ln a line that is the subject,
// .wv a wave's bars, .hl a hairline, .gd a grid's line and .st a piano roll's stripe (.f1, .f2 their fading ends);
// .cut the panel's own dark, cut out of what lies under it; a group, what could move. A readout: <text>, white but
// where it is named; its anchor where it ends or stands in the middle; .big the large value
const el = (cls, d) => d ? `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
// a group that, in motion, comes from an offset (dx, dy units) or turns from an angle (deg) to where it stands at rest
const moved = (cls, { dx = 0, dy = 0, deg = 0 }, ...body) => `<g class="${cls}" style="--dx: ${n(dx)}px; --dy: ${n(dy)}px; --deg: ${n(deg)}deg">${body.join('')}</g>`
const ink = (...k) => k.filter(Boolean).join(' ')
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const ANCHOR = { start: '', end: ' text-anchor="end"', middle: ' text-anchor="middle"' }
const t = (x, y, s, { a = 'start', tone = '' } = {}) => s ? `<text${tone ? ` class="${tone}"` : ''} x="${n(x)}" y="${n(y)}"${ANCHOR[a]}>${esc(s)}</text>` : ''
const big = (x, y, s, a = 'start') => t(x, y, s, { a, tone: 'big' })
// (a readout's width: the mono's advance each letter)
const wide = s => [...s].length * ADV

// THE DEVICE: its head and the figure. left, right: the head's readouts, each a string, all in the grey; mark: a sign
// before the left one, { w, d, cls }. The head is one group, so a device too small to hold its readouts loses it whole
// (panel.css)
const laid = (s, from, way) => ({ out: t(from, HB, s, { a: way > 0 ? 'start' : 'end', tone: 'g' }), x: s ? from + way * wide(s) : from })
const device = ({ left, right, mark }, figure) => {
  const lead = mark ? mark.w : 0, l = laid(left, M + lead, 1), r = laid(right, X1, -1)
  if (l.x + 8 > r.x) throw Error(`panel: the head's readouts run into each other: ${JSON.stringify([left, right])}`)
  return g('chrome', mark ? el(mark.cls, mark.d) : '', l.out, r.out) + figure
}
const draw = (o, figure) => ({ viewBox: `0 0 ${W} ${H}`, svg: device(o, figure) })

// THE GRIDS: lines of one quiet strength, each fading out over FADE units at both its ends (in two steps: .f1, .f2), so
// the grid is soft round its plot area, no frame. lines: [x0, y0, x1, y1], each across or down; a line down at an
// even unit, so it falls between a wave's bars, never on one
const soft = lines => {
  const tones = ['', '', '']
  for (let [x0, y0, x1, y1] of lines) {
    if (x0 === x1) x0 = x1 = Math.round(x0 / 2) * 2
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, f = Math.min(FADE, L / 3)
    const cuts = [0, f / 2, f, L - f, L - f / 2, L], step = [2, 1, 0, 1, 2]
    for (let i = 0; i < 5; i++) if (cuts[i + 1] > cuts[i]) tones[step[i]] += `M${n(x0 + ux * cuts[i])} ${n(y0 + uy * cuts[i])}L${n(x0 + ux * cuts[i + 1])} ${n(y0 + uy * cuts[i + 1])}`
  }
  return el('gd', tones[0]) + el('gd f1', tones[1]) + el('gd f2', tones[2])
}
// a wave's time lines: down from y0 to y1 at each `step` units from x0, inside x0…x1 (even units, between the bars)
const timeLines = (x0, x1, y0, y1, step = 14) => { const ls = []; for (let x = x0 + step; x < x1 - 1; x += step) ls.push([x, y0, x, y1]); return ls }
// rows' lines: across from x0 to x1 at each y
const rowLines = (x0, x1, ys) => ys.map(y => [x0, y, x1, y])
// A piano roll's stripes, x0 to x1: a black key's row (midi `lo` up, a row each semitone `h` tall, the row of `lo`
// centred on `foot`, so many) a band a shade lighter than the panel, its ends fading out as a grid line's do
const BLACK = [1, 3, 6, 8, 10]
const stripes = (x0, x1, foot, h, lo, rows) => {
  const tones = ['', '', '']
  for (let i = 0; i < rows; i++) {
    if (!BLACK.includes((lo + i) % 12)) continue
    const y0 = foot - i * h - h / 2, y1 = y0 + h, cuts = [x0, x0 + FADE / 2, x0 + FADE, x1 - FADE, x1 - FADE / 2, x1], step = [2, 1, 0, 1, 2]
    for (let k = 0; k < 5; k++) tones[step[k]] += box(cuts[k], y0, cuts[k + 1], y1)
  }
  return el('st', tones[0]) + el('st f1', tones[1]) + el('st f2', tones[2])
}

// THE PARTS
// The wave: a bar at every odd unit from x0 to x1 (two even units: a divider's place), about its line y, as loud as its
// envelope env(t) (t 0…1 along it), each bar its own grain, read off its place, so two pieces of one sound meet, and
// as far over the line as under it; scaled so its loudest bar reaches amp units each way (WAVE: one size alone, one in
// two lanes, one in four), whatever its envelope; half a unit each way at the least, so a quiet stretch is still the
// wave. tone: the grey for a wave taken away or one that was; dots: the bar's body a column of dots at the same pitch
// (a sound written in another form)
const wave = (x0, x1, y, amp, env, { seed = 0, grain = .35, tone = '', dots = false } = {}) => {
  const xs = []
  for (let x = Math.ceil((x0 - 1) / PITCH) * PITCH + 1; x <= x1 - 1 + 1e-9; x += PITCH) xs.push(x)
  const raw = xs.map(x => Math.max(0, env((x - x0) / (x1 - x0))) * (1 - grain * rnd(Math.round(x * 7.3) + seed))), top = Math.max(...raw)
  let d = ''
  xs.forEach((x, i) => {
    const a = Math.max(.5, amp * raw[i] / top)
    if (!dots) d += `M${n(x)} ${n(y - a)}V${n(y + a)}`
    else for (let v = -Math.floor(a / PITCH) * PITCH; v <= a + 1e-9; v += PITCH) d += circle(x, y + v, .55)
  })
  return dots ? el(tone, d) : el(ink('wv', tone), d)
}
// the divider, white, down the field at the device's middle (an even unit)
const divider = () => el('fn', `M${XM} ${Y0}V${Y1}`)
// a piano's keys down a column, x0 to x1, a semitone a row from the row whose middle is `foot` up, `h` tall, from midi
// `lo` for `rows` rows: the white keys white, as tall as their row and half of each black row beside them, a hair
// between two; the black keys cut in the panel's dark over them, three fifths as long
const keyboard = (x0, x1, foot, h, lo, rows) => {
  let white = '', cut = ''
  const top = foot - (rows - .5) * h, bottom = foot + h / 2
  for (let i = 0; i < rows; i++) {
    const m = lo + i, y = foot - i * h
    if (BLACK.includes(m % 12)) { cut += box(x0, y - h / 2 + .3, x0 + (x1 - x0) * .6, y + h / 2 - .3); continue }
    const up = BLACK.includes((m + 1) % 12) ? h / 2 : 0, down = BLACK.includes((m + 11) % 12) ? h / 2 : 0
    white += box(x0, Math.max(top, y - h / 2 - up) + .35, x1, Math.min(bottom, y + h / 2 + down) - .35)
  }
  return el('', white) + el('cut', cut)
}
// a note from x0 to x1 on the row whose middle is y, h tall
const note = (x0, x1, y, h) => rounded(x0, y - h / 2, x1, y + h / 2, .8)
// A video: a film, a row of frames side by side across x0…x1 less a margin, each the next to the last, three of a
// 4:3 shape, its corners a little round, a gap between two, the row's middle on y; in each the sign every interface
// gives a picture, a line of hills and a small sun
const frames = (x0, x1, y) => {
  const k = 3, gap = 3, w = (x1 - x0 - 8 - gap * (k - 1)) / k, h = w * 3 / 4, top = y - h / 2
  let edge = '', sign = '', sun = ''
  for (let i = 0; i < k; i++) {
    const l = x0 + 4 + i * (w + gap), base = top + h - 4
    edge += rounded(l, top, l + w, top + h, 1.5)
    sign += line([[l + 3, base], [l + w * .38, top + h * .45], [l + w * .58, top + h * .66], [l + w * .76, top + h * .5], [l + w - 3, base]])
    sun += circle(l + w * .3, top + h * .28, 1.8)
  }
  return el('fn', edge) + el('fn g', sign) + el('g', sun)
}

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
// (half of a sound: its first or its second, for the two halves of a device)
const half = (env, second) => s => env((second ? .5 : 0) + s * .5)

// (a log scale of frequency from lo to hi Hz over x0…x1)
const logx = (x0, x1, lo, hi) => f => x0 + (x1 - x0) * Math.log(f / lo) / Math.log(hi / lo)
// (scientific pitch: a midi number's name, as the pages spell it; and its frequency at A4 = 440 Hz)
const NAME = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], named = m => NAME[m % 12] + (Math.floor(m / 12) - 1)
const hz = m => 440 * 2 ** ((m - 69) / 12)

const D = {
  // CONVERT
  // One sound, as it came in the left half, as it is written in the right, past the divider at the middle: the same
  // bars at the same pitch, their body a column of dots there, the sound in another form; its time lines under both.
  // Head: what the halves are, a WAV (a format it reads, in its list) and the MP3 it writes at 256 kbps (its format
  // menu's own words, the bitrate selected by default)
  'convert-audio': () => draw({ left: 'WAV', right: 'MP3 256 kbps' },
    soft([...timeLines(X0, XM, Y0, Y1), ...timeLines(XM, X1, Y0, Y1)])
    + wave(X0, XM, YM, WAVE.one, half(ACROSS), { seed: 11 }) + divider() + g('drawn', wave(XM, X1, YM, WAVE.one, half(ACROSS, true), { seed: 11, dots: true }))),
  // A video in the left half, a sequence of its frames, up to the divider at the middle; past it the sound drawn out of
  // it, alone, its time lines under it. Head: what the halves are, a video it reads (MP4, its page's list) and the MP3
  // it saves at 256 kbps (the format menu's own words, the shell's default)
  'extract-audio': () => draw({ left: 'MP4', right: 'MP3 256 kbps' },
    frames(X0, XM, YM) + divider() + soft(timeLines(XM, X1, Y0, Y1)) + g('drawn', wave(XM, X1, YM, WAVE.one, SAID, { seed: 23 }))),
  // Extract's other way: the new sound in the left half, in the cyan, alone, its time lines under it, up to the divider
  // at the middle; past it the video it goes into, a sequence of its frames, as they were. Head: the codec the new
  // sound is written in (AAC, the first of its codec menu) and the video it writes (MP4, its page's word)
  'video-audio': () => draw({ left: 'AAC', right: 'MP4' },
    soft(timeLines(X0, XM, Y0, Y1)) + g('drawn', wave(X0, XM, YM, WAVE.one, ACROSS, { seed: 9, tone: 'hot' })) + divider() + frames(XM, X1, YM)),
  // Notes, a melody over a bass, each on its semitone's row of a piano roll (the black keys' rows a stripe), in the
  // left half, up to the divider at the middle; past it the sound they make, each note struck where it begins and
  // dying away, its time lines under it. Head: what the halves are, the MIDI file it reads and the MP3 it writes at
  // 256 kbps (its format menu's own words)
  'midi-to-mp3': () => {
    const MEL = [[0, 3, 7], [3, 5, 9], [5, 8, 11], [8, 10, 9], [10, 14, 12], [14, 16, 11], [16, 19, 9], [19, 22, 7], [22, 26, 9], [26, 30, 7]], BASS = [[0, 10, 0], [10, 19, 3], [19, 30, 0]]
    const rh = 2 * WAVE.one / 13, foot = YM + WAVE.one - rh / 2, x = s => X0 + s * (XM - X0) / 30
    const on = [...MEL, ...BASS].map(([a]) => a / 30).filter((a, i, all) => all.indexOf(a) === i).map(a => [a, a ? .62 + .38 * rnd(a * 40) : 1])
    return draw({ left: 'MID', right: 'MP3 256 kbps' },
      stripes(X0, XM - 1, foot, rh, 60, 13) + soft(timeLines(XM, X1, Y0, Y1))
      + el('', [...MEL, ...BASS].map(([a, b, r]) => note(x(a) + .5, x(b) - .5, foot - r * rh, rh - .8)).join(''))
      + divider() + g('drawn', wave(XM, X1, YM, WAVE.one, struck(on, .045), { seed: 3 })))
  },
  // A sung line in the left half, its time lines under it, up to the divider at the middle; past it the notes found
  // in it, each on its semitone's row of a piano roll (the black keys' rows a stripe), where it was sung and as long,
  // the first from the divider on. Head: the MIDI file it writes (its "Save MIDI")
  'audio-to-midi': () => {
    const SUNG = [[0, .12, 2], [.14, .25, 5], [.27, .36, 4], [.39, .55, 7], [.58, .7, 9], [.72, .84, 7], [.86, 1, 12]]
    const rh = 2 * WAVE.one / 13, foot = YM + WAVE.one - rh / 2, x = s => XM + s * (X1 - XM)
    return draw({ right: 'MID' },
      soft(timeLines(X0, XM, Y0, Y1)) + stripes(XM + 1, X1, foot, rh, 60, 13)
      + wave(X0, XM, YM, WAVE.one, s => .35 + .65 * Math.abs(Math.sin(s * 9.4 + .3)) * (.6 + .4 * rnd(Math.round(s * 30))), { seed: 31 }) + divider()
      + g('drawn', el('', SUNG.map(([a, b, r]) => note(x(a) + .5, x(b) - .5, foot - r * rh, rh - .8)).join(''))))
  },
  // ANALYZE
  // The loudness of one song, as the page reports it: its integrated loudness large, and one plain meter from −40 to
  // 0 LUFS filled to that reading, the target set on it, −14 LUFS (the first the page offers), marked in the cyan with
  // its figure. The example is the app panel's (app-v2): a loud master, −9.8 LUFS integrated, so 4.2 dB louder than
  // the target it is turned down to. Head: the page's "Integrated loudness"
  'loudness': () => {
    const L = -9.8, x = v => X0 + (v + 40) / 40 * (X1 - X0), y0 = 100, y1 = 106
    return draw({ left: 'INTEGRATED' },
      big(X0, BIGB, num(L, 1)) + t(X0 + 66, BIGB, 'LUFS')
      + el('hl g', box(X0, y0, X1, y1)) + g('level', el('', box(X0, y0, x(L), y1)))
      + g('target', el('fn hot', `M${n(x(-14))} ${y0 - 4}V${y1 + 2}`), t(x(-14), y0 - 7, '−14', { a: 'middle', tone: 'hot' })))
  },
  // A song's spectrum as the page plots it, on a log scale of frequency (its decades named at the foot), 90 dB from
  // its peak to its floor: music's fall, its body in bars from the floor, cut off sharp at 16 kHz where a lossy coder
  // stopped, the floor past it; the cutoff found, dashed, as the page marks it (in motion it passes along the spectrum
  // from its low end and settles there); its grid the lines of its axes, each decade of frequency and each 30 dB.
  // Head: the page's "Cutoff frequency", 16.0 kHz, and its verdict, "Lossy source detected"
  'lossless-check': () => {
    const fx = logx(X0, X1, 20, 22050), fof = x => 20 * (22050 / 20) ** ((x - X0) / (X1 - X0)), y0 = Y0 + 2, y1 = Y1 - 11, dy = v => y0 + (y1 - y0) * -v / 90, cut = 16000
    // (music's spectrum: a swell in the bass, then falling some 4.4 dB an octave, a grain on it)
    const db = f => { const o = Math.log2(f / 500); return -6 - 4.4 * Math.max(0, o) + 2.4 * Math.min(0, o) + 5 * hump(Math.log2(f), Math.log2(80), .7) + 4.5 * (rnd(Math.round(f / 37)) - .5) }
    const level = x => fof(x) < cut ? dy(Math.min(-2, db(fof(x)))) : dy(-84 + 3 * rnd(x))
    const pts = []
    for (let x = X0; x <= X1; x += 1) pts.push([x, level(x)])
    let body = ''
    for (let x = X0 + 1; x < X1; x += PITCH) body += `M${x} ${y1}V${n(level(x) + 1.5)}`
    return draw({ left: 'CUTOFF 16.0 kHz', right: 'LOSSY' },
      soft([...[100, 1000, 10000].map(f => [fx(f), Y0, fx(f), y1]), ...rowLines(X0, X1, [-30, -60].map(dy))])
      + el('bd g', body) + el('ln', line(pts)) + el('hl g', `M${X0} ${y1}H${X1}`)
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join('')
      + moved('scan', { dx: X0 + 2 - fx(cut) }, el('fn hot dash', `M${n(fx(cut))} ${y0 - 2}V${y1}`)))
  },
  // The key found: a wheel of the twelve notes (C at its top, the semitones on round it), each wedge as strong as the
  // note is in the key, by Krumhansl and Kessler's profile of a minor key (1982), A minor's, the key found lit (in
  // motion the wheel turns a quarter and comes to rest on it); beside it the key's seven notes, in the tool's own
  // spelling, a bar each as long (in motion growing to it). Head: the key and the tempo as the page prints them ("A
  // minor", "144 BPM": the app panel's example, app-v1)
  'key-bpm': () => {
    const KK = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], tonic = 9, of = m => KK[(m - tonic + 12) % 12], top = Math.max(...KK), low = Math.min(...KK)
    const cx = 54, cy = YM, r0 = 11, r1 = 44, NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
    let wedges = ''
    for (let m = 0; m < 12; m++) if (m !== tonic) wedges += `<path fill-opacity="${n(.14 + .86 * (of(m) - low) / (top - low))}" d="${wedge(cx, cy, r0, r1, m * 30 - 15 + .6, m * 30 + 15 - .6)}"/>`
    const SCALE = [9, 11, 0, 2, 4, 5, 7], rh = (Y1 - Y0) / 7, bx = 124, bw = X1 - bx
    return draw({ left: 'A minor', right: '144 BPM' },
      moved('dial', { deg: -90 }, wedges, el('hot', wedge(cx, cy, r0, r1, tonic * 30 - 15 + .6, tonic * 30 + 15 - .6)))
      + SCALE.map((m, k) => t(108, Y0 + rh * (k + .5) + 3.2, NAMES[m], { tone: m === tonic ? '' : 'g' })).join('')
      + g('strength', el('', SCALE.map((m, k) => box(bx, Y0 + rh * (k + .5) - 2, bx + bw * of(m) / top, Y0 + rh * (k + .5) + 2)).join(''))))
  },
  // A note heard, large, as the page names it (A4); under it one row of ticks, fifty cents either way (as the page's
  // meter), their bottoms on one level, nothing drawn along it: a tick each five cents, taller each twenty-five, its
  // middle white and the tallest, the needle at +3 in the cyan the tallest of all (in motion it swings in from the
  // flat side and settles there); the figures at the foot. Head: what the page prints under the note, its frequency,
  // computed (440 × 2^(3/1200) = 440.8 Hz), and its cents (+3, the app panel's example, app-v1)
  'tuner': () => {
    const cents = 3, x = c => XM + c / 50 * (XM - X0 - 12), foot = 110
    let tk = ''
    for (let c = -50; c <= 50; c += 5) if (c) tk += `M${n(x(c))} ${foot}V${foot - (c % 25 ? 8 : 14)}`
    return draw({ left: `${(440 * 2 ** (cents / 1200)).toFixed(1)} Hz`, right: `+${cents} cents` },
      big(XM, BIGB, 'A', 'middle') + t(XM + 12, BIGB, '4') + el('fn g', tk) + el('ln', `M${XM} ${foot}V${foot - 20}`)
      + moved('needle', { dx: x(-30) - x(cents) }, el('ln hot', `M${n(x(cents))} ${foot}V${foot - 26}`))
      + [-50, 0, 50].map(c => t(x(c), Y1, c > 0 ? `+${c}` : num(c), { a: 'middle', tone: 'g' })).join(''))
  },
  // A spectrogram as the page draws it on its linear scale of frequency (0 to 2 kHz, its kilohertz named at the left,
  // a thin line each, behind), flat: a solid run a harmonic, in steps of tone as it dies, flush one after the other
  // (white, then two flat greys, the higher the sooner gone), on rows an even pitch apart, 110 Hz, with air between,
  // the two notes' rows never touching: a plucked note, A3, its harmonics at whole multiples of 220 Hz from the start,
  // on every other row; and, struck later, a clarinet's A2, its harmonics odd multiples of 110 Hz (a clarinet's
  // spectrum is its odd harmonics), on the rows between (in motion the runs drawn out in time from the left). Head:
  // the page's word for its frequency axis, linear
  'spectrogram': () => {
    const x0 = 28, y0 = Y0 + 4, y1 = Y1 - 4, fy = f => y1 - (y1 - y0) * f / 2000, span = X1 - x0, levels = ['', 'l1', 'l2'], segs = { '': '', l1: '', l2: '' }, th = 2.6
    for (const [f0, step, start, life] of [[220, 1, 0, 1], [110, 2, .45, .55]]) for (let h = 1; f0 * h < 1990; h += step) {
      const k = (h + step - 1) / step, a = (.8 + .2 * rnd(h * 7 + f0)) / (1 + .25 * (k - 1)), y = fy(f0 * h)
      const len = span * life * (.2 + .8 * a) * (1 - start), from = x0 + span * start
      // (the run in three steps of tone, each a part of its length, the stronger its harmonic the more of it white)
      const cuts = [0, .3 + .35 * a, .7 + .1 * a, 1]
      for (let j = 0; j < 3; j++) segs[levels[j]] += box(from + len * cuts[j], y - th / 2, from + len * cuts[j + 1], y + th / 2)
    }
    return draw({ left: 'LINEAR' },
      soft(rowLines(x0, X1, [500, 1000, 1500].map(fy))) + [1, 2].map(k => t(x0 - 4, fy(k * 1000) + 3.2, `${k}k`, { a: 'end', tone: 'g' })).join('')
      + g('drawn', ...['l2', 'l1', ''].map(k => el(k, segs[k]))))
  },
  // A sweep sent (a sine whose pitch rises exponentially, as the page's log sweep does, drawn over a shorter span of
  // pitch) in the left half, its time lines under it, up to the divider at the middle; past it what the room gave
  // back: its response on a log scale (its decades named at the plot's foot, a line each, and a line each 10 dB its
  // grid), its body in bars from its floor, 0 dB at 1 kHz where the page levels it, set; the low end rolled off, a
  // room's peaks and dips under 200 Hz, the top falling away (in motion the response drawn out from the divider).
  // Head: the sweep, its length as the page says it ("The sweep lasts 3 seconds"), and what it gives back, the page's
  // frequency response
  'measure': () => {
    const sweep = curve(X0, XM, s => YM - 4 - WAVE.one * Math.sin(2 * Math.PI * 3.6 * (Math.exp(2.4 * s) - 1) / 2.4) * ease(0, .04, s))
    const fx = logx(XM, X1, 30, 20000), fof = x => 30 * (20000 / 30) ** ((x - XM) / (X1 - XM)), y1 = Y1 - 11, dy = v => (Y0 + y1) / 2 - 4 - v * 2.4
    const db = f => { const o = Math.log2(f / 1000); return -14 * (1 - ease(Math.log2(30 / 1000), Math.log2(90 / 1000), o)) + 7 * hump(o, Math.log2(55 / 1000), .25) - 9 * hump(o, Math.log2(110 / 1000), .2) + 5 * hump(o, Math.log2(170 / 1000), .18) + 1.4 * Math.sin(o * 5) * (o > 0 ? .6 : 1) - 12 * ease(Math.log2(9000 / 1000), Math.log2(20000 / 1000), o) }
    const level = x => dy(db(fof(x)) - db(1000)), pts = []
    for (let x = XM; x <= X1; x += 1) pts.push([x, level(x)])
    let body = ''
    for (let x = XM + 1; x < X1; x += PITCH) body += `M${x} ${y1}V${n(level(x) + 1.5)}`
    return draw({ left: 'SWEEP 3 s', right: 'RESPONSE' },
      soft([...timeLines(X0, XM, Y0, y1), ...[100, 1000, 10000].map(f => [fx(f), Y0, fx(f), y1]), ...rowLines(XM + 2, X1, [10, 0, -10].map(dy))])
      + el('ln', sweep) + g('drawn', el('bd g', body), el('ln', line(pts)), el('hot', circle(fx(1000), dy(0), 2))) + divider()
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join(''))
  },
  // A chirp sent (the page's: a sweep from 500 Hz to 10 kHz in 100 ms, its level even, so its wave a flat block of
  // bars, faded in and out) and the same chirp heard back through the microphone, later, two lanes on one clock (its
  // time lines each 25 ms, named at the foot each 50); between their starts the delay found (in motion the chirp heard
  // back comes from where it was sent to where it was heard). Head: the page's "Round trip" and its value, read off
  // the clock (34.0 ms)
  'latency': () => {
    const ms = (X1 - X0) / 150, x = v => X0 + v * ms, late = 34, block = s => ease(0, .04, s) * (1 - ease(.92, 1, s)), y1 = Y1 - 12, l0 = Y0 + 16, l1 = y1 - 18, ya = (l0 + l1) / 2
    return draw({ left: 'ROUND TRIP', right: `${late.toFixed(1)} ms` },
      soft([25, 50, 75, 100, 125].map(v => [x(v), Y0, x(v), y1]))
      + wave(x(0), x(100), l0, WAVE.two, block, { seed: 4, grain: .12 }) + moved('echo', { dx: -late * ms }, wave(x(late), x(late + 100), l1, WAVE.two, block, { seed: 8, grain: .12 }))
      + [0, 50, 100, 150].map(v => t(x(v), Y1, v === 150 ? '150 ms' : String(v), { a: v ? v === 150 ? 'end' : 'middle' : 'start', tone: 'g' })).join('')
      + el('fn hot', `M${x(0)} ${ya}H${n(x(late))}` + head(x(0), ya, -1) + head(x(late), ya, 1) + `M${x(0)} ${ya - 4}V${ya + 4}M${n(x(late))} ${ya - 4}V${ya + 4}`))
  },
  // Speech, a few words, its time lines each second (5 s across); under each burst a box, a word found, as long as
  // it, under where it was said (boxes, not words; in motion a caret passes over the speech and each word's box comes
  // as the caret reaches it). Head: when those words were said, from and to, as a player shows time (the page's own
  // format, fmtTime: 0:01 – 0:04)
  'transcribe': () => {
    const WORDS = [[1.02, 1.38], [1.46, 1.9], [1.98, 2.2], [2.5, 2.96], [3.04, 3.3], [3.42, 3.82], [3.88, 4.2]], sx = s => X0 + (X1 - X0) * s / 5
    const env = voice(WORDS.flatMap(([a, b], k) => [[(a + (b - a) * .3) / 5, (b - a) * .3 / 5, .85 + .15 * rnd(k)], [(a + (b - a) * .75) / 5, (b - a) * .22 / 5, .55 + .3 * rnd(k + 9)]]))
    const time = s => `0:${String(Math.round(s)).padStart(2, '0')}`
    return draw({ left: `${time(WORDS[0][0])} – ${time(WORDS.at(-1)[1])}` },
      soft([1, 2, 3, 4].map(s => [n(sx(s)), Y0, n(sx(s)), Y1])) + wave(X0, X1, 64, WAVE.one, env, { seed: 13 })
      + g('cursor', el('fn', `M${X0} ${64 - WAVE.one - 4}V${64 + WAVE.one + 4}`))
      + g('spoken', ...WORDS.map(([a, b]) => `<path class="fn" style="--at: ${n(b / 5)}" d="${rounded(sx(a) + .5, 104, sx(b) - .5, 114, 1)}"/>`)))
  },
  // EDIT
  // One voice, in a hiss in the left half (specks round it, its quiet filled with noise), up to the divider at the
  // middle; clean past it; its time lines under both. Head: the method the page's classifier chooses for noise under a
  // voice, in its menu's own words ("omlsa: noise under speech")
  'denoise': () => {
    const noisy = s => Math.max(ACROSS(s * .5), .22 + .1 * rnd(Math.round(s * 300)))
    let specks = ''
    for (let x = X0 + 1; x < XM - 1; x += 2) for (let y = Y0 + 2; y < Y1 - 2; y += 2) {
      const k = Math.round(x * 71 + y * 131), d = Math.abs(y - YM), loud = WAVE.one * ACROSS((x - X0) / (XM - X0) * .5)
      if (d > loud * .9 && rnd(k) < .32 * (1 - ease(6, 36, d - loud * .5))) specks += circle(x, y, .5)
    }
    return draw({ left: 'omlsa', right: 'noise under speech' },
      soft([...timeLines(X0, XM, Y0, Y1), ...timeLines(XM, X1, Y0, Y1)])
      + g('hiss', el('g', specks)) + wave(X0, XM, YM, WAVE.one, noisy, { seed: 17 }) + divider() + wave(XM, X1, YM, WAVE.one, half(ACROSS, true), { seed: 17 }))
  },
  // A held tone's first three partials, each wavering as far as its multiple (wow slow, flutter quick), in the left
  // half, up to the divider at the middle; past it the same three made steady (in motion drawn out from the divider);
  // its grid a line at each partial's true pitch, the one each wavers about and lands on. Head: what it tracks, by its
  // default method ("Track the music's own partials"), and the speed it brings them back to (100 %, the page's
  // "nominal")
  'dewow': () => {
    const dev = x => .5 * Math.sin(2 * Math.PI * x / 52) + .14 * Math.sin(2 * Math.PI * x / 7.5), ys = [112, 78, 44], tone = k => k > 1 ? 'g' : ''
    const wobble = k => el(ink('ln', tone(k)), curve(X0, XM, s => ys[k - 1] - k * 5 * dev(X0 + (XM - X0) * s) * (1 - ease(.9, 1, s))))
    return draw({ left: 'PARTIALS', right: 'SPEED 100 %' }, soft(rowLines(X0, XM - 2, ys)) + wobble(3) + wobble(2) + wobble(1)
      + g('drawn', ...[3, 2, 1].map(k => el(ink('ln', tone(k)), `M${XM} ${ys[k - 1]}H${X1}`))) + divider())
  },
  // A tune's notes on their semitones' rows of a piano roll (the black keys' rows a stripe), the piano's keys down the
  // roll's left edge, where they were left grey; the same tune three semitones higher and a little quicker (105 %),
  // white, each over its ghost (in motion rising from where they were). Its roll the field's height: the roll is the
  // whole figure here, no wave beside it to match. Head: the two set as the page reports them ("Pitch +3 semitones",
  // "Tempo 105 %": its short form, "st")
  'pitch-tempo': () => {
    const TUNE = [[0, 7, 0], [8, 15, 2], [16, 23, 4], [24, 29, 3], [30, 37, 5], [38, 45, 7], [46, 53, 6], [54, 67, 9]]
    const rh = 6, foot = Y1 - 3, up = 3, k = 1 / 1.05, k1 = X0 + 10, x = s => k1 + 2 + s * (X1 - k1 - 2) / 67
    return draw({ left: 'PITCH +3 st', right: 'TEMPO 105 %' },
      stripes(k1 + 1, X1, foot, rh, 60, 16) + keyboard(X0, k1, foot, rh, 60, 16) + el('g', TUNE.map(([a, b, r]) => note(x(a) + .5, x(b) - .5, foot - r * rh, rh - 1.4)).join(''))
      + moved('step', { dy: up * rh }, el('', TUNE.map(([a, b, r]) => note(x(k * a) + .5, x(k * b) - .5, foot - (r + up) * rh, rh - 1.4)).join(''))))
  },
  // A talk, its time lines each half second (4 s across), its pauses shaded where they are longer than 0.5 s (the
  // page's default; in motion each shade closes in to what is kept of it, 0.25 s), the waveform alone. Head: the
  // pauses it looks for, as its form says it ("pauses longer than 0.5 s"), and what it removed, as the page reports it
  // ("Removed 1.10s": each such pause shortened to 0.25 s, its default)
  'desilence': () => {
    const P = [[.1, 1], [1.9, 2.7], [3.4, 4]], sx = s => X0 + (X1 - X0) * s / 4
    const env = s => Math.max(0, ...P.map(([a, b]) => { const u = (s * 4 - a) / (b - a); return u < 0 || u > 1 ? 0 : ease(0, .1, u) * (1 - ease(.8, 1, u)) * (.45 + .55 * Math.abs(Math.sin(u * 9 + a))) }))
    const gaps = P.slice(1).map(([a], k) => [P[k][1], a]).filter(([a, b]) => b - a > .5)
    const removed = gaps.reduce((s, [a, b]) => s + (b - a) - .25, 0)
    return draw({ left: 'PAUSES > 0.5 s', right: `−${removed.toFixed(2)} s` },
      soft([.5, 1, 1.5, 2, 2.5, 3, 3.5].map(s => [n(sx(s)), Y0, n(sx(s)), Y1]))
      + g('close', ...gaps.map(([a, b]) => `<path class="sh" style="--to: ${n(.25 / (b - a))}" d="${box(sx(a), Y0, sx(b), Y1)}"/>`))
      + wave(X0, X1, YM, WAVE.one, env, { seed: 19 }))
  },
  // A song as two lanes, a sign before each: its voice, a microphone, and the rest, a note; in the left half both as
  // they came, up to the divider at the middle; past it the voice taken out, grey, the rest kept, white; their time
  // lines under both. Head: what the right half is, as the page names it ("Remove vocals (karaoke)")
  'vocal-remover': () => {
    const rest = s => .62 + .2 * Math.sin(s * 19) * Math.cos(s * 5) + .18 * hits(8)(s), x0 = X0 + 14, ya = lane(0, 2), yb = lane(1, 2)
    const mic = rounded(X0 + 3, ya - 6, X0 + 7, ya + 2, 2) + `M${X0 + 1.5} ${ya}a3.5 3.5 0 0 0 7 0M${X0 + 5} ${ya + 3.5}V${ya + 7}M${X0 + 3} ${ya + 7}H${X0 + 7}`
    const crotchet = circle(X0 + 4, yb + 5, 2.2) + `M${X0 + 6.2} ${yb + 5}V${yb - 5}l3 1.6`
    return draw({ right: 'KARAOKE' },
      soft([...timeLines(x0, XM, Y0, Y1), ...timeLines(XM, X1, Y0, Y1)])
      + el('fn', mic + crotchet) + wave(x0, XM, ya, WAVE.two, half(SAID), { seed: 5 }) + wave(x0, XM, yb, WAVE.two, half(rest), { seed: 9 }) + divider()
      + g('taken', wave(XM, X1, ya, WAVE.two, half(SAID, true), { seed: 5, tone: 'g' })) + wave(XM, X1, yb, WAVE.two, half(rest, true), { seed: 9 }))
  },
  // A song in the left half, alone, up to the divider at the middle; past it the four stems it is split into, four
  // lanes, from the divider on: the voice's phrases, the drums' hits, the bass's notes, the rest's swells; their time
  // lines under both. Head: the model it loads by default (SCNet, its menu's word) and the stems, top to bottom, in the
  // page's own words ("vocals, drums, bass and other")
  'stem-splitter': () => {
    const drums = hits(16), bass = struck(Array.from({ length: 8 }, (_, k) => [k / 8, .75 + .25 * rnd(k)]), .1)
    const pad = s => .12 + .7 * (hump(s, .2, .1) + hump(s, .55, .11) + .8 * hump(s, .88, .07))
    const mix = s => Math.min(1, .65 * song(s) + .4 * SAID(s))
    return draw({ left: 'SCNet', right: 'vocals drums bass other' },
      soft([...timeLines(X0, XM, Y0, Y1), ...timeLines(XM, X1, Y0, Y1)])
      + wave(X0, XM, YM, WAVE.one, mix, { seed: 2 }) + divider() + g('lane', ...[SAID, drums, bass, pad].map((env, i) => wave(XM, X1, lane(i, 4), WAVE.four, env, { seed: [3, 9, 29, 7][i] }))))
  },
  // Speech's melody as the editor draws it: a row each semitone (the black keys' rows a stripe), C and G named at the
  // left; a syllable a note on the row of its centre, its pitch through it a line over it; one syllable lifted from F3
  // to A3, where it was left grey (in motion lifted from there). Its roll the field's height: the roll is the whole
  // figure here. Head: the lifted syllable as the editor names it ("A3, 220.0 Hz", noteToHz) and where it was (the
  // editor: "was F3")
  'prosody': () => {
    const lo = 47, rows = 14, rh = (Y1 - Y0 - 3) / rows, y = m => Y1 - (m - lo + .5) * rh, x0 = 30
    // (each syllable its centre, in semitones, and how far its pitch moves through it; a phrase falling to its end)
    const SYL = [[52.2, 1.4], [54.6, .8], [56, -1], [53, -.8], [54.4, 1], [53.2, -.8], [51.6, -1], [50.4, -1.6]]
    const slot = (X1 - x0) / SYL.length, lift = 3, from = 53, to = 57
    let notes = '', contour = '', ghost = '', lifted = '', liftedLine = ''
    SYL.forEach(([c, d], k) => {
      const a = x0 + k * slot + 1, b = a + slot * .82, dm = k === lift ? to - from : 0
      const pitch = m => u => y(c + m + d * (u - .5) + .3 * Math.sin(u * 6 + k * 2)), block = m => rounded(a, y(c + m) - rh * .42, b, y(c + m) + rh * .42, 1)
      if (k === lift) { ghost += block(0); lifted += block(dm); liftedLine += curve(a, b, pitch(dm)) } else { notes += block(0); contour += curve(a, b, pitch(dm)) }
    })
    return draw({ left: `${named(to)} ${hz(to).toFixed(1)} Hz`, right: `${named(from)} → ${named(to)}` },
      stripes(x0, X1, y(lo), rh, lo, rows) + [48, 55, 60].map(m => t(x0 - 4, y(m) + 3.2, named(m), { a: 'end', tone: 'g' })).join('')
      + el('g', notes + ghost) + el('ln', contour) + moved('drag', { dy: (to - from) * rh }, el('hot', lifted), el('ln', liftedLine)))
  },
  // MAKE
  // The tempo, large (120, its default), and the clicks it plays over one bar of 4/4 (its default beats a bar), each
  // beat divided in four (sixteenths, its finest): a tall white bar on the beat and three short grey ones after it,
  // sixteen marks, the beat that sounds in the cyan, the first at rest (in motion the beats light in turn at 120, a
  // beat each half second). Head: what the large figure is, the page's own unit, and the bar, its four beats ("Beats
  // 4", its default)
  'metronome': () => {
    const sx = i => X0 + 3 + i * (X1 - X0 - 6) / 15, base = Y1 - 2
    let between = ''
    for (let i = 0; i < 16; i++) if (i % 4) between += `M${n(sx(i))} ${base}V${base - 12}`
    return draw({ left: 'BPM', right: '4 / 4' },
      big(X0, BIGB, '120') + el('fn g', between) + g('beat', ...[0, 4, 8, 12].map(i => el(ink('ln', !i && 'hot'), `M${n(sx(i))} ${base}V${base - 36}`))))
  },
  // A take written as it comes in, in the left half, alone, its time lines each second (14 units), up to the head at
  // the middle, red (in motion written out from the left up to the head); past it the silence still to come, its
  // zeros a dotted line on to the field's edge. Head: the record key and the time it has run as the page shows it
  // (0:07, the take drawn seven seconds long)
  'recorder': () => {
    let zeros = ''
    for (let x = XM + 3; x < X1; x += 3) zeros += circle(x, YM, .5)
    return draw({ left: '0:07', mark: { w: 10, cls: 'rec', d: circle(M + 3.2, HB - 3.3, 3.2) } },
      soft([...timeLines(X0, XM, Y0, Y1), ...timeLines(XM, X1, Y0, Y1)]) + g('drawn', wave(X0, XM, YM, WAVE.one, s => SAID(s * .78), { seed: 7 })) + el('g', zeros)
      + g('pen', el('fn rec', `M${XM} ${Y0 + 1}V${Y1}`), el('rec', circle(XM, Y0 + 1, 2))))
  },
  // A tone, its default (a sine, A4, 440 Hz): two periods and a little more over 5 ms, its time lines each ms, one
  // period bracketed (1000 / 440 = 2.27 ms) (in motion the sine running on, drawn again from its left, over and over).
  // Head: its note and frequency (its "Note" and "Hz" fields), and the level it plays at (−18 dBFS, its default)
  'tone-generator': () => {
    const sx = ms => X0 + (X1 - X0) * ms / 5, f = .44, amp = WAVE.one, y = YM + 8, p = 1 / f
    return draw({ left: 'A4 440 Hz', right: '−18 dBFS' },
      soft([1, 2, 3, 4].map(ms => [n(sx(ms)), y - amp - 1, n(sx(ms)), Y1])) + `<path class="ln sine" pathLength="1" d="${curve(X0, X1, s => y - amp * Math.sin(2 * Math.PI * f * 5 * s))}"/>` + el('hl g', `M${X0} ${y}H${X1}`)
      + el('fn g', `M${n(sx(p / 4))} ${y - amp - 5}H${n(sx(p + p / 4))}` + ticks([sx(p / 4), sx(p + p / 4)], y - amp - 3, 4)) + t(sx(p * .75), y - amp - 8, `${p.toFixed(2)} ms`, { a: 'middle', tone: 'g' }))
  },
}

export default Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()]))

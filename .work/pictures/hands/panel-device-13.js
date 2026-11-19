// The set "panel" as the thirteenth devices (home/pictures/panel.js as it stood 17 Nov 17:22, copied whole, its default export the
// pictures by slug as the workshop reads them; with panel-device-13.css, panel.css then): the strips streaming by whole
// bars, a reading line passing over the read figures, the spectrogram's second note on the first's rows, Geist
// The tools' pictures, "panel": each tool a device, a black panel on the sheet, its processing drawn on it (the hand
// the owner asked for 16 Nov, after a sheet of black devices on a light ground: "so fine and aesthetic, there's charm
// in them. Each device shows some kind of processing in it", with the clarity of the paper hand's figures before it;
// drawn again smaller the same night, set right on the 17th: each figure its own soft grid, no line of labels under
// it ("label at the top is enough"), words where they make a device read at once. Every earlier hand is the
// workshop's, .work/pictures/hands/).
//
// The system, held by every device:
//   box      W × H units, one size for every tool; at a 1440 px window a unit is about a pixel (four across in the
//            tray, 208 px each). The margin M on every side, the field 18 units under it at the top (the head's room)
//   head     the one line of chrome, at the top, on HB, all of it in the one grey: at its left and at its right a
//            readout, only where it says something a reader needs and the tool's own page shows it (a format and its
//            bitrate, a key and a tempo, a cutoff, a round trip, a method); a label before a value where the value
//            needs naming (CUTOFF 16.0 kHz). Every device at least one; a side may be empty. Nothing under the figure
//   field    under it, X0 to X1 across, Y0 to Y1 down: what the tool does to a sound, drawn as an instrument plots it.
//            Where it turns one thing into another, a pass (THE PASS, below): the source and the result each across
//            the field, at rest the source at the left of the caret, the divider white at the device's middle, and the
//            result at its right, nothing between: the source runs up to it and the result begins at it. Where the
//            tool's answer is a value (a loudness, a note, a tempo), the value large
//            (Geist, on BIGB), a quiet figure under it. An axis only where the figure is read against it, its figures
//            at the field's foot or its left
//   grid     the figure's own, in its plot area only, of its kind: a wave's time lines, even steps of time; a piano
//            roll's stripes, the black keys' rows a shade lighter; a plot's lines of its axes, at the figures it
//            names; a value, a wheel, a video's film none. Every line one quiet strength, plain, simply stopping (a
//            wave's ROOM short of the field's top and foot, so the caret stands over it), no frame
//   type     Geist, the page's sans (the owner, 17 Nov; Geist Mono before), its figures tabular, so a value that steps
//            moves nothing beside it; two sizes: the readouts' (9 units) and the large value's. Words where they make a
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
//   motion   pointed at, what the tool does, in a loop, as long as it is pointed at (panel.css, Motion): what moves
//            a group of a class of its own; at rest the drawing, still
// No two alike at a glance. A tool's picture is found by its slug; where it stands on the home is its shelf's order
export const W = 216, H = 136
// (the margin, the device's air round all it holds, 14 units (10 before the owner's "a little bit more", 17 Nov); the
// field under the head line, its top 18 units under the margin, the head line's room, so a device cropped of its head
// (panel.css, a phone's) keeps the same margin over its field)
const M = 14, X0 = M, X1 = W - M, XM = W / 2, Y0 = M + 18, Y1 = H - M, YM = (Y0 + Y1) / 2
// (the head's baseline, its capitals' top 11.7 units under the device's top, no more than the margin at its sides (the
// owner, 17 Nov: less room over it; 15 before); the large value's baseline; the words' widest advance in Geist at 9
// units, .62 em, a capital's, so a head is never laid narrower than it is; the wave's pitch)
const HB = M + 4.3, BIGB = M + 52, ADV = 9 * .62, PITCH = 2
// a wave's grid stops ROOM short of the field's top and foot, so the caret, the field's height, stands over it at
// both ends: GY0 to GY1
const ROOM = 6, GY0 = Y0 + ROOM, GY1 = Y1 - ROOM
// a wave's loudest bar, each way of its line: alone in the field or in a half, in one of two lanes, in one of four
// (alone, a fifth under the 28 the transcriber's and the silence remover's were made one at, as it was still heavy)
export const WAVE = { one: 22, two: 12, four: 6 }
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
// .wv a wave's bars, .hl a hairline, .gd a grid's line and .st a piano roll's stripe; .cut the panel's own dark, cut
// out of what lies under it; a group, what moves. A readout: <text>, white but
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

// THE DEVICE: its head and the figure. left, right: the head's readouts, each a string, all in the grey, or { steps,
// beat }: values that change in motion, in turn, a beat each (panel.css's own where none is said), the first the one at
// rest, each true; with lag, ahead: the rest value for that moment as the motion starts, then the second, the one the
// figure moves to, the rest value again last (.steps.ahead); or { swap, was, now }: a value as it was and as it is, the
// one at rest now, changed in motion when the thing it names changes (panel.css, by its swap's name); mark: a sign
// before the left one, { w, d, cls }. The head is one group, so a device too small to hold its readouts loses it whole
// (panel.css)
const steps = (o, texts) => `<g class="steps${o.lag ? ' ahead' : ''}"${o.beat || o.lag ? ` style="${[o.beat && `--beat: ${o.beat}`, o.lag && `--lag: ${o.lag}`].filter(Boolean).join('; ')}"` : ''}>${texts.join('')}</g>`
const laid = (s, from, way) => s?.swap
  ? { out: `<g class="swap ${s.swap}">${s.was ? t(from, HB, s.was, { a: way > 0 ? 'start' : 'end', tone: 'g' }) : ''}${t(from, HB, s.now, { a: way > 0 ? 'start' : 'end', tone: 'g' })}</g>`, x: from + way * Math.max(wide(s.was), wide(s.now)) }
  : s?.steps
  ? { out: steps(s, s.steps.map(v => t(from, HB, v, { a: way > 0 ? 'start' : 'end', tone: 'g' }))), x: from + way * Math.max(...s.steps.map(wide)) }
  : { out: t(from, HB, s, { a: way > 0 ? 'start' : 'end', tone: 'g' }), x: s ? from + way * wide(s) : from }
const device = ({ left, right, mark }, figure) => {
  const lead = mark ? mark.w : 0, l = laid(left, M + lead, 1), r = laid(right, X1, -1)
  if (l.x + 8 > r.x) throw Error(`panel: the head's readouts run into each other: ${JSON.stringify([left, right])}`)
  return g('chrome', mark ? el(mark.cls, mark.d) : '', l.out, r.out) + figure
}
const draw = (o, figure) => ({ viewBox: `0 0 ${W} ${H}`, svg: device(o, figure) })

// THE GRIDS: lines of one quiet strength, plain: each simply stops where it ends, no fade, no frame. lines: [x0, y0,
// x1, y1], each across or down; a line down at an even unit, so it falls between a wave's bars, never on one
const soft = lines => el('gd', lines.map(([x0, y0, x1, y1]) => { if (x0 === x1) x0 = x1 = Math.round(x0 / 2) * 2; return `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}` }).join(''))
// a wave's time lines: down at each `step` units from x0, inside x0…x1 (even units, between the bars), from GY0 to GY1
// unless told otherwise
const timeLines = (x0, x1, y0 = GY0, y1 = GY1, step = 14) => { const ls = []; for (let x = x0 + step; x < x1 - 1; x += step) ls.push([x, y0, x, y1]); return ls }
// rows' lines: across from x0 to x1 at each y
const rowLines = (x0, x1, ys) => ys.map(y => [x0, y, x1, y])
// A piano roll's stripes, x0 to x1: a black key's row (midi `lo` up, a row each semitone `h` tall, the row of `lo`
// centred on `foot`, so many) a band a shade lighter than the panel, plain as a grid line
const BLACK = [1, 3, 6, 8, 10]
const stripes = (x0, x1, foot, h, lo, rows) => {
  let d = ''
  for (let i = 0; i < rows; i++) if (BLACK.includes((lo + i) % 12)) d += box(x0, foot - i * h - h / 2, x1, foot - i * h + h / 2)
  return el('st', d)
}

// THE PARTS
// The wave: a bar at every odd unit from x0 to x1 (two even units: a divider's place), about its line y, as loud as its
// envelope env(t) (t 0…1 along it), each bar its own grain, read off its place (or its place in a period counted from
// the field's left edge, so a wave that runs on meets itself), so two pieces of one sound meet, and
// as far over the line as under it; scaled so its loudest bar reaches amp units each way (WAVE: one size alone, one in
// two lanes, one in four), whatever its envelope; half a unit each way at the least, so a quiet stretch is still the
// wave. tone: the grey for a wave taken away or one that was; dots: the bar's body a column of dots at the same pitch
// (a sound written in another form; .dotted, a line dotted each 2 units)
const wave = (x0, x1, y, amp, env, { seed = 0, grain = .35, tone = '', dots = false, period } = {}) => {
  const xs = [], at = x => period ? X0 + ((x - X0) % period + period) % period : x
  for (let x = Math.ceil((x0 - 1) / PITCH) * PITCH + 1; x <= x1 - 1 + 1e-9; x += PITCH) xs.push(x)
  const raw = xs.map(x => Math.max(0, env((x - x0) / (x1 - x0))) * (1 - grain * rnd(Math.round(at(x) * 7.3) + seed))), top = Math.max(...raw)
  let d = ''
  xs.forEach((x, i) => {
    const a = Math.max(.5, amp * raw[i] / top)
    const v = dots ? Math.floor(a / PITCH) * PITCH : a
    d += `M${n(x)} ${n(y - v)}V${n(y + v)}`
  })
  return el(ink(dots ? 'dotted' : 'wv', tone), d)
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
// A video: a film strip on its side, as the icon every interface gives a video stands upright: a row of frames of a 4:3
// shape, square-cornered, on a pitch of FILM units (2 between two), three to a half, each a soft outline, the grey,
// over a quiet fill (half-filled: the owner, 17 Nov), and over and under them a row of small squares, its perforations,
// close together, six to a frame, grey. From x0, its first frame where the field's would be centred, on to x1; its
// middle on y. A strip of it repeats in FILM units, so it can run on (a stream)
const FILM = 30
const film = (x0, x1, y) => {
  const p = FILM, w = p - 2, fh = w * .75, q = 3, top = y - fh / 2, s = x0 + ((X1 - X0) - (Math.floor((X1 - X0 + 2) / p) * p - 2)) / 2
  let frames = '', holes = ''
  for (let l = s; l < x1; l += p) {
    frames += box(l + .5, top + .5, l + w - .5, top + fh - .5)
    for (let j = 0; j < 6; j++) { const c = l + w / 12 + j * p / 6; holes += box(c - q / 2, top - 2 - q, c + q / 2, top - 2) + box(c - q / 2, top + fh + 2, c + q / 2, top + fh + 2 + q) }
  }
  return el('l2', frames) + el('fn g sq', frames) + el('g', holes)
}
// THE PASS, the devices with a caret between a source and a result: what the tool takes and what it gives, each a
// strip that repeats in its own period (P units: a field's half, the whole field, or a film's frame), drawn from one
// period before the field's left edge to its right edge, so it can run on to the right without a seam, its first
// frame the picture at rest, untransformed; each side its still
// part (its grid, a roll's stripes) and its strip. The result over the source on a ground of the panel's own dark
// (.cut, as tall as y0…y1: the band where the two differ, and a field's width past each side of it, so the result's
// box stands still and even about the caret whatever its strip does: panel.css cuts it at that box's middle, the
// caret's, and a swipe at its thirds, the field's edges); both in a viewport of the field, so what runs past it is
// out of sight. At rest: the source at the caret's left, the result at its
// right, the caret the divider. In motion, two kinds, one drawing (panel.css, home/variants/tools-swipe.css): stream,
// the caret still and both strips running on to the right at one pace, what passes the caret coming out converted;
// swipe, the strips still and the caret passing over the field. A side: its strip alone, or [its still part, its
// strip]; its period P
const SPEED = 24
// (a strip that holds a wave's bars or dots moves by whole bars, the bars' pitch a step, so every bar stays on the
// columns the bars stand on at rest: moved smoothly, a unit-wide bar shimmers between two columns of pixels)
const flow = (P, body) => `<g class="flow${/class="(wv|dotted|specks)/.test(body) ? ' bars' : ''}" style="--P: ${n(P)}px; --T: ${n(P / SPEED)}s; --n: ${Math.round(P / PITCH)}">${body}</g>`
const side = (v, P) => Array.isArray(v) ? v[0] + flow(P, v[1]) : flow(P, v)
const pass = (src, res, { y0 = Y0, y1 = Y1, ps = XM - X0, pr = ps } = {}) =>
  port(X0, Y0, X1, Y1, g('src', side(src, ps)) + g('res', el('cut', box(2 * X0 - X1, y0, 2 * X1 - X0, y1)), side(res, pr))) + `<g class="playhead" style="--half: ${XM - X0}px">${divider()}</g>`
// an envelope laid over a strip from one period P before the field's left edge to its right edge, repeating in P, the
// field's left edge a period's start (its shape over one period: t 0…1)
const looped = (env, P) => s => env((s * (X1 + P - X0) / P) % 1)
// a wave over a strip: from one period P before the field's left edge to its right, repeating in P, its grain too
const strip = (P, y, amp, env, o = {}) => wave(X0 - P, X1, y, amp, looped(env, P), { ...o, period: P })
// SPAN: the field as an empty box, so a group that holds it is clipped in motion as the field is (panel.css)
const SPAN = `<path class="span" d="${box(X0, Y0, X1, Y1)}"/>`
// a reading passing along a figure as the tool works on (a cursor, out of sight at rest), from x0 to x1, y0 to y1
const reading = (x0, x1, y0, y1) => `<g class="cursor" style="--span: ${n(x1 - x0)}px">${el('fn', `M${n(x0)} ${n(y0)}V${n(y1)}`)}</g>`
// a thing set in turn to four values in motion, each a transform, the first the one drawn, in step with the readouts
// that change with it (.steps; panel.css: .try moving into each, .glide gliding between two)
const tried = (ts, body, cls = 'try') => `<g class="${cls}" style="${ts.map((v, i) => `--t${i}: ${v}`).join('; ')}">${body}</g>`
// a viewport over x0…x1, y0…y1: what is drawn past it is out of sight (a nested svg: what runs on is cut there)
const port = (x0, y0, x1, y1, body) => `<svg x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" viewBox="${n(x0)} ${n(y0)} ${n(x1 - x0)} ${n(y1 - y0)}" overflow="hidden">${body}</svg>`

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

const D = {
  // CONVERT
  // One sound as it came, and as it is written: the same bars at the same pitch, their body a column of dots in the
  // written one, the sound in another form; a pass (above), each a strip the field's length: at rest the source at the
  // caret's left, the result at its right; their time lines under both. Head: what the two are, a WAV (a format it
  // reads, in its list) and the MP3 it writes at 256 kbps (its format menu's own words, the bitrate selected by
  // default)
  'convert-audio': () => {
    const P = X1 - X0
    return draw({ left: 'WAV', right: 'MP3 256 kbps' },
      pass(strip(P, YM, WAVE.one, ACROSS, { seed: 11 }), strip(P, YM, WAVE.one, ACROSS, { seed: 11, dots: true }), { ps: P })
      + soft([...timeLines(X0, XM), ...timeLines(XM, X1)]))
  },
  // A video, a film strip on its side, and the sound drawn out of it, its time lines under it; a pass: at rest the film
  // at the caret's left, the sound at its right (the film a strip of frames, the sound one repeating each half field)
  // Head: what the two are, a video it reads (MP4, its page's list) and the MP3 it saves at 256 kbps (the format
  // menu's own words)
  'extract-audio': () => draw({ left: 'MP4', right: 'MP3 256 kbps' },
    pass(film(X0 - FILM, X1, YM), [soft([...timeLines(X0, XM), ...timeLines(XM, X1)]), strip(XM - X0, YM, WAVE.one, SAID, { seed: 23 })], { ps: FILM, pr: XM - X0 })),
  // Extract's other way: the new sound, in the cyan, its time lines under it, and the video it goes into, a film
  // strip; a pass: at rest the sound at the caret's left, the film at its right. Head: the codec the new sound is
  // written in (AAC, the first of its codec menu) and the video it writes (MP4, its page's word)
  'video-audio': () => draw({ left: 'AAC', right: 'MP4' },
    pass([soft([...timeLines(X0, XM), ...timeLines(XM, X1)]), strip(XM - X0, YM, WAVE.one, ACROSS, { seed: 9, tone: 'hot' })], film(X0 - FILM, X1, YM), { ps: XM - X0, pr: FILM })),
  // Notes, a melody over a bass, each a thin bar on its semitone's row of a piano roll, two octaves of thin rows (the
  // black keys' rows a stripe), the roll as tall as the wave's grid, the notes a phrase within an octave and a half
  // about the wave's axis (the owner, 17 Nov: less stretched); and the sound they make, each note struck where it
  // begins and dying away, its time lines under it; a pass: at rest the notes at the caret's left, the sound at its
  // right (both repeating each half field). Head: what the two are, the MIDI file it reads and the MP3 it writes at
  // 256 kbps (its format menu's own words)
  'midi-to-mp3': () => {
    const MEL = [[0, 3, 16], [3, 5, 18], [5, 8, 20], [8, 10, 18], [10, 14, 21], [14, 16, 20], [16, 19, 18], [19, 22, 16], [22, 26, 18], [26, 30, 16]], BASS = [[0, 10, 3], [10, 19, 8], [19, 30, 10]]
    const P = XM - X0, rows = 25, rh = (GY1 - GY0) / rows, foot = GY1 - rh / 2, x = s => X0 + s * P / 30
    const on = [...MEL, ...BASS].map(([a]) => a / 30).filter((a, i, all) => all.indexOf(a) === i).map(a => [a, a ? .62 + .38 * rnd(a * 40) : 1])
    const notes = [-30, 0, 30].flatMap(o => [...MEL, ...BASS].map(([a, b, r]) => note(x(a + o) + .5, x(b + o) - .5, foot - r * rh, rh * .6))).join('')
    return draw({ left: 'MID', right: 'MP3 256 kbps' },
      pass([stripes(X0, X1, foot, rh, 48, rows), el('', notes)], [soft([...timeLines(X0, XM), ...timeLines(XM, X1)]), strip(P, YM, WAVE.one, struck(on, .045), { seed: 3 })]))
  },
  // A sung line, its time lines under it, and the notes found in it, each a thin bar on its semitone's row of a piano
  // roll, two octaves of thin rows (the black keys' rows a stripe), where it was sung and as long, the roll as tall as
  // the wave's grid; a pass: at rest the sound at the caret's left, the notes at its right (both repeating each half
  // field). Head: the MIDI file it writes (its "Save MIDI")
  'audio-to-midi': () => {
    const SUNG = [[0, .12, 6], [.14, .25, 9], [.27, .36, 8], [.39, .55, 11], [.58, .7, 14], [.72, .84, 13], [.86, 1, 18]]
    const P = XM - X0, rows = 25, rh = (GY1 - GY0) / rows, foot = GY1 - rh / 2, x = s => X0 + s * P
    const sung = s => .35 + .65 * Math.abs(Math.sin(s * 9.4 + .3)) * (.6 + .4 * rnd(Math.round(s * 30)))
    return draw({ right: 'MID' },
      pass([soft([...timeLines(X0, XM), ...timeLines(XM, X1)]), strip(P, YM, WAVE.one, sung, { seed: 31 })],
        [stripes(X0, X1, foot, rh, 48, rows), el('', [-1, 0, 1].flatMap(o => SUNG.map(([a, b, r]) => note(x(a + o) + .5, x(b + o) - .5, foot - r * rh, rh * .6))).join(''))]))
  },
  // ANALYZE The loudness of one song, as the page reports it: its integrated loudness large; under it one meter from
  // −40 to 0 LUFS, a shaded track filled to the reading, ruled by a grey tick each 10 across the whole bar, as a ruler
  // laid on it (its ends the bar's own), its figure under it, the target set across it, −14 LUFS (the first the page
  // offers: Spotify, YouTube, Tidal), in the cyan with its figure. The example is the app panel's (app-v2): a loud
  // master, −9.8 LUFS integrated. In motion it is measured again: the bar the momentary loudness of three blocks of it
  // as they play (−8.4, −11.5, −10.05 LUFS), the large value the integrated loudness of what has played so far, the
  // energy mean of the blocks measured (BS.1770: all three above its gates), −8.4 after one, −9.7 after two, −9.8 after
  // three, where it rests, the bar back on the reading. Head: the page's "Integrated loudness", and the first of its
  // "Platform playback", the gain Spotify will apply on playback, −14 − (−9.8) = −4.2 dB (the page checks no target,
  // passes or fails none, and shows no RMS)
  'loudness': () => {
    const L = -9.8, x = v => X0 + (v + 40) / 40 * (X1 - X0), y0 = Y1 - 26, y1 = Y1 - 20, tens = [-40, -30, -20, -10, 0], M = [-8.4, -11.5, -10.05]
    const I = M.map((_, k) => 10 * Math.log10(M.slice(0, k + 1).reduce((a, m) => a + 10 ** (m / 10), 0) / (k + 1))), scale = v => ((v + 40) / (L + 40)).toFixed(4)
    return draw({ left: 'INTEGRATED', right: `Spotify ${num(-14 - L, 1)} dB` },
      steps({ lag: '.3s' }, [L, ...I].map(v => big(X0, BIGB, num(v, 1)))) + t(X0 + 66, BIGB, 'LUFS')
      + el('sh', box(X0, y0, X1, y1)) + `<g class="level" style="${M.map((m, k) => `--m${k + 1}: scaleX(${scale(m)})`).join('; ')}">${el('', box(X0, y0, x(L), y1))}</g>`
      + el('fn g', ticks(tens.slice(1, -1).map(x), y1, y1 - y0))
      + tens.map(v => t(x(v), Y1, num(v), { a: v === -40 ? 'start' : v ? 'middle' : 'end', tone: 'g' })).join('')
      + g('target', el('fn hot', `M${n(x(-14))} ${y0 - 4}V${y1}`), t(x(-14), y0 - 7, '−14', { a: 'middle', tone: 'hot' })))
  },
  // A song's spectrum as the page plots it, on a log scale of frequency (its decades named at the foot), 90 dB from its
  // peak to its floor: music's fall, its body in bars from the floor, cut off sharp at 16 kHz where a lossy coder
  // stopped, the floor past it; the cutoff found, dashed, as the page marks it (in motion a reading passes along the
  // spectrum from its low end to its top, again and again, the cutoff standing); its grid the lines of its axes, each
  // decade of frequency and each 30 dB. Head: the page's "Cutoff frequency", 16.0 kHz, and its verdict, "Lossy source
  // detected"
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
      + g('spec', SPAN, el('bd g', body), el('ln', line(pts))) + el('hl g', `M${X0} ${y1}H${X1}`)
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join('')
      + el('fn hot dash', `M${n(fx(cut))} ${y0 - 2}V${y1}`) + reading(X0, X1, y0 - 2, y1))
  },
  // The key found: a wheel of the twelve notes (C at its top, the semitones on round it), each wedge as strong as the
  // note is in the key, by Krumhansl and Kessler's profile of a minor key (1982), A minor's, the key found lit; beside
  // it the key's seven notes, in the tool's own spelling, a bar each as long, the key's row white, the others grey (in
  // motion the analysis tries other notes as the key's own, calm, in turn: C, then E, then D, each lit on the wheel and
  // then its row among the bars, and comes back to A each time round). Head: the key and the tempo as the page prints
  // them ("A minor", "144 BPM": the app panel's example, app-v1)
  'key-bpm': () => {
    const KK = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], tonic = 9, of = m => KK[(m - tonic + 12) % 12], top = Math.max(...KK), low = Math.min(...KK)
    const cx = 54, cy = YM, r0 = 11, r1 = 44, NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], TRIED = [0, 4, 2, tonic]
    const SCALE = [9, 11, 0, 2, 4, 5, 7], rh = (Y1 - Y0) / 7, bx = 124, bw = X1 - bx, cell = m => wedge(cx, cy, r0, r1, m * 30 - 15 + .6, m * 30 + 15 - .6)
    const row = (m, tone) => { const k = SCALE.indexOf(m), y = Y0 + rh * (k + .5); return t(108, y + 3.2, NAMES[m], { tone }) + el(tone, box(bx, y - 2, bx + bw * of(m) / top, y + 2)) }
    let wedges = ''
    for (let m = 0; m < 12; m++) wedges += `<path fill-opacity="${n(.14 + .86 * (of(m) - low) / (top - low))}" d="${cell(m)}"/>`
    // (the notes tried, the key found last: on the wheel each lit in the cyan, among the bars its row in the white;
    // the found key's the one in sight at rest)
    return draw({ left: 'A minor', right: '144 BPM' },
      wedges + g('tried', ...TRIED.map(m => el('hot', cell(m)))) + SCALE.map(m => row(m, 'g')).join('') + g('lit', ...TRIED.map(m => `<g>${row(m, '')}</g>`)))
  },
  // A song's beats found: its wave, its kicks on the beat, and the beats as the page draws them on its waveform, a line
  // each behind the sound, every beat alike (the page measures no bar, so marks no first beat): the drawing's own
  // example, eight beats 0.46875 s apart, 128 BPM, some 4 s of a longer song, as the page's waveform shows a window of
  // 4 to 10 s of it; the first beat a little in, so no beat's line stands at the middle where a caret would; the lines
  // are its grid, so no time lines (in motion the song plays and each beat clicks as it is reached, its line lit, at
  // 128 BPM, as the page's click on the beats lets one check by ear). Head: the page's "Tempo", 128, in its unit, BPM
  // (what it reads for a loop made at 128: scripts/pages/bpm.test.mjs), and its "Over time", Steady, for a song that
  // holds that tempo through
  'bpm': () => {
    const beat = 24, at = i => X0 + 12 + i * beat, on = Array.from({ length: 8 }, (_, i) => [(at(i) - X0) / (X1 - X0), i % 4 ? .7 : 1])
    const env = s => Math.min(1, .22 + .16 * Math.sin(s * 40) ** 2 + struck(on, .035)(s))
    return draw({ left: 'TEMPO 128 BPM', right: 'STEADY' },
      g('beats', ...on.map((_, i) => `<path class="fn g" style="--k: ${i}" d="M${at(i)} ${GY0}V${GY1}"/>`)) + wave(X0, X1, YM, WAVE.one, env, { seed: 41 }))
  },
  // A note heard, large, as the page names it (A4); under it one row of ticks, fifty cents either way (as the page's
  // meter), their bottoms on one level, nothing drawn along it: a tick each five cents, taller each twenty-five, its
  // middle white and the tallest, the needle at +3 in the cyan the tallest of all; the figures at the foot (in motion
  // the held note wavers, the needle swinging smoothly about +3, between about 0 and +6 cents; the readouts, the
  // note's, stand). Head: what the page prints under the note, its frequency, computed (440 × 2^(3/1200) = 440.8 Hz),
  // and its cents (+3, the app panel's example, app-v1)
  'tuner': () => {
    const cents = 3, x = c => XM + c / 50 * (XM - X0 - 12), foot = Y1 - 16
    let tk = ''
    for (let c = -50; c <= 50; c += 5) if (c) tk += `M${n(x(c))} ${foot}V${foot - (c % 25 ? 8 : 14)}`
    return draw({ left: `${(440 * 2 ** (cents / 1200)).toFixed(1)} Hz`, right: `+${cents} cents` },
      big(XM, BIGB, 'A', 'middle') + t(XM + 12, BIGB, '4') + el('fn g', tk) + el('ln', `M${XM} ${foot}V${foot - 20}`)
      + g('waver', el('ln hot', `M${n(x(cents))} ${foot}V${foot - 26}`))
      + [-50, 0, 50].map(c => t(x(c), Y1, c > 0 ? `+${c}` : num(c), { a: 'middle', tone: 'g' })).join(''))
  },
  // A spectrogram as the page draws it, by its STFT, on its linear scale of frequency (0 to 2.3 kHz, its kilohertz
  // named at the left, a thin line each, behind), flat: a solid run a harmonic, in steps of tone as it dies, flush one
  // after the other, the higher the sooner gone): a plucked note, A3, its harmonics at whole multiples of 220 Hz,
  // white, then the two flat greys, gone before the middle; a silence; then the same note struck again, quieter: its
  // harmonics on the very rows of the first, as thick, in the two greys alone, dying sooner (the picture's tones three
  // in all); two events, the second not flowing out of the first (in motion a reading passes along its time, again and
  // again). Head: the page's word for its frequency axis, linear, and for its method, STFT (it offers no other:
  // reassignment is the lab's)
  'spectrogram': () => {
    const x0 = X0 + 18, y0 = Y0 + 2, y1 = Y1 - 2, fy = f => y1 - (y1 - y0) * f / 2300, span = X1 - x0, levels = ['', 'l1', 'l2'], th = 3
    let runs = ''
    for (const [start, life, tones] of [[0, .42, levels], [.55, .3, levels.slice(1)]]) {
      const segs = { '': '', l1: '', l2: '' }
      for (let h = 1; 220 * h < 2250; h++) {
        const a = (h % 5 ? 1 : .35) * (.8 + .2 * rnd(h * 7 + 220)) / (1 + .22 * (h - 1)), y = fy(220 * h)
        const len = span * life * (.18 + .82 * a), from = x0 + span * start
        // (the run in steps of tone, each a part of its length, the stronger its harmonic the more of it the first)
        const cuts = tones.length === 3 ? [0, .3 + .35 * a, .7 + .1 * a, 1] : [0, .5 + .3 * a, 1]
        for (let k = 0; k < tones.length; k++) segs[tones[k]] += box(from + len * cuts[k], y - th / 2, from + len * cuts[k + 1], y + th / 2)
      }
      runs += ['l2', 'l1', ''].map(k => el(k, segs[k])).join('')
    }
    return draw({ left: 'LINEAR', right: 'STFT' },
      soft(rowLines(x0, X1, [1000, 2000].map(fy))) + [1, 2].map(k => t(x0 - 4, fy(k * 1000) + 3.2, `${k}k`, { a: 'end', tone: 'g' })).join('')
      + runs + reading(x0, X1, y0, y1))
  },
  // A sweep sent (a sine whose pitch rises exponentially, as the page's log sweep does, drawn over a shorter span of
  // pitch) in the left half, its time lines under it, up to the divider at the middle; past it what the room gave
  // back: its response on a log scale (its decades named at the plot's foot, a line each, and a line each 10 dB its
  // grid), its body in bars from its floor, 0 dB at 1 kHz where the page levels it, set; the low end rolled off, a
  // room's peaks and dips under 200 Hz, the top falling away (in motion a reading passes along the sweep as it plays
  // and on along the response, low to high, again and again). Head: the sweep, its length as the page says it
  // ("The sweep lasts 3 seconds"), and what it gives back, the page's frequency response
  'measure': () => {
    const sweep = curve(X0, XM, s => YM - 4 - WAVE.one * Math.sin(2 * Math.PI * 3.6 * (Math.exp(2.4 * s) - 1) / 2.4) * ease(0, .04, s))
    const fx = logx(XM, X1, 30, 20000), fof = x => 30 * (20000 / 30) ** ((x - XM) / (X1 - XM)), y1 = Y1 - 11, dy = v => (Y0 + y1) / 2 - 4 - v * 2.4
    const db = f => { const o = Math.log2(f / 1000); return -14 * (1 - ease(Math.log2(30 / 1000), Math.log2(90 / 1000), o)) + 7 * hump(o, Math.log2(55 / 1000), .25) - 9 * hump(o, Math.log2(110 / 1000), .2) + 5 * hump(o, Math.log2(170 / 1000), .18) + 1.4 * Math.sin(o * 5) * (o > 0 ? .6 : 1) - 12 * ease(Math.log2(9000 / 1000), Math.log2(20000 / 1000), o) }
    const level = x => dy(db(fof(x)) - db(1000)), pts = []
    for (let x = XM; x <= X1; x += 1) pts.push([x, level(x)])
    let body = ''
    for (let x = XM + 1; x < X1; x += PITCH) body += `M${x} ${y1}V${n(level(x) + 1.5)}`
    return draw({ left: 'SWEEP 3 s', right: 'RESPONSE' },
      soft([...timeLines(X0, XM), ...[100, 1000, 10000].map(f => [fx(f), Y0, fx(f), y1]), ...rowLines(XM + 2, X1, [10, 0, -10].map(dy))])
      + el('ln', sweep) + el('bd g', body) + el('ln', line(pts)) + el('hot', circle(fx(1000), dy(0), 2)) + divider() + reading(X0, X1, Y0, y1)
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join(''))
  },
  // A chirp sent (the page's: a sweep from 500 Hz to 10 kHz in 100 ms, its level even, so its wave a flat block of
  // bars, faded in and out) and the same chirp heard back through the microphone, later, two lanes on one clock (its
  // time lines each 25 ms, named at the foot each 50); between their starts the delay found (in motion the clock runs
  // along both lanes, a reading passing over the chirp sent and the one heard, again and again). Head: the page's
  // "Round trip" and its value, read off the clock (34.0 ms)
  'latency': () => {
    const ms = (X1 - X0) / 150, x = v => X0 + v * ms, late = 34, block = s => ease(0, .04, s) * (1 - ease(.92, 1, s)), y1 = Y1 - 12, l0 = Y0 + 16, l1 = y1 - 18, ya = (l0 + l1) / 2
    return draw({ left: 'ROUND TRIP', right: `${late.toFixed(1)} ms` },
      soft([25, 50, 75, 100, 125].map(v => [x(v), GY0, x(v), y1]))
      + wave(x(0), x(100), l0, WAVE.two, block, { seed: 4, grain: .12 }) + wave(x(late), x(late + 100), l1, WAVE.two, block, { seed: 8, grain: .12 })
      + [0, 50, 100, 150].map(v => t(x(v), Y1, v === 150 ? '150 ms' : String(v), { a: v ? v === 150 ? 'end' : 'middle' : 'start', tone: 'g' })).join('')
      + g('delay', el('fn hot', `M${x(0)} ${ya}H${n(x(late))}` + head(x(0), ya, -1) + head(x(late), ya, 1) + `M${x(0)} ${ya - 4}V${ya + 4}M${n(x(late))} ${ya - 4}V${ya + 4}`)) + reading(X0, X1, GY0, y1))
  },
  // Speech, a few words, its time lines each second (5 s across); under each burst a box, a word found, as long as
  // it, under where it was said (boxes, not words; in motion a caret passes over the speech and its words as the page
  // reads them, again and again). Head: when those words were said, from and to, as a player shows time (the page's own
  // format, fmtTime: 0:01 – 0:04)
  'transcribe': () => {
    const WORDS = [[1.02, 1.38], [1.46, 1.9], [1.98, 2.2], [2.5, 2.96], [3.04, 3.3], [3.42, 3.82], [3.88, 4.2]], sx = s => X0 + (X1 - X0) * s / 5, wy = Y0 + 32
    const env = voice(WORDS.flatMap(([a, b], k) => [[(a + (b - a) * .3) / 5, (b - a) * .3 / 5, .85 + .15 * rnd(k)], [(a + (b - a) * .75) / 5, (b - a) * .22 / 5, .55 + .3 * rnd(k + 9)]]))
    const time = s => `0:${String(Math.round(s)).padStart(2, '0')}`
    return draw({ left: `${time(WORDS[0][0])} – ${time(WORDS.at(-1)[1])}` },
      soft([1, 2, 3, 4].map(s => [n(sx(s)), GY0, n(sx(s)), GY1])) + wave(X0, X1, wy, WAVE.one, env, { seed: 13 })
      + el('fn', WORDS.map(([a, b]) => rounded(sx(a) + .5, Y1 - 22, sx(b) - .5, Y1 - 12, 1)).join('')) + reading(X0, X1, Y0, Y1))
  },
  // EDIT
  // One voice in a hiss (specks round it, its quiet filled with noise) and the same voice clean, its time lines under
  // both; a pass: at rest the noisy voice at the caret's left, the clean one at its right (each a strip the field's
  // length). Head: the method the page's classifier chooses for noise under a voice, in its menu's own words ("omlsa:
  // noise under speech")
  'denoise': () => {
    const P = X1 - X0, noisy = s => Math.max(ACROSS(s), .22 + .1 * rnd(Math.round(s * 600)))
    let specks = ''
    for (let x = X0 - P + 1; x < X1 - 1; x += 2) for (let y = Y0 + 2; y < Y1 - 2; y += 2) {
      const xp = X0 + ((x - X0) % P + P) % P, k = Math.round(xp * 71 + y * 131), d = Math.abs(y - YM), loud = WAVE.one * ACROSS((xp - X0) / P)
      if (d > loud * .9 && rnd(k) < .32 * (1 - ease(6, 36, d - loud * .5))) specks += `M${x} ${y}h0`
    }
    return draw({ left: 'omlsa', right: 'noise under speech' },
      pass(el('specks g', specks) + strip(P, YM, WAVE.one, noisy, { seed: 17 }), strip(P, YM, WAVE.one, ACROSS, { seed: 17 }), { ps: P })
      + soft([...timeLines(X0, XM), ...timeLines(XM, X1)]))
  },
  // A held tone's first three partials, each wavering as far as its multiple (wow slow, flutter quick), and the same
  // three made steady; its grid a line at each partial's true pitch, the one each wavers about and lands on; a pass:
  // at rest the wavering at the caret's left, the steady at its right (each a strip the field's length, the wow and
  // the flutter whole cycles of it). Head: what it tracks, by its default method ("Track the music's own partials"),
  // and the speed it brings them back to (100 %, the page's "nominal")
  'dewow': () => {
    const P = X1 - X0, dev = x => .5 * Math.sin(2 * Math.PI * (x - X0) * 4 / P) + .14 * Math.sin(2 * Math.PI * (x - X0) * 24 / P), ys = [112, 78, 44], tone = k => k > 1 ? 'g' : ''
    const wobble = k => el(ink('ln', tone(k)), curve(X0 - P, X1, s => ys[k - 1] - k * 5 * dev(X0 - P + 2 * P * s)))
    return draw({ left: 'PARTIALS', right: 'SPEED 100 %' },
      pass(wobble(3) + wobble(2) + wobble(1), [3, 2, 1].map(k => el(ink('ln', tone(k)), `M${X0 - P} ${ys[k - 1]}H${X1}`)).join(''), { ps: P }) + soft(rowLines(X0, X1, ys)))
  },
  // A tune's notes, thin bars on their semitones' thin rows of a piano roll (the black keys' rows a stripe), the
  // piano's keys down the roll's left edge, where they were left grey; the same tune three semitones higher and
  // quicker, 125 % (the page's tempo runs 50 to 200 % in steps of 5), so a fifth shorter, its notes closer together
  // in time, white, each on the row three up from its ghost (in motion, each alone and each readout with it: its pitch
  // lowered to where it was, then its tempo widened, then its pitch raised again, then its tempo drawn together;
  // again). Its roll the field's height: the roll is
  // the whole figure here. Head: the two set as the page reports them ("Pitch +3 semitones", "Tempo 125 %": its short
  // form, st), and what each was (0 st, 100 %: its defaults)
  'pitch-tempo': () => {
    const TUNE = [[0, 7, 0], [8, 15, 2], [16, 23, 4], [24, 29, 3], [30, 37, 5], [38, 45, 7], [46, 53, 6], [54, 67, 9]]
    const lo = 54, rows = 26, rh = (Y1 - Y0 - 2) / rows, foot = Y1 - 1 - rh / 2, row = m => foot - (m - lo) * rh, up = 3, k = 1 / 1.25, k1 = X0 + 10, x = s => k1 + 2 + s * (X1 - k1 - 2) / 67
    const bar = (a, b, m) => note(x(a) + .5, x(b) - .5, row(m), rh * .6)
    return draw({ left: { swap: 'by-pitch', was: 'PITCH 0 st', now: 'PITCH +3 st' }, right: { swap: 'by-tempo', was: 'TEMPO 100 %', now: 'TEMPO 125 %' } },
      stripes(k1 + 1, X1, foot, rh, lo, rows) + keyboard(X0, k1, foot, rh, lo, rows) + el('g', TUNE.map(([a, b, r]) => bar(a, b, 60 + r)).join(''))
      + `<g class="rise" style="--dy: ${n(up * rh)}px"><g class="tight" style="--s: ${n(1 / k)}">${el('', TUNE.map(([a, b, r]) => bar(k * a, k * b, 60 + r + up)).join(''))}</g></g>`)
  },
  // A talk, its time lines each half second (4 s across), its pauses shaded where they are longer than 0.5 s (the
  // page's default), the waveform alone, a piece a phrase (in motion the pieces close up, each pause shortened to the
  // 0.25 s it keeps, then open, again). Head: the pauses it looks for, as its form says it ("pauses longer than 0.5
  // s"), and what it removed, as the page reports it ("Removed 1.10s": each such pause shortened to 0.25 s, its
  // default)
  'desilence': () => {
    const P = [[.1, 1], [1.9, 2.7], [3.4, 4]], u = (X1 - X0) / 4, sx = s => X0 + u * s
    const env = s => Math.max(0, ...P.map(([a, b]) => { const v = (s * 4 - a) / (b - a); return v < 0 || v > 1 ? 0 : ease(0, .1, v) * (1 - ease(.8, 1, v)) * (.45 + .55 * Math.abs(Math.sin(v * 9 + a))) }))
    const gaps = P.slice(1).map(([a], k) => [P[k][1], a]).filter(([a, b]) => b - a > .5), removed = gaps.reduce((s, [a, b]) => s + (b - a) - .25, 0)
    // (each pause closes by what it loses, in whole bars, so the bars of what follows land on the bars' places; what
    // follows a pause moves by what every pause before it lost)
    const cut = gaps.map(([a, b]) => Math.round((b - a - .25) * u / PITCH) * PITCH), shift = k => cut.slice(0, k).reduce((s, c) => s + c, 0)
    // (a piece: the whole wave seen from the middle of the pause before it to the middle of the pause after it)
    const edges = [X0, ...gaps.map(([a, b]) => Math.round(sx((a + b) / 2) / 2) * 2), X1], pct = v => n((v - X0) / (X1 - X0) * 100), whole = wave(X0, X1, YM, WAVE.one, env, { seed: 19 })
    return draw({ left: 'PAUSES > 0.5 s', right: `−${removed.toFixed(2)} s` },
      soft([.5, 1, 1.5, 2, 2.5, 3, 3.5].map(s => [n(sx(s)), GY0, n(sx(s)), GY1]))
      + g('close', ...gaps.map(([a, b], k) => `<path class="sh" style="--dx: ${-shift(k)}px; --to: ${n(1 - cut[k] / ((b - a) * u))}" d="${box(sx(a), Y0, sx(b), Y1)}"/>`))
      + edges.slice(1).map((e, k) => `<g class="piece" style="--dx: ${-shift(k)}px; clip-path: inset(0 ${n(100 - pct(e))}% 0 ${pct(edges[k])}%)">${SPAN}${whole}</g>`).join(''))
  },
  // A song as two lanes, a sign before each: its voice, a microphone, and the rest, a note; the voice as it came,
  // white, and taken out, grey, the rest kept, white, their time lines under both; a pass over the voice's lane: at
  // rest the voice as it came at the caret's left, taken out at its right (each lane a strip the field's length, the
  // rest running on with the voice in a stream; the signs on the panel's dark, over what runs under them). Head: what
  // the result is, as the page names it ("Remove vocals (karaoke)")
  'vocal-remover': () => {
    const P = X1 - X0, rest = s => .62 + .2 * Math.sin(2 * Math.PI * 3 * s) * Math.cos(2 * Math.PI * s) + .18 * hits(8)(s), x0 = X0 + 14, ya = lane(0, 2), yb = lane(1, 2)
    const mic = rounded(X0 + 3, ya - 6, X0 + 7, ya + 2, 2) + `M${X0 + 1.5} ${ya}a3.5 3.5 0 0 0 7 0M${X0 + 5} ${ya + 3.5}V${ya + 7}M${X0 + 3} ${ya + 7}H${X0 + 7}`
    const crotchet = circle(X0 + 4, yb + 5, 2.2) + `M${X0 + 6.2} ${yb + 5}V${yb - 5}l3 1.6`
    return draw({ right: 'KARAOKE' },
      pass(strip(P, ya, WAVE.two, SAID, { seed: 5 }), strip(P, ya, WAVE.two, SAID, { seed: 5, tone: 'g' }), { y1: YM, ps: P })
      + port(X0, YM, X1, Y1, flow(P, strip(P, yb, WAVE.two, rest, { seed: 9 }))) + el('cut', box(X0, Y0, x0 - 3, Y1)) + el('fn', mic + crotchet)
      + soft([...timeLines(x0, XM), ...timeLines(XM, X1)]))
  },
  // A song, and the four stems it is split into (the page's: vocals, drums, bass, other), four lanes: the voice's
  // phrases, the drums' hits, the bass's notes, the rest's swells; their time lines under both; a pass: at rest the
  // song at the caret's left, the stems at its right (each repeating each half field). Head: the model it loads by
  // default (SCNet, its menu's word) and the stems, top to bottom, in the page's own words ("vocals, drums, bass and
  // other")
  'stem-splitter': () => {
    const P = XM - X0, drums = hits(16), bass = struck(Array.from({ length: 8 }, (_, k) => [k / 8, .75 + .25 * rnd(k)]), .1)
    const pad = s => .12 + .7 * (hump(s, .2, .1) + hump(s, .55, .11) + .8 * hump(s, .88, .07))
    const mix = s => Math.min(1, .65 * song(s) + .4 * SAID(s))
    return draw({ left: 'SCNet', right: 'vocals drums bass other' },
      pass(strip(P, YM, WAVE.one, mix, { seed: 2 }), [SAID, drums, bass, pad].map((env, i) => strip(P, lane(i, 4), WAVE.four, env, { seed: [3, 9, 29, 7][i] })).join(''))
      + soft([...timeLines(X0, XM), ...timeLines(XM, X1)]))
  },
  // Speech's melody as the editor draws it: a thin row each semitone (the black keys' rows a stripe), C and G named at
  // the left; a syllable a thin bar on the row of its centre, its pitch through it a line over it; one syllable lifted
  // from F3 to A3, where it was left grey (in motion it keeps moving between the pitches near it, as someone choosing
  // the right one: A3, G♯3, A♯3, G3, its readouts with it). Its roll the field's height: the roll is the whole figure
  // here. Head: the lifted syllable as the editor names it (A3, 220.0 Hz, noteToHz) and where it was (the editor:
  // "was F3")
  'prosody': () => {
    const lo = 43, rows = 26, rh = (Y1 - Y0 - 2) / rows, y = m => Y1 - 1 - (m - lo + .5) * rh, x0 = X0 + 16
    // (each syllable its centre, in semitones, and how far its pitch moves through it; a phrase falling to its end)
    const SYL = [[52.2, 1.4], [54.6, .8], [56, -1], [53, -.8], [54.4, 1], [53.2, -.8], [51.6, -1], [50.4, -1.6]]
    const slot = (X1 - x0) / SYL.length, lift = 3, from = 53, TRY = [57, 56, 58, 55]
    let notes = '', contour = '', ghost = '', lifted = '', liftedLine = ''
    SYL.forEach(([c, d], k) => {
      const a = x0 + k * slot + 1, b = a + slot * .82, dm = k === lift ? TRY[0] - from : 0
      const pitch = m => u => y(c + m + d * (u - .5) + .3 * Math.sin(u * 6 + k * 2)), block = m => rounded(a, y(c + m) - rh * .3, b, y(c + m) + rh * .3, .6)
      if (k === lift) { ghost += block(0); lifted += block(dm); liftedLine += curve(a, b, pitch(dm)) } else { notes += block(0); contour += curve(a, b, pitch(dm)) }
    })
    return draw({ left: { steps: TRY.map(m => `${named(m)} ${hz(m).toFixed(1)} Hz`), lag: '.3s' }, right: { steps: TRY.map(m => `${named(from)} → ${named(m)}`), lag: '.3s' } },
      stripes(x0, X1, y(lo), rh, lo, rows) + [48, 55, 60, 67].map(m => t(x0 - 4, y(m) + 3.2, named(m), { a: 'end', tone: 'g' })).join('')
      + el('g', notes + ghost) + el('ln', contour) + tried(TRY.map(m => `translateY(${n((TRY[0] - m) * rh)}px)`), el('hot', lifted) + el('ln', liftedLine)))
  },
  // MAKE The tempo, large (120, its default), and the clicks it plays over one bar of 4/4 (its default beats a bar),
  // each beat divided in four (sixteenths, its finest): a tall white bar on the beat and three short grey ones after
  // it, sixteen marks, the beat that sounds in the cyan, the first at rest (in motion the beats light in turn at 120, a
  // beat each half second, each a pulse, the head counting them). Head: what the large figure is, the page's own unit,
  // and the beat that sounds of the bar's four (its default "Beats 4"): 1 / 4 at rest, then 2 / 4, 3 / 4, 4 / 4 with
  // the beats
  'metronome': () => {
    const sx = i => X0 + 3 + i * (X1 - X0 - 6) / 15, base = Y1 - 2
    let between = ''
    for (let i = 0; i < 16; i++) if (i % 4) between += `M${n(sx(i))} ${base}V${base - 12}`
    return draw({ left: 'BPM', right: { steps: [1, 2, 3, 4].map(b => `${b} / 4`), beat: '.5s' } },
      big(X0, BIGB, '120') + el('fn g', between) + g('beat', ...[0, 4, 8, 12].map(i => el(ink('ln', !i && 'hot'), `M${n(sx(i))} ${base}V${base - 36}`))))
  },
  // A take written as it comes in, in the left half, alone, its time lines each second (14 units) counted back from
  // the head at the middle, red; past it the silence still to come, its zeros a dotted line on to the field's edge (in
  // motion it keeps recording: the take runs on under the head, new bars arriving at it at its own time, 14 units a
  // second, a phrase a period, 56 units, 4 s, so the run meets itself; the time counting up a second at a time with
  // it, 0:07 to 0:10, and from 0:07 again as the run meets itself; the record key blinking). Head: the record key and
  // the time it has run as the
  // page shows it (0:07: seven seconds of take, the head's 94 units of it in sight)
  'recorder': () => {
    let zeros = ''
    for (let x = XM + 3; x < X1; x += 3) zeros += circle(x, YM, .5)
    const P = 56, phrase = voice([[.1, .06, .8], [.26, .07, 1], [.42, .05, .6], [.58, .07, .9], [.75, .06, .7], [.9, .04, .55]]), take = s => phrase((s * (XM + P - X0) / P) % 1)
    const back = [], on = []
    for (let x = XM - 14; x > X0 + 1; x -= 14) back.push([x, GY0, x, GY1])
    for (let x = XM + 14; x < X1 - 1; x += 14) on.push([x, GY0, x, GY1])
    return draw({ left: { steps: [7, 8, 9, 10].map(s => `0:${String(s).padStart(2, '0')}`), beat: '1s' }, mark: { w: 10, cls: 'rec', d: circle(M + 3.2, HB - 3.3, 3.2) } },
      soft([...back, ...on]) + port(X0, Y0, XM, Y1, `<g class="take" style="--P: ${P}px; --n: ${P / PITCH}">${wave(X0, XM + P, YM, WAVE.one, take, { seed: 7, period: P })}</g>`) + el('g', zeros)
      + g('pen', el('fn rec', `M${XM} ${Y0 + 1}V${Y1}`), el('rec', circle(XM, Y0 + 1, 2))))
  },
  // A tone, its default (a sine, A4, 440 Hz): two periods and a little more over 5 ms, its time lines each ms (in
  // motion it glides at once, smoothly, up to E5, a fifth, is held there, glides back and is held, as the page's sweep
  // does between two frequencies: the cycles drawing together and apart; the readout saying at each moment what the
  // tone is doing, the glide's two notes while it glides, the frequency while held, never a value the sine has not).
  // Head: its note and frequency (its "Note" and "Hz" fields), and the level it plays at (−18 dBFS, its default)
  'tone-generator': () => {
    const f = .44, amp = WAVE.one, hi = 76, label = m => `${named(m)} ${m === 69 ? '440' : hz(m).toFixed(1)} Hz`
    // (the sine drawn over twice the field, so it still reaches the field's right edge when its cycles close up)
    const sine = curve(X0, X1 + (X1 - X0), s => YM - amp * Math.sin(2 * Math.PI * f * 10 * s))
    return draw({ left: { steps: [label(69), `${named(69)} → ${named(hi)}`, label(hi), `${named(hi)} → ${named(69)}`], lag: '.05s' }, right: '−18 dBFS' },
      soft(timeLines(X0, X1, GY0, GY1, (X1 - X0) / 5)) + el('hl g', `M${X0} ${YM}H${X1}`)
      + port(X0, Y0, X1, Y1, tried(['scaleX(1)', `scaleX(${(440 / hz(hi)).toFixed(4)})`], el('ln', sine), 'glide')))
  },
}

export default { name: 'panel', pictures: Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()])) }

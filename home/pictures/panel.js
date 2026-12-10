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
//            taken away, or the one that was there before, the same bars all in the grey; a wave that runs on, its bars
//            still and its outline running over them (strip). (A spectrum's body is bars from its floor, .bd: not a
//            wave)
//   lines    a hairline (a grid's, an axis: 1 px at any size), a fine line that is read (1 unit: the divider, a
//            tick, an outline), a line that is the subject (1.5: a response, a sine, a contour, a beat)
//   inks     white and one grey (.g) (a spectrogram's runs as they die two flat steps under the white: .l1, .l2,
//            flush, no gradient); the cyan (.hot) once at most, on what is lit, set or found; red (.rec) on the
//            recorder alone
//   motion   pointed at, what the tool does, in a loop, as long as it is pointed at (panel.css, Motion): begun at once
//            at its own beginning by a cut, played, and cut back to its beginning, never moved back but where the
//            owner asked for the way back as a move (the pauses, the tune, the tone's three notes); a pass streaming
//            where the tool works as the sound runs, swiping where it takes the whole sound (THE PASS); what moves a
//            group of a class of its own, what a readout says when the drawing's, true to the figure at each moment;
//            at rest the drawing, still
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
// CSS's timing, so a drawing can say where a motion of panel.css is at a moment: cubic-bezier(x1, y1, x2, y2) solved as
// the browser solves it, and the design system's eases (tokens.css: --ease-out, --ease-in-out)
const bezier = (x1, y1, x2, y2) => p => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  let lo = 0, hi = 1
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; ((ax * m + bx) * m + cx) * m < p ? lo = m : hi = m }
  const u = (lo + hi) / 2
  return ((ay * u + by) * u + cy) * u
}
// (and a sine's, in-out and its second half, for what swings as a hand or a level does: slowing only as it turns)
const EASE = { out: bezier(.16, 1, .3, 1), inOut: bezier(.65, 0, .35, 1), sine: bezier(.37, 0, .63, 1), sineOut: bezier(.61, 1, .88, 1), linear: p => p }
// a value along keyframes, [offset 0…1, value, the ease of the segment it begins (the in-out where none is said)], at
// p, 0…1 of the loop
const along = kfs => p => {
  let i = 0
  while (i < kfs.length - 2 && p >= kfs[i + 1][0]) i++
  const [a, va, e = EASE.inOut] = kfs[i], [b, vb] = kfs[i + 1]
  return b > a ? va + (vb - va) * e(clamp((p - a) / (b - a))) : vb
}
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
// out of what lies under it; a group, what moves. A readout: <text>, white but where it is named; its anchor where it
// ends or stands in the middle; .big the large value; with a time of its own in motion (win), a .win
const el = (cls, d) => d ? `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>` : ''
const g = (cls, ...body) => `<g class="${cls}">${body.join('')}</g>`
// a group that, in motion, comes from an offset (dx, dy units) or turns from an angle (deg) to where it stands at rest
const moved = (cls, { dx = 0, dy = 0, deg = 0 }, ...body) => `<g class="${cls}" style="--dx: ${n(dx)}px; --dy: ${n(dy)}px; --deg: ${n(deg)}deg">${body.join('')}</g>`
const ink = (...k) => k.filter(Boolean).join(' ')
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const ANCHOR = { start: '', end: ' text-anchor="end"', middle: ' text-anchor="middle"' }
const t = (x, y, s, { a = 'start', tone = '', win } = {}) => s ? `<text${tone || win ? ` class="${ink(tone, win && 'win')}"` : ''} x="${n(x)}" y="${n(y)}"${ANCHOR[a]}${win ? ` style="${win}"` : ''}>${esc(s)}</text>` : ''
const big = (x, y, s, a = 'start') => t(x, y, s, { a, tone: 'big' })
// (a readout's width: the mono's advance each letter)
const wide = s => [...s].length * ADV

// THE DEVICE: its head and the figure. left, right: the head's readouts, each a string, all in the grey, or a readout
// that changes in motion, { rest, T, said }: the value at rest, and what it says in a loop of T seconds, each value for
// its own time ([text, from, to], seconds), true at each moment to what the figure shows then (says, below); mark: a
// sign before the left one, { w, d, cls }, or { w, svg }, a drawing of its own (the meter's verdict). The head is one group, so a device too small to hold its readouts loses it
// whole (panel.css)
const mod = (v, T) => ((v % T) + T) % T, ms = v => Math.round(v * 1000) / 1000
// (one value's time, from a to b of a loop of T s, as panel.css's .win shows it: its opacity on for the half loop that
// ends at b and its visibility for the half loop that begins at a, each set to its time by its delay; so a time of at
// most half the loop, said again for the rest of a longer one, and none where it begins and ends at once)
const win = (T, a, b) => `--o: ${ms(mod(b - T / 2, T) - T)}s; --v: ${ms(mod(a, T) - T)}s`
const halves = (T, said) => said.map(([text, a, b]) => [text, ms(a), ms(b)]).flatMap(([text, a, b]) => {
  const k = Math.max(1, Math.ceil((b - a) / (T / 2) - 1e-9)), at = i => ms(a + (b - a) * i / k)
  return Array.from({ length: k }, (_, i) => [text, at(i), at(i + 1)])
})
// a readout that changes in motion: the value at rest first (in sight at rest alone), then each value said for its time
const says = ({ rest, T, said }, x, y, o) => {
  const ws = halves(T, said), i = ws.findIndex(([text]) => text === rest)
  const order = i < 0 ? [[rest, 0, 0], ...ws] : [ws[i], ...ws.filter((_, k) => k !== i)]
  return `<g class="says" style="--T: ${T}s">${order.map(([text, a, b]) => t(x, y, text, { ...o, win: win(T, a, b) })).join('')}</g>`
}
const laid = (s, from, way) => {
  const o = { a: way > 0 ? 'start' : 'end', tone: 'g' }
  if (!s?.said) return { out: t(from, HB, s, o), x: s ? from + way * wide(s) : from }
  return { out: says(s, from, HB, o), x: from + way * Math.max(...[s.rest, ...s.said.map(([v]) => v)].map(wide)) }
}
const device = ({ left, right, mark }, figure) => {
  const lead = mark ? mark.w : 0, l = laid(left, M + lead, 1), r = laid(right, X1, -1)
  if (l.x + 8 > r.x) throw Error(`panel: the head's readouts run into each other: ${JSON.stringify([left, right])}`)
  return g('chrome', mark ? mark.svg ?? el(mark.cls, mark.d) : '', l.out, r.out) + figure
}
// (lead: how far past the field's left edge the figure begins, in units, where the drawing keeps room there for an
// axis' figures or about a scale: none for most. Where a device is shown with no such figures and its figure is to
// stand on an edge, the room is taken back by it: the home's menu's tools, home/index.css)
const draw = ({ lead = 0, ...o }, figure) => ({ viewBox: `0 0 ${W} ${H}`, svg: device(o, figure), lead })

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
const bars = (x0, x1, amp, env, { seed = 0, grain = .35, period } = {}) => {
  const xs = [], at = x => period ? X0 + mod(x - X0, period) : x
  for (let x = Math.ceil((x0 - 1) / PITCH) * PITCH + 1; x <= x1 - 1 + 1e-9; x += PITCH) xs.push(x)
  const raw = xs.map(x => Math.max(0, env((x - x0) / (x1 - x0))) * (1 - grain * rnd(Math.round(at(x) * 7.3) + seed))), top = Math.max(...raw)
  return xs.map((x, i) => [x, Math.max(.5, amp * raw[i] / top)])
}
const wave = (x0, x1, y, amp, env, { tone = '', dots = false, ...o } = {}) => {
  let d = ''
  for (const [x, a] of bars(x0, x1, amp, env, o)) { const v = dots ? Math.floor(a / PITCH) * PITCH : a; d += `M${n(x)} ${n(y - v)}V${n(y + v)}` }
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
// THE PASS, the devices with a caret between a source and a result: what the tool takes and what it gives, each across
// the field and repeating in its own period (P units: a field's half, the whole field, or a film's frame), so it can
// run on to the right without a seam. A side: what stands still under what runs (a roll's stripes, a wave's bars), what
// runs (drawn from one period before the field's left edge to its right edge: a wave's outline, a film, notes), and
// what stands over it (its grid), [under, run, over], or what runs alone; its period P. The result over the source on
// a ground of the panel's own dark (.cut, as tall as y0…y1: the band where the two differ, and a field's width past
// each side of it, so the result's box stands still and even about the caret whatever runs in it: panel.css cuts it at
// that box's middle, the caret's, and a swipe at its thirds, the field's edges); both in a viewport of the field, so
// what runs past it is out of sight. At rest: the source at the caret's left, the result at its right, the caret the
// divider. In motion, two kinds, one drawing (panel.css; the stream no device's since 2 Dec, below): stream, the caret still and
// what runs moving on to the right at one pace, smoothly, what passes the caret coming out converted; swipe, all
// still and the caret passing over the field, the result written behind it. Stream says the tool works as the sound
// runs: the converter, the video pair and the MIDI pair stream as written and swipe on the tools' key; the tools that
// take the whole sound before they give (swept: the stem splitter's model, the vocal remover's, the noise remover's
// estimate of the noise, the flutter fixer's track of the partials over the whole take) swipe in both forms (the
// owner, 17 Nov: "stem splitter is not realtime"). Since 2 Dec every pass swipes, the converter, the video pair and
// the MIDI pair too, and the recorder beside them: a wave's outline run over its still bars, the stream's way, read
// as bars that flicker ("the waveform bars flicker kind of, change their height - it should simply slide, not change
// height ... maybe for these we should use swipe form instead of streaming"), and a bar slid shimmers between two
// columns of pixels (17 Nov); a swipe moves the caret alone. also: what stands in the field over both and under the caret (a
// lane that is the same before and after, the signs at a lane's head), so the caret is whole over all of it
const SPEED = 24
// (dots alone, a noise's specks, run by whole dots, a step the bars' pitch, so none stands between two columns of
// pixels: moved smoothly, a unit-wide dot twinkles; what is in a dot's place is noise, so a step reads as noise)
const flow = (P, body, by) => `<g class="flow${by ? ' by' : ''}" style="--P: ${n(P)}px; --T: ${n(P / SPEED)}s${by ? `; --n: ${Math.round(P / PITCH)}` : ''}">${body}</g>`
const side = (v, P) => Array.isArray(v) ? (v[0] ?? '') + flow(P, v[1]) + (v[2] ?? '') : flow(P, v)
const pass = (src, res, { y0 = Y0, y1 = Y1, ps = XM - X0, pr = ps, swept = false, also = '' } = {}) => {
  const body = port(X0, Y0, X1, Y1, g('src', side(src, ps)) + g('res', el('cut', box(2 * X0 - X1, y0, 2 * X1 - X0, y1)), side(res, pr))) + also + `<g class="playhead" style="--half: ${XM - X0}px">${divider()}</g>`
  return swept ? g('swept', body) : body
}
// an envelope laid over a stretch L units long from where a strip begins, repeating in P, the field's left edge a
// period's start (its shape over one period: t 0…1)
const looped = (env, P, L) => s => env((s * L / P) % 1)
// (a tenth of a unit, written short)
const tenth = v => { const s = String(Math.round(v * 10) / 10); return s.replace(/^(-?)0\./, '$1.') }
// A wave that runs on, a strip: its bars stand still, one at every odd unit of the field (over x0…x1, the field's by
// default), each as loud as the wave is anywhere (amp units each way), and what runs is the wave's outline: the
// panel's dark over the bars past it (.cut), from one period P before the field's left edge to its right edge (from,
// to), repeating in P, its envelope and its grain too, as the wave draws them. Over each bar the outline is flat, at
// the bar's height, and it slopes over the gap to the next; so at rest the picture is the wave as drawn, and as the
// outline runs on, each bar's height changes smoothly and no bar stands between two columns of pixels (a unit-wide bar
// moved shimmers between two). dots: the bars a column of dots, the outline half a gap past the last dot it keeps.
// [the bars, the outline]
const strip = (P, y, amp, env, { tone = '', dots = false, from = X0 - P, to = X1, x0 = X0, x1 = X1, ...o } = {}) => {
  const hs = bars(from, to, amp, looped(env, P, to - from), { ...o, period: P }), top = y - amp - 1, foot = y + amp + 1
  const v = dots ? Math.floor(amp / PITCH) * PITCH : amp, keep = a => dots ? Math.floor(a / PITCH) * PITCH + PITCH / 2 : a
  let still = ''
  for (let x = x0 + 1; x < x1; x += PITCH) still += `M${x} ${n(y - v)}V${n(y + v)}`
  // (each edge in tenths of a unit, rounded where it stands and gone along by the differences, so none drifts)
  const edge = way => {
    const ys = hs.map(([, a]) => Math.round((y + way * keep(a)) * 10)), [xa, xb] = [hs[0][0] - 1.5, hs.at(-1)[0] + 1.5]
    let d = `M${n(xa)} ${way < 0 ? top : foot}V${tenth(ys[0] / 10)}H${n(hs[0][0] - .5)}`
    ys.forEach((yy, i) => { d += 'h1'; if (i < ys.length - 1) d += `l1 ${tenth((ys[i + 1] - yy) / 10)}` })
    return d + `H${n(xb)}V${way < 0 ? top : foot}z`
  }
  return [el(ink(dots ? 'dotted' : 'wv', tone), still), el('cut', edge(-1) + edge(1))]
}
// SPAN: the field as an empty box, so a group that holds it is clipped in motion as the field is (panel.css)
const SPAN = `<path class="span" d="${box(X0, Y0, X1, Y1)}"/>`
// WHAT IS WRITTEN as time runs (panel.css .write): a group revealed from x0 to x1 over the loop's writing, held, gone
// at the loop's cut (its box x0…x1, an empty one, so the reveal runs over that span); and what writes it, a line
// passing from x0 to x1 over the same time (.scan, out of sight at rest and after the writing)
// (the writing's loop, 4 s, and the share of it written, three quarters, panel.css's panel-write: the rest held)
const WRITE = 4, WROTE = .75
const written = (x0, x1, ...body) => `<g class="write" style="--T: ${WRITE}s"><path class="span" d="${box(x0, Y0, x1, Y1)}"/>${body.join('')}</g>`
const scan = (x0, x1, y0, y1) => `<g class="scan" style="--T: ${WRITE}s; --span: ${n(x1 - x0)}px">${el('fn', `M${n(x0)} ${n(y0)}V${n(y1)}`)}</g>`
// what is in sight in motion only from a to b of a loop of T s, as at rest (a .win of its own, the first in sight at rest
// too, and again for each further half loop of a longer time)
const shown = (T, a, b, ...body) => halves(T, [['', a, b]]).map(([, u, v], i) => `<g class="${ink('win', i && 'later')}" style="--T: ${T}s; ${win(T, u, v)}">${body.join('')}</g>`).join('')
// a thing that moves in motion through values, each a transform, the first the one drawn (panel.css, by its class), in
// a loop of T s where it is the device's own
const tried = (ts, body, cls = 'try', T) => `<g class="${cls}" style="${[...ts.map((v, i) => `--t${i}: ${v}`), T && `--T: ${T}s`].filter(Boolean).join('; ')}">${body}</g>`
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
      pass(strip(P, YM, WAVE.one, ACROSS, { seed: 11 }), strip(P, YM, WAVE.one, ACROSS, { seed: 11, dots: true }), { ps: P, swept: true })
      + soft([...timeLines(X0, XM), ...timeLines(XM, X1)]))
  },
  // A video, a film strip on its side, and the sound drawn out of it, its time lines under it; a pass: at rest the film
  // at the caret's left, the sound at its right (the film a strip of frames, the sound one repeating each half field)
  // Head: what the two are, a video it reads (MP4, its page's list) and the MP3 it saves at 256 kbps (the format
  // menu's own words)
  'extract-audio': () => draw({ left: 'MP4', right: 'MP3 256 kbps' },
    pass(film(X0 - FILM, X1, YM), [...strip(XM - X0, YM, WAVE.one, SAID, { seed: 23 }), soft([...timeLines(X0, XM), ...timeLines(XM, X1)])], { ps: FILM, pr: XM - X0, swept: true })),
  // Extract's other way: the new sound, white as every wave (the owner, 17 Nov: "why is waveform blue?"), its time
  // lines under it, and the video it goes into, a film
  // strip; a pass: at rest the sound at the caret's left, the film at its right. Head: the codec the new sound is
  // written in (AAC, the first of its codec menu) and the video it writes (MP4, its page's word)
  'video-audio': () => draw({ left: 'AAC', right: 'MP4' },
    pass([...strip(XM - X0, YM, WAVE.one, ACROSS, { seed: 9 }), soft([...timeLines(X0, XM), ...timeLines(XM, X1)])], film(X0 - FILM, X1, YM), { ps: XM - X0, pr: FILM, swept: true })),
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
      pass([stripes(X0, X1, foot, rh, 48, rows), el('', notes)], [...strip(P, YM, WAVE.one, struck(on, .045), { seed: 3 }), soft([...timeLines(X0, XM), ...timeLines(XM, X1)])], { swept: true }))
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
      pass([...strip(P, YM, WAVE.one, sung, { seed: 31 }), soft([...timeLines(X0, XM), ...timeLines(XM, X1)])],
        [stripes(X0, X1, foot, rh, 48, rows), el('', [-1, 0, 1].flatMap(o => SUNG.map(([a, b, r]) => note(x(a + o) + .5, x(b + o) - .5, foot - r * rh, rh * .6))).join(''))], { swept: true }))
  },
  // ANALYZE The loudness meter and normaliser: the take, its wave across the field, its time lines under it; beside
  // it at the field's right edge a meter standing up, a track the field's height from −40 LUFS at its foot to 0 at its
  // top, no ticks, no figures but the target's (the owner, 17 Nov: "no ticks needed"; the head reads the value), filled
  // from the foot to the take's integrated loudness, the target set across it in the cyan with its figure at its left
  // (−16 LUFS: the library's podcast spec, −16 ±1, the row the page calls Apple Podcasts, and its "-16 LUFS, Apple
  // Music, podcasts"). The example the page's own (its delivery check, read off it: scratchpad r53
  // loudness-check.md): a voice take at −23.4 LUFS normalised to −16, so the page applies +7.4 dB (target − measured)
  // and the wave grows 2.34 times (10^(7.4/20)): drawn at its size after the gain, the one wave's height alone in the
  // field, and lowered at rest by that much. In motion the gain is applied: the wave grows to its size, the meter's bar
  // rises to the target with it (panel.css panel-gain, panel-level: the first 40 % of the loop, easing out); held, and
  // from the quiet take again. Head: at its left the spec the page checks the take against, PODCAST (the library's
  // name for it, audio's check() 'podcast'; the owner, 17 Nov: "APPLE PODCASTS is too long ... or just PODCAST"), and
  // its verdict as a sign before it, a cross as measured ("Not passing": loudness −23.4, "wants -17 to -15"), a check
  // from the first reading in its bounds (audio's check(), its rule −16 ±1 LUFS on the value rounded to 0.01), in the
  // head's grey, as faded as its words, 4 units clear of them (the owner, 17 Nov: "before and faded"); at its right the
  // reading, a reading each 0.1 s, the bar's level then ("write value on the top-right corner")
  'loudness': () => {
    const L = -23.4, TARGET = -16, gain = TARGET - L, T = 3.6, DONE = .4, every = .1, BOUNDS = [-17, -15]
    // (the meter: its track at the field's right edge, its scale, a level's height; the target's figure at its left; the
    // wave's room at the figure's left)
    const mx1 = X1, mx0 = mx1 - 7, my0 = Y0 + 4, my1 = Y1 - 4, my = v => my1 - (v + 40) / 40 * (my1 - my0), wx1 = mx0 - 26
    // (the level over the loop, 0…1: from the take's to the target's, easing out, as panel.css's; a reading each 0.1 s,
    // and the verdict passing from the first reading in the spec's bounds)
    const level = along([[0, L, EASE.out], [DONE, TARGET], [1, TARGET]]), said = []
    let passes = T
    for (let k = 0; k < Math.round(T / every); k++) {
      const v = Math.round(level(k * every / T) * 100) / 100, text = `${num(v, 1)} LUFS`, [a, b] = [k * every, (k + 1) * every]
      if (passes === T && v >= BOUNDS[0] && v <= BOUNDS[1]) passes = a
      said.at(-1)?.[0] === text ? said.at(-1)[2] = b : said.push([text, a, b])
    }
    // (the verdict's sign, 6 units square on the head's line at its margin, its foot on the baseline, the words 4 units
    // after it: a cross, then a check, in the head's grey)
    const s6 = 6, x = M, cross = `M${x} ${n(HB - s6)}l${s6} ${s6}M${x + s6} ${n(HB - s6)}l${-s6} ${s6}`, check = `M${x} ${n(HB - 2.6)}l2.2 2.6l3.8 ${-s6}`
    const timed = (cls, d, a, b, rest) => halves(T, [['', a, b]]).map(([, u, v], i) => `<g class="${ink('win', cls, (!rest || i) && 'later')}" style="--T: ${T}s; ${win(T, u, v)}">${el('fn g', d)}</g>`).join('')
    const verdict = { w: s6 + 4, svg: timed('fails', cross, 0, passes, true) + timed('meets', check, passes, T, false) }
    const k = (10 ** (-gain / 20)).toFixed(4), rise = ((TARGET + 40) / (L + 40)).toFixed(4)
    return draw({ left: 'PODCAST', mark: verdict, right: { rest: `${num(L, 1)} LUFS`, T, said } },
      soft(timeLines(X0, wx1)) + `<g class="gain" style="--T: ${T}s; --k: scaleY(${k}); transform: scaleY(${k})">${wave(X0, wx1, YM, WAVE.one, SAID, { seed: 21 })}</g>`
      + el('sh', box(mx0, my0, mx1, my1)) + `<g class="level" style="--T: ${T}s; --to: scaleY(${rise})">${el('', box(mx0, my(L), mx1, my1))}</g>`
      + g('target', el('fn hot', `M${mx0 - 3} ${n(my(TARGET))}H${mx1}`), t(mx0 - 5, my(TARGET) + 3.2, num(TARGET), { a: 'end', tone: 'hot' })))
  },
  // A song's spectrum as the page plots it, on a log scale of frequency (its decades named at the foot), 90 dB from its
  // peak to its floor: music's fall, its body in bars from the floor, cut off sharp at 16 kHz where a lossy coder
  // stopped, the floor past it; the cutoff found, dashed, as the page marks it; its grid the lines of its axes, each
  // decade of frequency and each 30 dB (in motion the spectrum is written from its low end to its top as the analysis
  // reads it, the cutoff marked as the writing reaches it, held, and written again). Head: the page's "Cutoff
  // frequency", 16.0 kHz, and its verdict, "Lossy source detected"
  'lossless-check': () => {
    const fx = logx(X0, X1, 20, 22050), fof = x => 20 * (22050 / 20) ** ((x - X0) / (X1 - X0)), y0 = Y0 + 2, y1 = Y1 - 11, dy = v => y0 + (y1 - y0) * -v / 90, cut = 16000
    // (music's spectrum: a swell in the bass, then falling some 4.4 dB an octave, a grain on it)
    const db = f => { const o = Math.log2(f / 500); return -6 - 4.4 * Math.max(0, o) + 2.4 * Math.min(0, o) + 5 * hump(Math.log2(f), Math.log2(80), .7) + 4.5 * (rnd(Math.round(f / 37)) - .5) }
    const level = x => fof(x) < cut ? dy(Math.min(-2, db(fof(x)))) : dy(-84 + 3 * rnd(x))
    const pts = []
    for (let x = X0; x <= X1; x += 1) pts.push([x, level(x)])
    let body = ''
    for (let x = X0 + 1; x < X1; x += PITCH) body += `M${x} ${y1}V${n(level(x) + 1.5)}`
    const found = WRITE * WROTE * (fx(cut) - X0) / (X1 - X0)
    return draw({ left: 'CUTOFF 16.0 kHz', right: 'LOSSY' },
      soft([...[100, 1000, 10000].map(f => [fx(f), Y0, fx(f), y1]), ...rowLines(X0, X1, [-30, -60].map(dy))])
      + written(X0, X1, el('bd g', body), el('ln', line(pts))) + el('hl g', `M${X0} ${y1}H${X1}`)
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join('')
      + shown(WRITE, found, WRITE, el('fn hot dash', `M${n(fx(cut))} ${y0 - 2}V${y1}`)))
  },
  // The key found: a wheel of the twelve notes (C at its top, the semitones on round it), each wedge as bright as the
  // note is strong in what is heard; beside it the keys on the notes of A minor, a row each in the tool's own spelling,
  // each bar how likely that key is: the Krumhansl–Schmuckler correlation of what is heard with the key's profile,
  // major or minor, the likelier (Krumhansl and Kessler's profiles, 1982), a stub and the likelihood over it; the
  // likeliest row white, the others grey. No accent: the strongest is the brightest (the owner, 17 Nov: "not even sure
  // we should have an active color there"). What is heard: A minor's profile leaning a quarter on its relative's,
  // C major's, as a song in A minor does, its tonic still the strongest note. In motion the analysis reads other keys
  // as it goes, calm, in turn, what is heard leaning each way (that key's profile, a quarter A minor's): C (C major, A minor's relative), then E (E
  // minor), then D (D minor), then A again; at each the wheel re-lit to its notes' strengths, the bars settling to its
  // likelihoods, its row lit at once ("immediately"), the head naming the key read and how sure. Head: the key as the
  // page prints it and how sure it is (its "% sure", the best key's correlation, @audio/mir-key's confidence): A minor,
  // 98 %, the app panel's key (app-v1); no tempo (the BPM finder's)
  'key-bpm': () => {
    const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
    const tonic = 9, rot = (p, k) => p.map((_, i) => p[(i - k + 12) % 12]), T = 5.6
    const corr = (a, b) => { const ma = a.reduce((s, v) => s + v) / 12, mb = b.reduce((s, v) => s + v) / 12; let c = 0, da = 0, db = 0; for (let i = 0; i < 12; i++) { c += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2 } return c / Math.sqrt(da * db) }
    const cx = 54, cy = YM, r0 = 11, r1 = 44, NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
    // (the keys read in turn, the found one last: each its tonic, its mode, its profile, and what is heard; the rows,
    // A minor's notes; the round panel.css's, four of --key, 1.4 s)
    const mix = (a, b) => a.map((v, i) => .75 * v + .25 * b[i]), AM = rot(MIN, tonic), key = (m, minor) => rot(minor ? MIN : MAJ, m)
    const READ = [[0, false, mix(key(0, false), AM)], [4, true, mix(key(4, true), AM)], [2, true, mix(key(2, true), AM)], [tonic, true, mix(AM, key(0, false))]], SCALE = [9, 11, 0, 2, 4, 5, 7]
    const rh = (Y1 - Y0) / 7, bx = 124, bw = X1 - bx, yOf = m => Y0 + rh * (SCALE.indexOf(m) + .5), cell = m => wedge(cx, cy, r0, r1, m * 30 - 15 + .6, m * 30 + 15 - .6)
    // (how long a row's bar is under a reading: a stub and its key's likelihood over it, none where it is under none)
    const likely = (heard, m) => .03 + .97 * Math.max(0, corr(heard, rot(MAJ, m)), corr(heard, rot(MIN, m))), rest = m => likely(READ[3][2], m)
    // (how bright a note's wedge is under a reading: as strong as it is in what is heard, the weakest dim, the strongest whole)
    const bright = (heard, m) => .14 + .86 * (heard[m] - Math.min(...heard)) / (Math.max(...heard) - Math.min(...heard))
    const turn = (k, body) => `<g class="${ink('turn', k === 4 && 'found')}" style="--k: ${k}">${body}</g>`
    const order = [3, 0, 1, 2], wedges = Array.from({ length: 12 }, (_, m) => { const o = order.map(i => n(bright(READ[i][2], m))); return `<path class="shade" style="opacity: ${o[0]}; ${o.map((v, i) => `--o${i}: ${v}`).join('; ')}" d="${cell(m)}"/>` }).join('')
    const rows = SCALE.map(m => {
      const y = yOf(m), w = bw * rest(m), k = READ.findIndex(([r]) => r === m) + 1, bar = cls => el(cls, box(bx, y - 2, bx + w, y + 2))
      const to = order.map(i => `scaleX(${(likely(READ[i][2], m) / rest(m)).toFixed(4)})`)
      return t(108, y + 3.2, NAMES[m], { tone: 'g' }) + tried(to, bar('g') + (k ? turn(k, bar('')) : ''), 'try') + (k ? turn(k, t(108, y + 3.2, NAMES[m])) : '')
    }).join('')
    // (the head under each reading: the key and how sure, its own correlation, a quarter of the round each)
    const sure = ([m, minor, heard]) => `${Math.round(corr(heard, key(m, minor)) * 100)}% sure`, named = ([m, minor]) => `${NAMES[m]} ${minor ? 'minor' : 'major'}`
    const each = f => ({ rest: f(READ[3]), T, said: READ.map((r, i) => [f(r), i * T / 4, (i + 1) * T / 4]) })
    return draw({ left: each(named), right: each(sure) }, wedges + rows)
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
  // the held note wavers, the needle swinging smoothly about +3, between about 0 and +6 cents, panel.css's
  // panel-waver, and the cents follow it as the page's do, a reading each 0.1 s, each the needle's where it is then).
  // Head: at its left the note the tool tunes to and its own frequency, which does not move: the page's reference, its
  // "A4" field at 440 (it prints the frequency heard, r.freq, with the cents; the owner, 17 Nov: the main tone, "not
  // adjusted one"); at its right the cents, in the page's own form (a + before cents over 0, c.cents.toFixed(0)), +3 at
  // rest, the app panel's example (app-v1)
  'tuner': () => {
    const cents = 3, IN = 12, unit = (XM - X0 - IN) / 50, x = c => XM + c * unit, foot = Y1 - 16, T = 1.9, every = .1
    // (the needle's path, units off +3: panel.css panel-waver, its first move easing out, the others in-out)
    const needle = along([[0, 0, EASE.out], [.22, 5], [.47, -4.5], [.7, 3], [.88, -1.5], [1, 0]])
    const at = c => `${c > 0 ? '+' : ''}${c.toFixed(0)} cents`, said = []
    for (let k = 0; k < Math.round(T / every); k++) { const v = at(cents + needle(k * every / T) / unit), [a, b] = [k * every, (k + 1) * every]; said.at(-1)?.[0] === v ? said.at(-1)[2] = b : said.push([v, a, b]) }
    let tk = ''
    for (let c = -50; c <= 50; c += 5) if (c) tk += `M${n(x(c))} ${foot}V${foot - (c % 25 ? 8 : 14)}`
    return draw({ left: 'A4 440 Hz', right: { rest: at(cents), T, said }, lead: IN },
      big(XM, BIGB, 'A', 'middle') + t(XM + 12, BIGB, '4') + el('fn g', tk) + el('ln', `M${XM} ${foot}V${foot - 20}`)
      + `<g class="waver" style="--T: ${T}s">${el('ln hot', `M${n(x(cents))} ${foot}V${foot - 26}`)}</g>`
      + [-50, 0, 50].map(c => t(x(c), Y1, c > 0 ? `+${c}` : num(c), { a: 'middle', tone: 'g' })).join(''))
  },
  // A spectrogram as the page draws it, by its STFT, on its linear scale of frequency (0 to 2.3 kHz, its kilohertz
  // named at the left, a thin line each, behind), flat: computed, two plucks of one string, A3, its harmonics at whole
  // multiples of 220 Hz, a row each. A pluck at a fraction b of the string sounds its harmonic h as |sin(h·π·b)|, less
  // the higher (over h^0.7, the string's radiation), and each rings on, dying by its own time, the higher sooner, each
  // with a scatter of its own (a fixed seed). The first plucked near the bridge, at 1/11.5 of the string, so none of the
  // ten lies on a node and none is silent (the owner, 17 Nov: none missing at 1k), ringing longer, its highs too (a life
  // of .2 of the span, shortened by .15 a harmonic); the second, past the middle, softer (.42) at .28 of the string, near
  // three tenths, so none of its ten is silent either, its 7th and its 10th faint and short (the owner, 17 Nov: its
  // "top harmonic"): its own pattern, some of it bright, and shorter (.09, shortened by .25 a harmonic). Where
  // both ring the two add (their power), so the first's long harmonics run on into the second, no empty column between.
  // Each row's level, a unit of time at a time, in the picture's three tones: white to 8 dB under the loudest, then two
  // flat greys to 18 and to 30 dB under it, nothing under that (in motion it is written as the sound plays, held, and
  // written again). Head: the page's word for its frequency axis, linear, and for its method, STFT (it offers no other:
  // reassignment is the lab's)
  'spectrogram': () => {
    const x0 = X0 + 18, y0 = Y0 + 2, y1 = Y1 - 2, fy = f => y1 - (y1 - y0) * f / 2300, span = X1 - x0, th = 3, TONES = ['', 'l1', 'l2'], CUT = [-8, -18, -30]
    const PLUCKS = [{ at: 0, b: 1 / 11.5, gain: 1, seed: 3, life: .2, high: .15 }, { at: .55, b: .28, gain: .42, seed: 11, life: .09, high: .25 }]
    const amp = (p, h) => p.gain * Math.abs(Math.sin(h * Math.PI * p.b)) / h ** .7, life = (p, h) => p.life / (1 + p.high * (h - 1)) * (.6 + .9 * rnd(h * 13 + p.seed))
    const loud = Math.max(...Array.from({ length: 10 }, (_, h) => amp(PLUCKS[0], h + 1))), segs = { '': '', l1: '', l2: '' }
    for (let h = 1; 220 * h < 2250; h++) {
      const y = fy(220 * h), tone = u => { const p = PLUCKS.reduce((s, k) => u < k.at ? s : s + (amp(k, h) / loud * Math.exp(-(u - k.at) / life(k, h))) ** 2, 0), db = 10 * Math.log10(p || 1e-12); return CUT.findIndex(c => db >= c) }
      // (a run a stretch of units of one tone, flush with the next)
      let from = 0, was = tone(.5 / span)
      for (let i = 1; i <= span; i++) {
        const now = i < span ? tone((i + .5) / span) : -2
        if (now === was) continue
        if (was >= 0) segs[TONES[was]] += box(x0 + from, y - th / 2, x0 + i, y + th / 2)
        from = i, was = now
      }
    }
    return draw({ left: 'LINEAR', right: 'STFT', lead: x0 - X0 },
      soft(rowLines(x0, X1, [1000, 2000].map(fy))) + [1, 2].map(k => t(x0 - 4, fy(k * 1000) + 3.2, `${k}k`, { a: 'end', tone: 'g' })).join('')
      + written(x0, X1, ...['l2', 'l1', ''].map(k => el(k, segs[k]))))
  },
  // A sweep sent (a sine whose pitch rises exponentially, as the page's log sweep does, drawn over a shorter span of
  // pitch) in the left half, its time lines under it; a gap, room and nothing in it (the owner, 17 Nov: the divider
  // "confusing"); past it what the room gave back: its response on a log scale (its decades named at the plot's foot, a line each, and a line each 10 dB its
  // grid), its body in bars from its floor, 0 dB at 1 kHz where the page levels it, set; the low end rolled off, a
  // room's peaks and dips under 200 Hz, the top falling away. In motion the sweep plays: a caret runs along it in its
  // 3 s, and the response is drawn as far as the sweep has reached, the page's sweep a logarithmic one from 20 Hz to
  // 20 kHz in 3 s (util/measure: f0 20, f1 20000, duration 3), so at t s it sounds 20 × 1000^(t/3) Hz, and on the
  // response's log axis that is a straight run, from 20 Hz (a little left of the plot's 30 Hz, so the drawing begins
  // there 0.18 s in) to 20 kHz at its end; held, then played again. Head: the sweep, its length as the page says it
  // ("The sweep lasts 3 seconds"), and what it gives back, the page's frequency response
  'measure': () => {
    // (the sweep's end and the response's start, the gap between them two cells of the panel's own, 12 units)
    const S1 = XM - 6, R0 = XM + 6
    const sweep = curve(X0, S1, s => YM - 4 - WAVE.one * Math.sin(2 * Math.PI * 3.6 * (Math.exp(2.4 * s) - 1) / 2.4) * ease(0, .04, s))
    const fx = logx(R0, X1, 30, 20000), fof = x => 30 * (20000 / 30) ** ((x - R0) / (X1 - R0)), y1 = Y1 - 11, dy = v => (Y0 + y1) / 2 - 4 - v * 2.4
    const db = f => { const o = Math.log2(f / 1000); return -14 * (1 - ease(Math.log2(30 / 1000), Math.log2(90 / 1000), o)) + 7 * hump(o, Math.log2(55 / 1000), .25) - 9 * hump(o, Math.log2(110 / 1000), .2) + 5 * hump(o, Math.log2(170 / 1000), .18) + 1.4 * Math.sin(o * 5) * (o > 0 ? .6 : 1) - 12 * ease(Math.log2(9000 / 1000), Math.log2(20000 / 1000), o) }
    const level = x => dy(db(fof(x)) - db(1000)), pts = []
    for (let x = R0; x <= X1; x += 1) pts.push([x, level(x)])
    let body = ''
    for (let x = R0 + 1; x < X1; x += PITCH) body += `M${x} ${y1}V${n(level(x) + 1.5)}`
    return draw({ left: 'SWEEP 3 s', right: 'RESPONSE' },
      soft([...timeLines(X0, S1), ...[100, 1000, 10000].map(f => [fx(f), Y0, fx(f), y1]), ...rowLines(R0 + 2, X1, [10, 0, -10].map(dy))])
      + el('ln', sweep) + written(fx(20), X1, el('bd g', body), el('ln', line(pts)), el('hot', circle(fx(1000), dy(0), 2))) + scan(X0, S1, Y0, Y1)
      + [[100, '100'], [1000, '1k'], [10000, '10k']].map(([f, s]) => t(fx(f), Y1, s, { a: 'middle', tone: 'g' })).join(''))
  },
  // A chirp sent (the page's: a sweep from 500 Hz to 10 kHz in 100 ms, its level even, so its wave a flat block of
  // bars, faded in and out) and the same chirp heard back through the microphone, later, two lanes on one clock (its
  // time lines each 25 ms, named at the foot each 50); between their starts the delay found (in motion the clock runs:
  // a caret passes along both lanes, the chirp heard written in as the caret reaches it and crosses it; once the
  // heard chirp has begun, the delay is drawn from the sent one's start to the heard one's (panel.css panel-measure:
  // from 17 % of the loop, where the caret meets the heard chirp, to 27 %), and its value is said once it is drawn;
  // held, and run again). Head: the page's "Round trip" and its value, read off the clock (34.0 ms), the value only
  // once it is found, nothing there before
  'latency': () => {
    const ms = (X1 - X0) / 150, x = v => X0 + v * ms, late = 34, block = s => ease(0, .04, s) * (1 - ease(.92, 1, s)), y1 = Y1 - 12, l0 = Y0 + 16, l1 = y1 - 18, ya = (l0 + l1) / 2
    // (the heard chirp begun, the caret at its start, and the delay drawn, in the loop: panel.css's 17 % and 27 %)
    const heard = WROTE * late / 150, drawn = heard + .1
    if (Math.abs(heard - .17) > 1e-9) throw Error('panel: the latency\'s heard chirp is no longer at panel-measure\'s 17 %')
    return draw({ left: 'ROUND TRIP', right: { rest: `${late.toFixed(1)} ms`, T: WRITE, said: [[`${late.toFixed(1)} ms`, drawn * WRITE, WRITE]] } },
      soft([25, 50, 75, 100, 125].map(v => [x(v), GY0, x(v), y1]))
      + wave(x(0), x(100), l0, WAVE.two, block, { seed: 4, grain: .12 }) + written(X0, X1, wave(x(late), x(late + 100), l1, WAVE.two, block, { seed: 8, grain: .12 }))
      + [0, 50, 100, 150].map(v => t(x(v), Y1, v === 150 ? '150 ms' : String(v), { a: v ? v === 150 ? 'end' : 'middle' : 'start', tone: 'g' })).join('')
      + `<g class="hot grows" style="--T: ${WRITE}s">${el('fn', `M${x(0)} ${ya}H${n(x(late))}` + head(x(0), ya, -1) + head(x(late), ya, 1) + `M${x(0)} ${ya - 4}V${ya + 4}M${n(x(late))} ${ya - 4}V${ya + 4}`)}</g>` + scan(X0, X1, GY0, y1))
  },
  // Speech, a few words, its time lines each second (5 s across); under each burst a box, a word found, as long as
  // it, under where it was said (boxes, not words; in motion a caret passes over the speech as the page reads it, each
  // word's box written as the caret reaches it, one after another; held, and read again). Head: when those words were
  // said, from and to, as a player shows time (the page's own format, fmtTime: 0:01 – 0:04)
  'transcribe': () => {
    const WORDS = [[1.02, 1.38], [1.46, 1.9], [1.98, 2.2], [2.5, 2.96], [3.04, 3.3], [3.42, 3.82], [3.88, 4.2]], sx = s => X0 + (X1 - X0) * s / 5, wy = Y0 + 32
    const env = voice(WORDS.flatMap(([a, b], k) => [[(a + (b - a) * .3) / 5, (b - a) * .3 / 5, .85 + .15 * rnd(k)], [(a + (b - a) * .75) / 5, (b - a) * .22 / 5, .55 + .3 * rnd(k + 9)]]))
    const time = s => `0:${String(Math.round(s)).padStart(2, '0')}`
    return draw({ left: `${time(WORDS[0][0])} – ${time(WORDS.at(-1)[1])}` },
      soft([1, 2, 3, 4].map(s => [n(sx(s)), GY0, n(sx(s)), GY1])) + wave(X0, X1, wy, WAVE.one, env, { seed: 13 })
      + written(X0, X1, el('fn', WORDS.map(([a, b]) => rounded(sx(a) + .5, Y1 - 22, sx(b) - .5, Y1 - 12, 1)).join(''))) + scan(X0, X1, Y0, Y1))
  },
  // EDIT
  // One voice in a hiss (specks round it, its quiet filled with noise) and the same voice clean, its time lines under
  // both; a pass: at rest the noisy voice at the caret's left, the clean one at its right (each a strip the field's
  // length; swept: the noise is estimated over the whole take). Head: the method the page's classifier chooses for noise under a voice, in its menu's own words ("omlsa:
  // noise under speech")
  'denoise': () => {
    const P = X1 - X0, noisy = s => Math.max(ACROSS(s), .22 + .1 * rnd(Math.round(s * 600)))
    let specks = ''
    for (let x = X0 - P + 1; x < X1 - 1; x += 2) for (let y = Y0 + 2; y < Y1 - 2; y += 2) {
      const xp = X0 + ((x - X0) % P + P) % P, k = Math.round(xp * 71 + y * 131), d = Math.abs(y - YM), loud = WAVE.one * ACROSS((xp - X0) / P)
      if (d > loud * .9 && rnd(k) < .32 * (1 - ease(6, 36, d - loud * .5))) specks += `M${x} ${y}h0`
    }
    return draw({ left: 'omlsa', right: 'noise under speech' },
      pass([...strip(P, YM, WAVE.one, noisy, { seed: 17 }), flow(P, el('specks g', specks), true)], strip(P, YM, WAVE.one, ACROSS, { seed: 17 }), { ps: P, swept: true })
      + soft([...timeLines(X0, XM), ...timeLines(XM, X1)]))
  },
  // A held tone's first three partials, each wavering as far as its multiple (wow slow, flutter quick), and the same
  // three made steady; its grid a line at each partial's true pitch, the one each wavers about and lands on; a pass:
  // at rest the wavering at the caret's left, the steady at its right (each a strip the field's length, the wow and
  // the flutter whole cycles of it; swept: the partials are tracked over the whole take). Head: what it tracks, by its default method ("Track the music's own partials"),
  // and the speed it brings them back to (100 %, the page's "nominal")
  'dewow': () => {
    const P = X1 - X0, dev = x => .5 * Math.sin(2 * Math.PI * (x - X0) * 4 / P) + .14 * Math.sin(2 * Math.PI * (x - X0) * 24 / P), ys = [112, 78, 44], tone = k => k > 1 ? 'g' : ''
    const wobble = k => el(ink('ln', tone(k)), curve(X0 - P, X1, s => ys[k - 1] - k * 5 * dev(X0 - P + 2 * P * s)))
    return draw({ left: 'PARTIALS', right: 'SPEED 100 %' },
      pass(wobble(3) + wobble(2) + wobble(1), [3, 2, 1].map(k => el(ink('ln', tone(k)), `M${X0 - P} ${ys[k - 1]}H${X1}`)).join(''), { ps: P, swept: true }) + soft(rowLines(X0, X1, ys)))
  },
  // A tune's notes, thin bars on their semitones' thin rows of a piano roll (the black keys' rows a stripe), the
  // piano's keys down the roll's left edge, where they were left grey; the same tune three semitones higher and
  // quicker, 125 % (the page's tempo runs 50 to 200 % in steps of 5), so a fifth shorter, its notes closer together
  // in time, white, each on the row three up from its ghost. In motion the change is made again: at once the tune as it
  // was, on its ghost, then its pitch raised alone, then its tempo drawn together alone (panel.css panel-rise,
  // panel-tight: 0 to 18 % and 30 to 48 % of the loop), held, and both moved back together to the tune as it was, the
  // shift and the scale at once (78 to 92 %; the owner, 17 Nov: "move both scale/shift together"), each readout
  // changing halfway through its own move. Its roll the field's height: the roll is the whole figure here. Head: the
  // two set as the page reports them ("Pitch +3 semitones", "Tempo 125 %": its short form, st), and what each was
  // before (0 st, 100 %: its defaults)
  'pitch-tempo': () => {
    const TUNE = [[0, 7, 0], [8, 15, 2], [16, 23, 4], [24, 29, 3], [30, 37, 5], [38, 45, 7], [46, 53, 6], [54, 67, 9]]
    const lo = 54, rows = 26, rh = (Y1 - Y0 - 2) / rows, foot = Y1 - 1 - rh / 2, row = m => foot - (m - lo) * rh, up = 3, k = 1 / 1.25, k1 = X0 + 10, x = s => k1 + 2 + s * (X1 - k1 - 2) / 67
    const bar = (a, b, m) => note(x(a) + .5, x(b) - .5, row(m), rh * .6)
    const T = 4.8, set = (was, now, at) => ({ rest: now, T, said: [[was, 0, at * T], [now, at * T, .85 * T], [was, .85 * T, T]] })
    return draw({ left: set('PITCH 0 st', 'PITCH +3 st', .09), right: set('TEMPO 100 %', 'TEMPO 125 %', .39) },
      stripes(k1 + 1, X1, foot, rh, lo, rows) + keyboard(X0, k1, foot, rh, lo, rows) + el('g', TUNE.map(([a, b, r]) => bar(a, b, 60 + r)).join(''))
      + `<g class="rise" style="--T: ${T}s; --dy: ${n(up * rh)}px"><g class="tight" style="--s: ${n(1 / k)}">${el('', TUNE.map(([a, b, r]) => bar(k * a, k * b, 60 + r + up)).join(''))}</g></g>`)
  },
  // A talk, its time lines each half second (4 s across), its pauses shaded where they are longer than 0.5 s (the
  // page's default), the waveform alone, a piece a phrase (in motion the pieces close up, each pause shortened to the
  // 0.25 s it keeps, held, then open again to the pauses' whole length and close again (the owner, 17 Nov: "animate
  // back to full width"), panel.css panel-gather, panel-shorten). Head: the pauses it looks for, as its form says it ("pauses longer than 0.5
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
  // rest the voice as it came at the caret's left, taken out at its right (each lane a strip the field's length; swept:
  // the model takes the whole song; the rest's lane, the same before and after, and the signs on the panel's dark stand
  // under the caret, so it runs whole down the field: drawn after it, they cut it; the lanes begin 7 units past the
  // signs, at an even unit, between two bars: 2 before, "Vocal remover icons can have distance to the waveforms, they
  // are stuck now", the owner, 27 Nov). Head: what the result is, as the page names it ("Remove vocals (karaoke)")
  'vocal-remover': () => {
    const P = X1 - X0, rest = s => .62 + .2 * Math.sin(2 * Math.PI * 3 * s) * Math.cos(2 * Math.PI * s) + .18 * hits(8)(s), x0 = X0 + 14, ya = lane(0, 2), yb = lane(1, 2)
    const mic = rounded(X0 + 3, ya - 6, X0 + 7, ya + 2, 2) + `M${X0 + 1.5} ${ya}a3.5 3.5 0 0 0 7 0M${X0 + 5} ${ya + 3.5}V${ya + 7}M${X0 + 3} ${ya + 7}H${X0 + 7}`
    const crotchet = circle(X0 + 4, yb + 5, 2.2) + `M${X0 + 6.2} ${yb + 5}V${yb - 5}l3 1.6`
    return draw({ right: 'KARAOKE' },
      pass(strip(P, ya, WAVE.two, SAID, { seed: 5 }), strip(P, ya, WAVE.two, SAID, { seed: 5, tone: 'g' }), { y1: YM, ps: P, swept: true,
        also: port(X0, YM, X1, Y1, side(strip(P, yb, WAVE.two, rest, { seed: 9 }), P)) + el('cut', box(X0, Y0, x0 + 2, Y1)) + el('fn', mic + crotchet) })
      + soft([...timeLines(x0, XM), ...timeLines(XM, X1)]))
  },
  // A song, and the four stems it is split into (the page's: vocals, drums, bass, other), four lanes: the voice's
  // phrases, the drums' hits, the bass's notes, the rest's swells; their time lines under both; a pass: at rest the
  // song at the caret's left, the stems at its right (each repeating each half field; swept: the model takes the whole
  // song). Head: the model it loads by
  // default (SCNet, its menu's word) and the stems, top to bottom, in the page's own words ("vocals, drums, bass and
  // other")
  'stem-splitter': () => {
    const P = XM - X0, drums = hits(16), bass = struck(Array.from({ length: 8 }, (_, k) => [k / 8, .75 + .25 * rnd(k)]), .1)
    const pad = s => .12 + .7 * (hump(s, .2, .1) + hump(s, .55, .11) + .8 * hump(s, .88, .07))
    const mix = s => Math.min(1, .65 * song(s) + .4 * SAID(s))
    return draw({ left: 'SCNet', right: 'vocals drums bass other' },
      pass(strip(P, YM, WAVE.one, mix, { seed: 2 }), ((ls => [ls.map(l => l[0]).join(''), ls.map(l => l[1]).join('')])([SAID, drums, bass, pad].map((env, i) => strip(P, lane(i, 4), WAVE.four, env, { seed: [3, 9, 29, 7][i] })))), { swept: true })
      + soft([...timeLines(X0, XM), ...timeLines(XM, X1)]))
  },
  // Speech's melody as the editor draws it: a thin row each semitone (the black keys' rows a stripe), C and G named at
  // the left; a syllable a thin bar on the row of its centre, its pitch through it a line over it; one syllable lifted
  // from F3 to A3, where it was left grey (in motion a hand drags it on through the pitches near it, as someone
  // choosing the right one, smoothly, without a stop: down to G3, up to A♯3, down to G♯3 and on to A3, panel.css
  // panel-drag; its readouts naming the semitone it is nearest at each moment, as the editor does). Its roll the
  // field's height: the roll is the whole figure here. Head: the lifted syllable as the editor names it (A3, 220.0 Hz,
  // noteToHz) and where it was (the editor: "was F3")
  'prosody': () => {
    const lo = 43, rows = 26, rh = (Y1 - Y0 - 2) / rows, y = m => Y1 - 1 - (m - lo + .5) * rh, x0 = X0 + 16
    // (each syllable its centre, in semitones, and how far its pitch moves through it; a phrase falling to its end)
    const SYL = [[52.2, 1.4], [54.6, .8], [56, -1], [53, -.8], [54.4, 1], [53.2, -.8], [51.6, -1], [50.4, -1.6]]
    const slot = (X1 - x0) / SYL.length, lift = 3, from = 53, to = 57, T = 4.8
    // (the drag, in semitones, through four points and on to where it began: panel.css panel-drag's keyframes, each turn
    // a sine's, its first move a sine's second half; and the semitone it is nearest each moment, to the millisecond)
    const DRAG = [[0, 57, EASE.sineOut], [.25, 55, EASE.sine], [.55, 58, EASE.sine], [.8, 56, EASE.sine], [1, 57]], drag = along(DRAG), near = []
    for (let k = 0; k < T * 1000; k++) { const m = Math.round(drag(k / 1000 / T)); near.at(-1)?.[0] === m ? near.at(-1)[2] = (k + 1) / 1000 : near.push([m, k / 1000, (k + 1) / 1000]) }
    const said = f => ({ rest: f(to), T, said: near.map(([m, a, b]) => [f(m), a, b]) })
    let notes = '', contour = '', ghost = '', lifted = '', liftedLine = ''
    SYL.forEach(([c, d], k) => {
      const a = x0 + k * slot + 1, b = a + slot * .82, dm = k === lift ? to - from : 0
      const pitch = m => u => y(c + m + d * (u - .5) + .3 * Math.sin(u * 6 + k * 2)), block = m => rounded(a, y(c + m) - rh * .3, b, y(c + m) + rh * .3, .6)
      if (k === lift) { ghost += block(0); lifted += block(dm); liftedLine += curve(a, b, pitch(dm)) } else { notes += block(0); contour += curve(a, b, pitch(dm)) }
    })
    return draw({ left: said(m => `${named(m)} ${hz(m).toFixed(1)} Hz`), right: said(m => `${named(from)} → ${named(m)}`), lead: x0 - X0 },
      stripes(x0, X1, y(lo), rh, lo, rows) + [48, 55, 60, 67].map(m => t(x0 - 4, y(m) + 3.2, named(m), { a: 'end', tone: 'g' })).join('')
      + el('g', notes + ghost) + el('ln', contour) + tried(DRAG.slice(0, 4).map(([, m]) => m === to ? 'none' : `translateY(${n((to - m) * rh)}px)`), el('hot', lifted) + el('ln', liftedLine), 'drag', T))
  },
  // MAKE The tempo, large (120, its default), and the clicks it plays over one bar of 4/4 (its default beats a bar),
  // each beat divided in four (sixteenths, its finest): a tall white bar on the beat and three short grey ones after
  // it, sixteen marks, the beat that sounds in the cyan, the first at rest (in motion the beats sound in turn at 120, a
  // beat each half second, each in the cyan from its beat to the next, so one is always lit (the owner, 17 Nov: "there's
  // always must be one blue item"), its colour alone changing, the head counting them). Head: what the large figure is, the page's own unit,
  // and the beat that sounds of the bar's four (its default "Beats 4"): 1 / 4 at rest, then 2 / 4, 3 / 4, 4 / 4 with
  // the beats
  'metronome': () => {
    const sx = i => X0 + 3 + i * (X1 - X0 - 6) / 15, base = Y1 - 2
    let between = ''
    for (let i = 0; i < 16; i++) if (i % 4) between += `M${n(sx(i))} ${base}V${base - 12}`
    return draw({ left: 'BPM', right: { rest: '1 / 4', T: 2, said: [1, 2, 3, 4].map((b, k) => [`${b} / 4`, k * .5, (k + 1) * .5]) } },
      big(X0, BIGB, '120') + el('fn g', between) + `<g class="beat" style="--T: 2s">${[0, 4, 8, 12].map(i => el(ink('ln', !i && 'hot'), `M${n(sx(i))} ${base}V${base - 36}`)).join('')}</g>`)
  },
  // A take written as it comes in, in the left half, alone, its time lines each second (14 units) counted from the
  // head at the middle, red; past it the silence still to come, its zeros a dotted line on to the field's edge (in
  // motion a swipe, as a pass's: the head at the field's left edge at once, passing to its right, the take written
  // behind it over the silence's dots, held, cut back; the time counting with it a second a line, 0:00 to 0:13, the
  // head's place in the take, which began four units before the field's left edge, so the middle is its 0:07; the
  // record key blinking. Till 2 Dec the take ran on under a head held at the middle, its outline over still bars:
  // "the waveform bars flicker kind of, change their height"). Head: the record key and the time it has run as the
  // page shows it (0:07: seven seconds of take, the head's 94 units of it in sight)
  'recorder': () => {
    let zeros = ''
    for (let x = X0 + 3; x < X1; x += 3) zeros += circle(x, YM, .5)
    // (the phrase begun at its first syllable's height, so the take in sight begins loud on the field's left edge: it
    // began in the pause before it, four units of near nothing, which read as room kept there; the owner, 30 Nov)
    const P = 56, SEC = 14, LOOP = 3.6, PASSING = .6, said = voice([[.1, .06, .8], [.26, .07, 1], [.42, .05, .6], [.58, .07, .9], [.75, .06, .7], [.9, .04, .55]]), phrase = s => said((s + .09) % 1)
    const take = strip(P, YM, WAVE.one, phrase, { seed: 7, from: X0, to: X1 }), lines = []
    for (let x = XM - SEC * Math.floor((XM - X0 - 1) / SEC); x < X1 - 1; x += SEC) lines.push([x, GY0, x, GY1])
    // (the time a second at a time with the head: second k begins as the head stands 14 k units into the take, which
    // began 7 s before the middle; the head passes the field over the loop's first six tenths, panel.css panel-sweep)
    const at = k => k ? (XM - 7 * SEC + k * SEC - X0) / (X1 - X0) * PASSING * LOOP : 0, last = Math.floor((X1 - XM) / SEC) + 7
    const time = Array.from({ length: last + 1 }, (_, k) => [`0:${String(k).padStart(2, '0')}`, at(k), k < last ? at(k + 1) : LOOP])
    return draw({ left: { rest: '0:07', T: LOOP, said: time }, mark: { w: 10, cls: 'rec', d: circle(M + 3.2, HB - 3.3, 3.2) } },
      g('swept taped', port(X0, Y0, X1, Y1, g('src', el('g', zeros)) + g('res', el('cut', box(2 * X0 - X1, Y0, 2 * X1 - X0, Y1)), take.join('')))
        + soft(lines) + `<g class="playhead" style="--half: ${XM - X0}px">${g('pen', el('fn rec', `M${XM} ${Y0 + 1}V${Y1}`), el('rec', circle(XM, Y0 + 1, 2)))}</g>`))
  },
  // A tone, its default (a sine, A4, 440 Hz): two periods and a little more over 5 ms, its time lines each ms (in
  // motion it is set to the notes of A major in turn, as one sets its Note: from A4 it glides at once, smoothly, to C♯5,
  // is held, glides to E5, is held, glides back to A4 and is held, each note held alike (0.77 s, each glide 0.43 s;
  // the owner, 17 Nov: the A4 step "must last the same"), panel.css panel-glide. The readout, the note and its
  // frequency, goes straight from one to the next at the middle of each glide, so each is said alike, 1.2 s). Head: its note and frequency (its "Note" and "Hz" fields), and the level it plays at (−18 dBFS, its
  // default)
  'tone-generator': () => {
    const f = .44, amp = WAVE.one, label = m => `${named(m)} ${m === 69 ? '440' : hz(m).toFixed(1)} Hz`, T = 3.6
    // (the notes, A4, C♯5, E5, a third of the loop each: a glide, its first 12 %, then held; the readout changing at
    // each glide's middle, 6 % into each third)
    const NOTES = [69, 73, 76], at = k => (k / 3 + .06) * T, said = [[label(69), 0, at(0)], [label(73), at(0), at(1)], [label(76), at(1), at(2)], [label(69), at(2), T]]
    // (the sine drawn over twice the field, so it still reaches the field's right edge when its cycles close up)
    const sine = curve(X0, X1 + (X1 - X0), s => YM - amp * Math.sin(2 * Math.PI * f * 10 * s))
    return draw({ left: { rest: label(69), T, said }, right: '−18 dBFS' },
      soft(timeLines(X0, X1, GY0, GY1, (X1 - X0) / 5)) + el('hl g', `M${X0} ${YM}H${X1}`)
      + port(X0, Y0, X1, Y1, tried(NOTES.map(m => `scaleX(${(440 / hz(m)).toFixed(4)})`), el('ln', sine), 'glide', T)))
  },
}

export default { name: 'panel', pictures: Object.fromEntries(Object.entries(D).map(([slug, f]) => [slug, f()])) }

// The modules' icons, "mod": each module what it does, cut down to the one shape an icon holds: a filter its response,
// a window its bell, a compressor its knee, a reverb its tail, a file its bytes becoming a wave. An umbrella is drawn for
// what its whole family does. No word, figure or letter in any: the page is to be read in other languages, and the
// module's name stands beside its icon. Drawn on a 32 unit square, the figure in the field 6 to 26 each way, and seen
// through its middle, 4 to 28 (the viewBox), at 24 px: a 20 px figure with 2 px of air round it, as the page's other
// line icons are set (the opening's recipes). A unit is a pixel at that size, so a stroke holds where it is 1.5
// units or more (a soft hairline, an axis or a bound, 1.25) and a gap between two where it is 1 or more. Drawn in the
// sheet's inks, bare on the sheet's dots, no tile round it (home/pictures/modules.css): the ink, the soft (.sf), and
// the cyan (.cy) for the one thing that marks, is produced or set, once in an icon at most; red (.rd) only where something records. A
// shape that has a function is computed from it, not sketched: a weighting curve from its standard's formula, a filter
// from its transfer function, a window from its definition, a pole from the bilinear transform. A sound, a song's
// loudness, a sung line or a room's response is made up to look like one. A module's icon is found by its name as the
// home has it (li[data-module])
const L = 6, R = 26, T = 6, B = 26, C = 16, VB = '4 4 24 24'
const f = n => +n.toFixed(2)
// a number in 0…1, the same each time for the same i; a swell at `at`, `w` wide
const rnd = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s) }
const hump = (p, at, w) => Math.exp(-(((p - at) / w) ** 2))
// a phrase of a sound over 0…1, its swells and its grain (i: where, for the grain)
const said = (p, i) => (.25 + hump(p, .2, .14) + .8 * hump(p, .52, .12) + .95 * hump(p, .82, .12)) * (.6 + .4 * rnd(i))
// a path: its classes, its stroke's width in units where it is not the root's 1.5, its data; a circle; a box
const path = (cls, d, w) => `<path class="${cls}"${w ? ` stroke-width="${w}"` : ''} d="${d}"/>`
const circle = (cls, cx, cy, r) => `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${r}"/>`
const box = (cls, x, y, w, h, r = 0) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${r ? ` rx="${r}"` : ''}/>`
// a square, s on a side, as a path's piece (many in one path: a buffer's cells)
const square = (x, y, s) => `M${f(x)} ${f(y)}h${s}v${s}h${-s}z`
// n points evenly from a to b; a line through points; a function y(x) drawn from x0 to x1 in n steps
const at = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1))
const line = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('')
const plot = (y, x0 = L, x1 = R, n = 48) => line(at(x0, x1, n + 1).map(x => [x, y(x)]))
// bars at xs: about the line y, a(x) each way (a peak's, a sound's); from the base up, h(x) tall (a meter's, a
// spectrum's)
const peaks = (xs, a, y = C) => xs.map(x => { const h = Math.max(.5, a(x)); return `M${f(x)} ${f(y - h)}V${f(y + h)}` }).join('')
const cols = (xs, h, base = B) => xs.map(x => `M${f(x)} ${base}V${f(base - Math.max(.5, h(x)))}`).join('')
// dots (a path of points, drawn round as wide as its stroke); pills from a to b at y, their round ends inside
const dots = pts => pts.map(([x, y]) => `M${f(x)} ${f(y)}h0`).join('')
const pills = (spans, r) => spans.map(([a, b, y]) => `M${f(a + r)} ${f(y)}H${f(b - r)}`).join('')
// a point at an angle (degrees, 0 up, clockwise) r from cx, cy; an arc from a0 to a1 that way
const polar = (cx, cy, r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)]
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = polar(cx, cy, r, a0), [x1, y1] = polar(cx, cy, r, a1); return `M${f(x0)} ${f(y0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}` }
// a ring, as a path (two halves: an arc that ends where it begins draws nothing)
const ring = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0z`
// a shape filled under a curve, from x0 to x1, down to the base
const under = (y, x0, x1, base = B, n = 48) => `${plot(y, x0, x1, n)}V${base}H${f(x0)}Z`
// a frequency response over the audible range, 20 Hz to 20 kHz, log, across x0…x1: dB(hz) to y(dB); the points
// past the field's top or foot left out, so a curve that falls away ends at the field's edge
const audible = (x0, x1) => x => 20 * 1000 ** ((x - x0) / (x1 - x0))
const response = (dB, y, x0 = L, x1 = R, n = 48) => {
  const hz = audible(x0, x1), pts = at(x0, x1, n + 1).map(x => [x, y(dB(hz(x)))])
  return line(pts.filter(([, v]) => v >= T - .5 && v <= B + .5))
}
const log10 = Math.log10, sq = v => v * v
// the weighting curves, as their standards give them: A (IEC 61672-1, Annex E), ITU-R BS.468-4
const A = hz => 20 * log10(sq(12194) * hz ** 4 / ((hz * hz + sq(20.6)) * Math.sqrt((hz * hz + sq(107.7)) * (hz * hz + sq(737.9))) * (hz * hz + sq(12194)))) + 2
const ITU468 = hz => {
  const h1 = -4.737338981378384e-24 * hz ** 6 + 2.043828333606125e-15 * hz ** 4 - 1.363894795463638e-7 * hz * hz + 1
  const h2 = 1.306612257412824e-19 * hz ** 5 - 2.118150887518656e-11 * hz ** 3 + 5.559488023498642e-4 * hz
  return 18.2 + 20 * log10(1.246332637532143e-4 * hz / Math.hypot(h1, h2))
}
// a complex number's size, |re + j im|; a filter's response in dB from |H|²
const mag2 = (re, im) => re * re + im * im
const dB2 = h2 => 10 * log10(h2)
// a hit's envelope: struck at once, dying away (a beat's, a reverb's tail)
const decay = (x, x0, tau) => x < x0 ? 0 : Math.exp(-(x - x0) / tau)

const pictures = {
  // CODECS
  // the blocks a sound was packed into, and the sound drawn out of them: encode's, the other way, the sound the
  // one in the ink here (the owner, 1 Dec: "decode icon must be on par with encode, now it's a bit strange"; a file
  // and bars beside it till then, a drawing of another make)
  decode: {
    viewBox: VB,
    svg: [[6, 12.67, 2.5], [12.67, 19.33, 1.5], [19.33, 26, 3]].map(([a, b, w]) => box('fl sf', (a + b) / 2 - w / 2, 7, w, 6, .5)).join('')
      + path('br rn', peaks(at(7, 25, 8), x => 3.6 * said((x - 7) / 18, x * 5), 21), 1.5)
  },
  // a sound cut into frames, each packed into a block much smaller than it
  encode: {
    viewBox: VB,
    svg: path('br sf rn', peaks(at(7, 25, 8), x => 3.6 * said((x - 7) / 18, x * 5), 11), 1.5)
      + [[6, 12.67, 2.5], [12.67, 19.33, 1.5], [19.33, 26, 3]].map(([a, b, w]) => box('fl', (a + b) / 2 - w / 2, 19, w, 6, .5)).join('')
  },
  // notes on a roll: a chord, then a melody, over the bar line
  midi: {
    viewBox: VB,
    svg: path('hl sf', 'M16 6V26', 1.25)
      + path('br rn', pills([[6, 14, 22], [6, 14, 14], [18, 22, 18], [22, 26, 10]], 1.25), 2.5)
  },
  // a buffer's bytes, its first, the signature that says what it holds, read under a lens
  'audio-type': {
    viewBox: VB,
    svg: (() => {
      const cells = []
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) cells.push([7 + 5 * c, 7 + 5 * r, !r && c < 2])
      return path('fl sf', cells.filter(([, , sig]) => !sig).map(([x, y]) => square(x, y, 3)).join('')) + path('fl cy', cells.filter(([, , sig]) => sig).map(([x, y]) => square(x, y, 3)).join(''))
        + path('hl', ring(11.5, 11.5, 5.75)) + path('br rn', 'M15.75 15.75L24 24', 2.5)
    })()
  },
  // the samples of two channels taken turn about (interleaved), each led to its place in its own channel's run (planar):
  // left, right, left, right becomes all the left, then all the right
  'pcm-convert': {
    viewBox: VB,
    svg: (() => {
      const c = i => 8 + 5.33 * i, to = i => (i % 2) * 2 + (i >> 1), cells = (is, y) => is.map(i => square(c(i) - 1.75, y, 3.5)).join('')
      const ln = ch => [0, 1].map(k => 2 * k + ch).map(i => `M${f(c(i))} 11.5L${f(c(to(i)))} 20.5`).join('')
      return path('hl sf', ln(1), 1.25) + path('hl', ln(0), 1.25)
        + path('fl', cells([0, 2], 6.5) + cells([0, 1], 22)) + path('fl sf', cells([1, 3], 6.5) + cells([2, 3], 22))
    })()
  },

  // ANALYSIS
  // a song's loudness moment by moment, against the level it is to stand at
  loudness: {
    viewBox: VB,
    svg: (() => {
      const song = [.45, .75, .55, .9, 1, .7, .5]
      return path('br', cols(at(7, 25, 7), x => 17 * song[Math.round((x - 7) / 3)]), 2) + path('hl cy', 'M6 11.5H26')
    })()
  },
  // a sweep, a tone rising from low to high (its stripes narrowing), and what came back of it: the response
  measure: {
    viewBox: VB,
    svg: (() => {
      let d = '', x = L, on = true
      while (x < R - .5) { const w = Math.max(1, 3.6 * Math.exp(-Math.log(3.6) * (x - L) / 20)), e = Math.min(w, R - x); if (on) d += `M${f(x)} 7h${f(e)}V25h${f(-e)}z`; x += w; on = !on }
      const b = (x, c, w) => Math.exp(-(((x - c) / w) ** 2))
      const resp = x => .8 * b(x, 12, 1.8) - .7 * b(x, 15.5, 1.6) + .6 * b(x, 19, 1.8) - 5 * Math.max(0, (10 - x) / 3.5) ** 1.6 - 5 * Math.max(0, (x - 21.5) / 3.5) ** 1.6
      return path('fl sf', d) + path('hl cy', line(at(L, R, 61).map(x => [x, 12 - 1.6 * resp(x)]).filter(([, v]) => v <= B)), 1.75)
    })()
  },
  // a spectrum, and where its centre of mass stands: its centroid
  spectral: {
    viewBox: VB,
    svg: (() => {
      const S = p => (.1 + .95 * hump(p, .16, .1) + .6 * hump(p, .36, .08) + .4 * hump(p, .56, .07) + .2 * hump(p, .76, .07)) * (1 - .35 * p)
      const xs = at(L, R, 81), p = x => (x - L) / (R - L), most = Math.max(...xs.map(x => S(p(x))))
      const y = x => B - 17 * S(p(x)) / most, centroid = xs.reduce((s, x) => s + x * S(p(x)), 0) / xs.reduce((s, x) => s + S(p(x)), 0)
      return path('fl sf', under(y, L, R)) + path('hl', plot(y)) + path('hl cy', `M${f(centroid)} 6V26`, 1.75)
    })()
  },
  // a voice's wave, and the span it repeats in: its period, the pitch's
  pitch: {
    viewBox: VB,
    svg: (() => {
      const P = 11, w = x => { const a = 2 * Math.PI * (x - L) / P; return Math.sin(a) + .55 * Math.sin(2 * a + .9) }
      const xs = at(L, R, 401), top = Math.max(...xs.map(w)), low = Math.min(...xs.map(w)), y = x => 13.5 + 12 * (top - w(x)) / (top - low)
      const crest = xs.find(x => x > L + 1 && w(x) >= w(x - .05) && w(x) > w(x + .05) && w(x) > .9 * top)
      const [a, b] = [crest, crest + P]
      return path('hl', plot(y)) + path('hl cy', `M${f(a)} 6.5V10.5M${f(a)} 8.5H${f(b)}M${f(b)} 6.5V10.5`, 1.5)
    })()
  },
  // a beat's hits, each struck and dying away, and over them the beats found
  beat: {
    viewBox: VB,
    svg: (() => {
      const on = [6.5, 13.25, 20], loud = [1, .6, .8]
      return path('fl', on.map((x0, k) => `M${x0} ${B}${plot(x => B - 13 * loud[k] * decay(x, x0, 1.8), x0, x0 + 5.5, 16).replace('M', 'L')}V${B}Z`).join(''))
        + path('br cy rn', dots(on.map(x => [x + .75, 7.5])), 2.5)
    })()
  },
  // the twelve pitch classes round a circle, a chord's three joined, its root found
  mir: {
    viewBox: VB,
    svg: (() => {
      const p = k => polar(16, 16, 9.5, k * 30), chord = [0, 4, 7]
      return path('hl', line(chord.map(p)) + 'Z', 1.25) + path('br sf rn', dots([...Array(12).keys()].filter(k => !chord.includes(k)).map(p)), 2.25)
        + path('br rn', dots(chord.slice(1).map(p)), 3) + path('br cy rn', dots([p(0)]), 3.5)
    })()
  },
  // a bank of hearing's filters, as the ear's: on a linear scale of frequency each wider than the one before
  // (triangles a mel apart, 0 to 8 kHz)
  auditory: {
    viewBox: VB,
    svg: (() => {
      const mel = hz => 2595 * log10(1 + hz / 700), hz = m => 700 * (10 ** (m / 2595) - 1), n = 4
      const xs = Array.from({ length: n + 2 }, (_, i) => L + (R - L) * hz(mel(8000) * i / (n + 1)) / 8000)
      const tri = i => `M${f(xs[i])} 25L${f(xs[i + 1])} 7.5L${f(xs[i + 2])} 25`
      return path('hl sf', 'M6 25H26' + [1, 3].map(tri).join('')) + path('hl', [0, 2].map(tri).join(''))
    })()
  },
  // the weightings that set a meter to the ear: ITU-R 468, its peak at 6.3 kHz, over the A curve
  weighting: {
    viewBox: VB,
    svg: (() => {
      const y = v => 7.5 + (13 - v) * 18 / 50
      return path('hl sf', response(A, y)) + path('hl', response(ITU468, y), 1.75)
    })()
  },

  // EFFECTS
  // a resonant low-pass, a ladder's: flat, a peak at the cutoff, then falling away
  filter: {
    viewBox: VB,
    svg: (() => {
      const r = .7, w = x => .1 * 60 ** ((x - L) / (R - L))
      const H2 = w => { const re2 = 1 - w * w, im2 = 2 * w, re4 = re2 * re2 - im2 * im2 + 4 * r, im4 = 2 * re2 * im2; return sq(1 + 4 * r) / mag2(re4, im4) }
      const y = x => 13.5 - .5 * dB2(H2(w(x))), xs = at(L, R, 81), top = xs.reduce((m, x) => y(x) < y(m) ? x : m)
      return path('hl', line(xs.map(x => [x, y(x)]).filter(([, v]) => v <= B + .5)), 1.75) + path('br cy rn', dots([[top, y(top)]]), 3.5)
    })()
  },
  // an equalizer's curve about the flat line: the lows raised by a shelf, a cut in the middle, a lift at the top; a
  // point a band, the one set
  eq: {
    viewBox: VB,
    svg: (() => {
      const shelf = (f0, g) => hz => { const A = 10 ** (g / 40), w = hz / f0, q = Math.SQRT1_2, k = w * Math.sqrt(A) / q; return dB2(A * A * mag2(A - w * w, k) / mag2(1 - A * w * w, k)) }
      const bell = (f0, g, q) => hz => { const A = 10 ** (g / 40), w = hz / f0, d = 1 - w * w; return dB2(mag2(d, w * A / q) / mag2(d, w / (A * q))) }
      const bands = [shelf(110, 6), bell(900, -8, 1.1), bell(5500, 5, 1.3)], centres = [110, 900, 5500]
      const dB = hz => bands.reduce((s, b) => s + b(hz), 0), y = v => C - .95 * v, x = hz => L + (R - L) * Math.log(hz / 20) / Math.log(1000)
      const pts = centres.map(hz => [x(hz), y(dB(hz))])
      return path('hl sf', `M${L} ${C}H${R}`, 1.25) + path('hl', response(dB, y)) + path('br rn', dots([pts[0], pts[2]]), 3) + path('br cy rn', dots([pts[1]]), 3.5)
    })()
  },
  // a compressor's curve, what comes in against what goes out: one to one up to the threshold, a quarter as steep over
  // it, a soft knee between; the line it would have gone on, dashed
  dynamics: {
    viewBox: VB,
    svg: (() => {
      const t = -24, ratio = 4, knee = 12, out = v => v < t - knee / 2 ? v : v > t + knee / 2 ? t + (v - t) / ratio : v + (1 / ratio - 1) * sq(v - t + knee / 2) / (2 * knee)
      const x = v => 26 + 20 * v / 60, y = v => 6 - 20 * v / 60
      return path('hl sf', 'M6 6V26H26', 1.25) + path('hl sf ds', `M${f(x(t))} ${f(y(t))}L26 6`, 1.25)
        + path('hl', line(at(-60, 0, 41).map(v => [x(v), y(out(v))])), 1.75) + path('br cy rn', dots([[x(t), y(out(t))]]), 3.5)
    })()
  },
  // an effects pedal: its two knobs, its lamp lit, its switch
  effect: {
    viewBox: VB,
    svg: box('hl', 7.75, 6.75, 16.5, 18.5, 2)
      + path('hl', ring(12.5, 11.25, 2) + ring(19.5, 11.25, 2), 1.25) + path('br cy rn', dots([[16, 16]]), 2) + circle('fl', 16, 20.75, 2.25)
  },
  // a sine driven into a saturator, its crests rounded off: what goes in, soft, and what comes out
  saturate: {
    viewBox: VB,
    svg: (() => {
      const a = x => Math.sin(2 * Math.PI * (x - L) / 20)
      return path('hl sf', plot(x => C - 9 * a(x))) + path('hl', plot(x => C - 5.5 * Math.tanh(2.6 * a(x)), L, R, 60), 1.75)
    })()
  },
  // a guitar amplifier, a half stack: the head and its lamp, on the cabinet of four speakers
  amp: {
    viewBox: VB,
    svg: box('hl', 6.75, 6.75, 18.5, 4.5, 1) + path('br cy rn', dots([[22.25, 9]]), 1.75)
      + box('hl', 6.75, 13, 18.5, 12.25, 1) + path('hl', [[12.25, 16.4], [19.75, 16.4], [12.25, 21.85], [19.75, 21.85]].map(([x, y]) => ring(x, y, 2)).join(''), 1.25)
  },
  // a room's answer to a clap: the sound straight, its first reflections, then the tail dying away
  reverb: {
    viewBox: VB,
    svg: (() => {
      const early = [[9.5, 11.5], [12, 8], [14.5, 9.5]]
      return path('br', `M7 25.5V7${early.map(([x, h]) => `M${x} 25.5V${25.5 - h}`).join('')}`, 1.5)
        + path('fl sf', under(x => 25.5 - 8 * decay(x, 16.5, 3.4), 16.5, 26, 25.5, 30))
    })()
  },
  // a listener seen from above between two speakers, the stereo triangle, and a sound set between the speakers: where
  // the listener hears it
  spatial: {
    viewBox: VB,
    svg: path('hl sf', 'M13.75 19.5L9.5 13.5M18.25 19.5L22.5 13.5', 1.25) + box('hl', 6.75, 6.75, 5.5, 6.5, 1) + box('hl', 19.75, 6.75, 5.5, 6.5, 1)
      + path('fl', ring(9.5, 10, 1.25) + ring(22.5, 10, 1.25)) + path('hl', ring(16, 22.25, 2.75) + 'M14.75 19.75L16 18L17.25 19.75') + path('br cy rn', dots([[16, 10]]), 3)
  },

  // REPAIR
  // a voice in its noise: the hiss thick at the left, thinning out to nothing
  denoise: {
    viewBox: VB,
    svg: (() => {
      let hiss = ''
      for (let y = 7; y <= 25; y += 3) for (let x = 6.5; x < R; x += 3) { const i = x * 31 + y * 7, p = (x - L) / 20; if (rnd(i) < .7 * (1 - p) ** 1.4) hiss += `M${f(x + .6 * (rnd(i + 7) - .5))} ${f(y + .6 * (rnd(i + 13) - .5))}h0` }
      return path('br sf rn', hiss, 1.5) + path('br rn', peaks(at(7.5, 24.5, 7), x => 8 * said((x - 7.5) / 17, x)), 1.5)
    })()
  },
  // a spectrum with a howl in it, the one narrow peak feedback makes, and under it the notch set to that frequency
  defeedback: {
    viewBox: VB,
    svg: (() => {
      const at0 = 18, spike = x => Math.exp(-sq((x - at0) / .7))
      return path('hl', plot(x => 14 + 1.2 * Math.sin(x * .7) * Math.sin(x * .23 + 1) + (x - L) * .05 - 8 * spike(x), L, R, 100))
        + path('hl cy', plot(x => 21 + 4.5 * Math.exp(-sq((x - at0) / .9)), L, R, 100), 1.5)
    })()
  },
  // a song with its voice at its centre, between the sides: the voice, what is kept or taken out
  vocals: {
    viewBox: VB,
    svg: (() => {
      let band = '', voice = ''
      for (const x of at(6.75, 25.25, 7)) {
        const p = (x - 6.75) / 18.5, v = 4.5 * (.25 + hump(p, .2, .18) + .9 * hump(p, .55, .16) + hump(p, .88, .14)) * (.75 + .25 * rnd(x)), a = 1.5 + 2 * rnd(x * 7)
        band += `M${f(x)} ${f(C - v - 1.75 - a)}V${f(C - v - 1.75)}M${f(x)} ${f(C + v + 1.75)}V${f(C + v + 1.75 + a)}`, voice += `M${f(x)} ${f(C - v)}V${f(C + v)}`
      }
      return path('br', band, 1.5) + path('br cy', voice, 1.5)
    })()
  },
  // a rough take through a chain of stages, each set by what was measured, and out even
  chain: {
    viewBox: VB,
    svg: path('br sf rn', peaks(at(7.5, 24.5, 7), x => [1, 3, 1.5, 3.25, .75, 2.5, 1.25][Math.round((x - 7.5) / 17 * 6)], 9), 1.5)
      + path('hl', 'M6 16H26') + [7.5, 14.25, 21].map(x => box('hl dkf', x, 14, 3.5, 4, .75)).join('')
      + path('br rn', peaks(at(7.5, 24.5, 7), () => 1.75, 23.5), 1.5)
  },

  // TIME & PITCH
  // a phrase, and the same phrase drawn out longer at the same pitch
  stretch: {
    viewBox: VB,
    svg: (() => {
      const shape = p => 3.2 * (.3 + hump(p, .15, .14) + .7 * hump(p, .5, .14) + .9 * hump(p, .85, .12))
      return path('br sf rn', peaks(at(7, 14.5, 4), x => shape((x - 7) / 7.5), 10.5), 1.5)
        + path('br rn', peaks(at(7, 25, 8), x => 1.05 * shape((x - 7) / 18), 21.5), 1.5)
    })()
  },
  // a wave, and the same wave raised a fifth: three cycles where it had two, in the same time
  shift: {
    viewBox: VB,
    svg: path('hl sf', plot(x => 11 - 3.5 * Math.sin(2 * Math.PI * 2 * (x - L) / 20)))
      + path('hl', plot(x => 22 - 3.5 * Math.sin(2 * Math.PI * 3 * (x - L) / 20), L, R, 60), 1.75)
  },
  // a sung line wavering about its notes, and the same set on them: the pitch corrected
  tune: {
    viewBox: VB,
    svg: (() => {
      const notes = [[6, 12.5, 22], [12.5, 19.5, 15], [19.5, 26, 9]], off = [1.6, -1.4, 1.5]
      const sung = x => { const k = notes.findIndex(([, b]) => x <= b), [a, , y] = notes[k], t = Math.min(1, (x - a) / 2.5), prev = k ? notes[k - 1][2] + off[k - 1] : y + off[k]; return prev + (y + off[k] - prev) * t * t * (3 - 2 * t) + .9 * Math.sin((x - a) * 1.8) * Math.min(1, (x - a) / 4) }
      const snapped = x => { const k = notes.findIndex(([, b]) => x <= b), [a, , y] = notes[k], t = Math.min(1, (x - a) / 1.2), prev = k ? notes[k - 1][2] : y; return prev + (y - prev) * t * t * (3 - 2 * t) }
      return path('hl sf', plot(sung, L, R, 100)) + path('hl cy', plot(snapped, L, R, 80), 1.75)
    })()
  },
  // a sound, a caret held on it, and the moment under the caret heard
  scrub: {
    viewBox: VB,
    svg: (() => {
      const xs = at(7, 25, 8), a = x => 7.5 * said((x - 7) / 18, x * 11), near = x => Math.abs(x - 17.5) < 3
      return path('br sf rn', peaks(xs.filter(x => !near(x)), a, 17), 1.5) + path('br rn', peaks(xs.filter(near), a, 17), 1.5)
        + path('hl cy', 'M17.5 9V26', 1.5) + path('br cy rn', dots([[17.5, 7.25]]), 3.25)
    })()
  },
  // a sound's partials followed frame by frame: a peak picked in each, the tracks they make, born and dying
  sinusoidal: {
    viewBox: VB,
    svg: (() => {
      const g = x => { const t = Math.min(1, Math.max(0, (x - 12) / 10)); return .95 + .2 * t * t * (3 - 2 * t) }, spans = [[6.5, 25.5], [6.5, 22.5], [10.5, 25.5]]
      const tracks = spans.map(([a, b], k) => at(a, b, Math.round((b - a) / 4) + 1).map(x => [x, 25 - 5.5 * (k + 1) * g(x)]))
      return path('hl sf', tracks.map(line).join(''), 1.25) + path('br rn', tracks.map(dots).join(''), 2.25)
    })()
  },

  // SYNTHESIS
  // a note made: a tone under its envelope, struck, falling to where it is held, let go
  synth: {
    viewBox: VB,
    svg: (() => {
      const env = x => x < 10 ? (x - 6) / 4 : x < 13 ? 1 - .4 * (x - 10) / 3 : x < 20 ? .6 : .6 * Math.exp(-(x - 20) / 2.2)
      return path('br rn', peaks(at(7.5, 25, 8), x => 7 * Math.max(0, env(x)), 18), 1.5) + path('hl cy', plot(x => 18 - 7 * Math.max(0, env(x)) - 2.5, 6, 26, 60), 1.5)
    })()
  },
  // a voice made as a body makes it: the glottis's pulses into the vocal tract, a tube of sections as wide as
  // the vowel a holds them (Kelly-Lochbaum, @audio/voice-tract's area function)
  voice: {
    viewBox: VB,
    svg: (() => {
      const area = [.6, .4, .5, 1.3, 2.6, 3.2], h = area.map(a => 8 * Math.sqrt(a / 3.2)), x0 = 13, w = (R - x0) / area.length
      const edge = s => h.flatMap((v, i) => [[x0 + i * w, C + s * v], [x0 + (i + 1) * w, C + s * v]]), side = s => line(edge(s))
      const P = 3.4, pulse = x => { const t = ((x - L) % P) / P; return t < .5 ? (1 - Math.cos(Math.PI * t / .5)) / 2 : t < .65 ? Math.cos(Math.PI / 2 * (t - .5) / .15) : 0 }
      return path('fl sf', line([...edge(-1), ...edge(1).reverse()]) + 'Z') + path('hl', side(-1) + side(1), 1.25) + path('hl cy', plot(x => 18.5 - 5 * pulse(x), 6, 12.8, 60), 1.5)
    })()
  },

  // NEURAL
  // a small network: a sound's frames in at its left, a layer between, the answer out at its right, the one it gives lit
  neural: {
    viewBox: VB,
    svg: (() => {
      const ins = at(9, 23, 3).map(y => [8, y]), mid = at(8, 24, 3).map(y => [16, y]), out = at(12, 20, 2).map(y => [24, y])
      const links = (a, b) => a.flatMap(p => b.map(q => `M${p[0]} ${f(p[1])}L${q[0]} ${f(q[1])}`)).join('')
      return path('hl sf', links(ins, mid) + links(mid, out), 1.25) + path('br rn', dots([...ins, ...mid, out[1]]), 3) + path('br rn cy', dots([out[0]]), 3)
    })()
  },

  // RENDER
  // a sound written as lines of text, wrapping as words do, with a caret in it: played up to it
  wavearea: {
    viewBox: VB,
    svg: (() => {
      const row = (y, a, b, i) => at(a, b, Math.round((b - a) / 2.5) + 1).map(x => ({ x, y, h: Math.max(.5, 3.5 * (.3 + .7 * rnd(x * 3 + i)) * (.55 + .45 * Math.sin(x * .6 + i))) }))
      const caret = 16.75, all = [...row(11, 6.75, 25.25, 1), ...row(21, 6.75, 21.75, 2)].filter(b => b.y < 21 || Math.abs(b.x - caret) > 1), played = b => b.y < 21 || b.x < caret
      const draw = bs => bs.map(({ x, y, h }) => `M${f(x)} ${f(y - h)}V${f(y + h)}`).join('')
      return path('br rn', draw(all.filter(played)), 1.5) + path('br sf rn', draw(all.filter(b => !played(b))), 1.5) + path('hl cy', `M${caret} 16.5V25.5`, 1.5)
    })()
  },
  // a waveform as the renderer draws it: its peaks, every one, and the RMS band within them
  'gl-waveform': {
    viewBox: VB,
    svg: (() => {
      const env = p => .15 + .9 * hump(p, .18, .14) + .7 * hump(p, .55, .12) + hump(p, .84, .1), xs = at(L, R, 41)
      const pk = x => 9 * env((x - L) / 20) * (.65 + .35 * rnd(x * 9)), rms = x => 3 * env((x - L) / 20)
      const band = a => `${line(xs.map(x => [x, C - a(x)]))}${line(xs.slice().reverse().map(x => [x, C + a(x) * .92])).replace('M', 'L')}Z`
      return path('fl sf', band(pk)) + path('fl', band(rms))
    })()
  },
  // a spectrogram drawn sharp: a whistle's glide and its harmonics, each a line one bin thin, over the speckle of noise
  'gl-spectrogram': {
    viewBox: VB,
    svg: (() => {
      let speck = ''
      for (let i = 0; i < 40; i++) { const x = 6.5 + 19 * rnd(i * 3.1), y = 6.5 + 19 * rnd(i * 7.7) ** .7; if (rnd(i * 1.3) < .55) speck += `M${f(x)} ${f(y)}h0` }
      const glide = (x, k) => 25 - k * 5.5 * (1 + .35 * hump((x - 7) / 18, .35, .25) - .15 * hump((x - 7) / 18, .85, .2))
      return path('br sf rn', speck, 1.25) + path('hl', [1, 2, 3].map(k => plot(x => glide(x, k), 7, 25, 36)).join(''))
    })()
  },
  // the typeface whose letters are bars: its own name set in it, a letter a bar, as tall as its value
  wavefont: {
    viewBox: VB,
    svg: (() => {
      const v = [1, .1, .5, .2, .4]
      return v.map((h, i) => box('fl', 6 + 4.3 * i, 25 - Math.max(1.5, 18 * h), 2.75, Math.max(1.5, 18 * h), .5)).join('')
    })()
  },
  // the typeface whose letters are pieces of a line: a chart set as text, a letter a step
  linefont: {
    viewBox: VB,
    svg: (() => {
      const v = [.3, .5, .4, .7, .55, .9, .6, .35]
      return path('hl sf', 'M6 25.5H26', 1.25) + path('hl', line(v.map((y, i) => [6.5 + 19 * i / (v.length - 1), 23.5 - 16 * y])), 1.75)
    })()
  },

  // PLATFORM
  // an audio graph, the API's own: a source through two nodes, to the destination
  'web-audio-api': {
    viewBox: VB,
    svg: (() => {
      const n = { s: [8.5, 16], a: [16, 9.5], b: [16, 22.5], d: [23.5, 16] }, edges = [['s', 'a'], ['s', 'b'], ['a', 'd'], ['b', 'd']]
      return path('hl', edges.map(([a, b]) => `M${n[a]}L${n[b]}`).join(''), 1.25) + ['s', 'a', 'b'].map(k => circle('hl dkf', ...n[k], 2.5)).join('') + circle('fl cy', ...n.d, 2.75)
    })()
  },
  // an AudioBuffer: its channels, each a whole array of its own, one after the other (planar)
  'audio-buffer': {
    viewBox: VB,
    svg: (() => {
      const wave = (y, k) => plot(x => y - 2 * Math.sin((x - 8) * (.9 + .15 * k)) * (.5 + .5 * hump((x - 8) / 16, .3 + .4 * k, .35)), 8.5, 23.5, 40)
      return box('hl sf', 6.5, 7, 19, 8, 1.5) + box('hl sf', 6.5, 17, 19, 8, 1.5) + path('hl', wave(11, 0) + wave(21, 1))
    })()
  },
  // a microphone taking a sound in: recording
  mic: {
    viewBox: VB,
    svg: box('hl', 11.25, 6.75, 7.5, 11.75, 3.75) + path('hl', 'M7.5 15A7.5 7.5 0 0 0 22.5 15M15 22.5V25.25M11 25.25H19') + path('br rd rn', dots([[24.5, 7.75]]), 3.5)
  },
  // a loudspeaker giving out its sound
  speaker: {
    viewBox: VB,
    svg: path('hl', 'M6.75 13H10V19H6.75ZM10 13L15 8.5V23.5L10 19') + path('hl cy', arc(15, 16, 4.5, 45, 135) + arc(15, 16, 8.5, 45, 135), 1.5)
  },

  // BUILD
  // a processor written in code, built into a plugin: its panel and its knobs
  plugin: {
    viewBox: VB,
    svg: path('br sf rn', pills([[6, 11.5, 9.5], [7.5, 12, 13.5], [7.5, 10.5, 17.5], [6, 9.5, 21.5]], .75), 1.5)
      + box('hl', 14.75, 6.75, 11.5, 18.5, 1.5) + path('hl', ring(20.5, 13.5, 3) + `M20.5 13.5L${polar(20.5, 13.5, 3, -40).map(f).join(' ')}`, 1.5)
      + path('fl sf', square(17, 20, 2.5)) + path('fl cy', square(21.5, 20, 2.5))
  },
  // a sound measured against the bounds it must keep: its peak, found, under the line it may not pass
  assert: {
    viewBox: VB,
    svg: (() => {
      const xs = at(8, 24, 7), a = x => 7 * said((x - 8) / 16, x * 2), most = Math.max(...xs.map(a)), h = x => 7.5 * a(x) / most, top = xs.reduce((m, x) => a(x) > a(m) ? x : m)
      return path('hl', 'M6 6.75H26', 1.25) + path('hl sf ds', 'M6 25.25H26', 1.25) + path('br sf rn', peaks(xs.filter(x => x !== top), h, 16.5), 1.5) + path('br cy rn', peaks([top], h, 16.5), 1.5)
    })()
  },
  // a tool's output laid over the reference (a null test), and what is left when one is taken from the other: nothing
  test: {
    viewBox: VB,
    svg: (() => {
      const w = x => 12.5 - 4.5 * Math.sin((x - L) * .62) * (.55 + .45 * Math.sin((x - L) * .14 + .4))
      return path('hl sf', plot(w, 7.5, 24.5), 3.5) + path('hl', plot(w, 7.5, 24.5), 1.25) + path('hl cy', 'M6.75 23H25.25', 1.75)
    })()
  },

  // DSP
  // a filter as it is designed, on the plane of z: the unit circle, its poles (crosses) and its zeros (a ring, at -1,
  // all three); a third-order Butterworth low-pass cut at a quarter of the rate, by the bilinear transform
  'digital-filter': {
    viewBox: VB,
    svg: (() => {
      const r = 9, n = 3, wc = 2 * Math.tan(Math.PI * .25), poles = []
      for (let k = 0; k < n; k++) {
        const th = Math.PI / 2 + (2 * k + 1) * Math.PI / (2 * n), sr = wc * Math.cos(th) / 2, si = wc * Math.sin(th) / 2, dn = mag2(1 - sr, si)
        poles.push([((1 + sr) * (1 - sr) - si * si) / dn, 2 * si / dn])
      }
      const x = re => 16 + r * re, y = im => C - r * im
      return path('hl sf', ring(16, C, r) + `M7 ${C}H25`, 1.25)
        + path('hl', poles.map(([re, im]) => `M${f(x(re) - 1.2)} ${f(y(im) - 1.2)}l2.4 2.4m0 -2.4l-2.4 2.4`).join(''), 1.25) + path('hl dkf', ring(x(-1), C, 1.5), 1.25)
    })()
  },
  // a wave, and what it is made of: the square's odd harmonics, a third and a fifth as strong as the first
  'fourier-transform': {
    viewBox: VB,
    svg: (() => {
      const sq3 = x => { const a = 2 * Math.PI * (x - L) / 9.5; return Math.sin(a) + Math.sin(3 * a) / 3 + Math.sin(5 * a) / 5 }
      return path('hl', plot(x => C - 5.5 * sq3(x), L, 15.5, 60), 1.25)
        + path('br cy', [[19, 1], [22, 1 / 3], [25, 1 / 5]].map(([x, a]) => `M${x} 25V${f(25 - 18 * a)}`).join(''), 1.75)
    })()
  },
  // windows on one frame: the triangle, Blackman's, and Hann's, the one most used
  'window-function': {
    viewBox: VB,
    svg: (() => {
      const y = w => x => { const n = (x - L) / 20; return 24.5 - 17 * w(n) }, c = n => Math.cos(2 * Math.PI * n)
      const tri = n => 1 - Math.abs(2 * n - 1), black = n => .42 - .5 * c(n) + .08 * Math.cos(4 * Math.PI * n), hann = n => .5 - .5 * c(n)
      return path('hl sf', [tri, black].map(w => plot(y(w), L, R, 40)).join(''), 1.25) + path('hl', plot(y(hann), L, R, 40), 1.75)
    })()
  },
  // the periodic functions, one period each, phase 0 to 1: sine, triangle, sawtooth, square
  'periodic-function': {
    viewBox: VB,
    svg: (() => {
      const w = 8, at0 = [[6.5, 10.5], [17.5, 10.5], [6.5, 21.5], [17.5, 21.5]], a = 3.5
      const sine = ([x0, y0]) => plot(x => y0 - a * Math.sin(2 * Math.PI * (x - x0) / w), x0, x0 + w, 24)
      const tri = ([x0, y0]) => `M${x0} ${y0}L${x0 + w / 4} ${y0 - a}L${x0 + 3 * w / 4} ${y0 + a}L${x0 + w} ${y0}`
      const saw = ([x0, y0]) => `M${x0} ${y0 + a}L${x0 + w} ${y0 - a}V${y0 + a}`
      const square = ([x0, y0]) => `M${x0} ${y0 - a}H${x0 + w / 2}V${y0 + a}H${x0 + w}`
      return path('hl', [sine, tri, saw, square].map((s, k) => s(at0[k])).join(''), 1.25)
    })()
  },
  // a spectrum weighted as the ear hears it, a band a bar over 20 Hz to 20 kHz: each band's magnitude (soft) times
  // its A weight, what is kept of it (the ink), the weight itself the curve over them (the package's a(f), a linear
  // gain, 1 at 1 kHz and 1.16 at its peak near 2.5 kHz, drawn to that peak)
  'a-weighting': {
    viewBox: VB,
    svg: (() => {
      const hz = audible(L, R), a = v => 10 ** (A(v) / 20), most = a(2500), xs = at(7, 25, 7), m = x => .85 + .15 * rnd(x * 3)
      return path('br sf', cols(xs, x => 17 * m(x), 25.5), 2) + path('br', cols(xs, x => 17 * m(x) * a(hz(x)) / most, 25.5), 2)
        + path('hl cy', plot(x => 25.5 - 17 * a(hz(x)) / most, L, R, 48), 1.5)
    })()
  },
  // short-time Fourier: frame after frame, a spectrum each, stacked back in time
  stft: {
    viewBox: VB,
    svg: (() => {
      const n = 3, wd = 14, S = (p, k) => .06 + .9 * hump(p, .2 + .03 * k, .09) * (1 - .15 * k) + .55 * hump(p, .55 + .05 * k, .09) * (.7 + .15 * k)
      let out = ''
      for (let k = n - 1; k >= 0; k--) {
        const x0 = 6 + 3 * k, y0 = 25.5 - 6 * k, curve = plot(x => y0 - 7 * S((x - x0) / wd, k), x0, x0 + wd, 36)
        out += path('fl dk', `${curve}V${y0}H${x0}Z`) + path(k ? 'hl sf' : 'hl', curve, k ? 1.5 : 1.75)
      }
      return out
    })()
  },
  // Hann windows a half apart, overlapping, and their sum: flat, the overlap's check
  window: {
    viewBox: VB,
    svg: (() => {
      const n = 10, hop = 5, han = c => x => 25 - 11 * sq(Math.cos(Math.PI * (x - c) / n)), cs = [6, 11, 16, 21, 26]
      return path('hl', cs.map(c => plot(han(c), Math.max(L, c - hop), Math.min(R, c + hop), 16)).join(''), 1.25) + path('hl cy', `M${L} 10H${R}`, 1.75)
    })()
  },
  // a wave sampled close, then at half the rate: the samples taken again, further apart
  resample: {
    viewBox: VB,
    svg: (() => {
      const y = x => C - 7.5 * Math.sin(2 * Math.PI * (x - L) / 20)
      return path('hl sf', plot(y), 1.5) + path('br rn', dots(at(6.5, 15.5, 5).map(x => [x, y(x)])), 2.75) + path('br cy rn', dots(at(17.5, 25.5, 3).map(x => [x, y(x)])), 3.25)
    })()
  },
  // keys of the piano, F to C, the sharps in the ink over them, and A, the pitch a tuning starts from, found
  note: {
    viewBox: VB,
    svg: (() => {
      const w = 4, x0 = 6
      return [0, 1, 2, 3, 4].map(i => box(i === 2 ? 'fl cy' : 'fl sf', x0 + i * w + .5, 7, w - 1, 18, .5)).join('')
        + [0, 1, 2].map(i => box('fl', x0 + (i + 1) * w - 1.25, 7, 2.5, 10.5, .25)).join('')
    })()
  }
}

export default { name: 'mod', pictures }

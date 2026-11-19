// The set "silhouette": each tool a device (or a medium) drawn as Neubau's NeubauSet posters draw theirs (test and
// audio equipment, media, rulers; sent by the owner 16 Nov): one flat silhouette in the sheet's ink, its true outline;
// knocked out of it in the sheet's colour, hairlines (a scale, a row of ticks, a seam) and a few solid blocks (a label,
// a key, a display). Front or top view, no shadow, no outline round it.
// One common scale: a unit is the same length in every picture, each picture's box its own size; `size` is how many
// tracks of the sheet it takes ('s' one, 'm' two, 'l' three, 'xl' four; a track half a column of the home's four, 60
// units), by how much there is to the tool. No words: lettering is greeked (short bars); signs the same in every
// language (a wave, a triangle) where a device has them. The cyan once at most, on what the tool sets or reads; red on
// the recorder's key alone. What could move has a class of its own (needle, reel, rod, platter, dial, fader, hand).
const n = v => Math.round(v * 10) / 10
const rad = a => a * Math.PI / 180
// a point at radius r, angle a in degrees clockwise from 12 o'clock
const at = (cx, cy, r, a) => [n(cx + r * Math.sin(rad(a))), n(cy - r * Math.cos(rad(a)))]
const M = (x, y) => `M${n(x)} ${n(y)}`
const line = (x1, y1, x2, y2) => `${M(x1, y1)}L${n(x2)} ${n(y2)}`
const ray = (cx, cy, r0, r1, a) => { const [x0, y0] = at(cx, cy, r0, a), [x1, y1] = at(cx, cy, r1, a); return `M${x0} ${y0}L${x1} ${y1}` }
const ticks = (cx, cy, r0, r1, a0, a1, k) => Array.from({ length: k }, (_, i) => ray(cx, cy, r0, r1, k > 1 ? a0 + (a1 - a0) * i / (k - 1) : a0)).join('')
const ring = (cx, cy, r0, r1, k, a0 = 0) => Array.from({ length: k }, (_, i) => ray(cx, cy, r0, r1, a0 + 360 * i / k)).join('')
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = at(cx, cy, r, a0), [x1, y1] = at(cx, cy, r, a1); return `M${x0} ${y0}A${n(r)} ${n(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}` }
const sector = (cx, cy, r0, r1, a0, a1) => {
  const [x0, y0] = at(cx, cy, r1, a0), [x1, y1] = at(cx, cy, r1, a1), [x2, y2] = at(cx, cy, r0, a1), [x3, y3] = at(cx, cy, r0, a0), l = a1 - a0 > 180 ? 1 : 0
  return `M${x0} ${y0}A${n(r1)} ${n(r1)} 0 ${l} 1 ${x1} ${y1}L${x2} ${y2}A${n(r0)} ${n(r0)} 0 ${l} 0 ${x3} ${y3}z`
}
// a rectangle or a circle, clockwise; a hole (counter-clockwise) cuts it out of what it lies in
const rect = (x, y, w, h, r = 0, hole = false) => {
  r = Math.min(r, w / 2, h / 2)
  if (!r) return hole ? `${M(x, y)}v${n(h)}h${n(w)}v${n(-h)}z` : `${M(x, y)}h${n(w)}v${n(h)}h${n(-w)}z`
  const a = (dx, dy, s) => `a${n(r)} ${n(r)} 0 0 ${s} ${n(dx)} ${n(dy)}`
  return hole
    ? `${M(x + r, y)}${a(-r, r, 0)}v${n(h - 2 * r)}${a(r, r, 0)}h${n(w - 2 * r)}${a(r, -r, 0)}v${n(2 * r - h)}${a(-r, -r, 0)}z`
    : `${M(x + r, y)}h${n(w - 2 * r)}${a(r, r, 1)}v${n(h - 2 * r)}${a(-r, r, 1)}h${n(2 * r - w)}${a(-r, -r, 1)}v${n(2 * r - h)}${a(r, -r, 1)}z`
}
const circ = (cx, cy, r, hole = false) => `${M(cx - r, cy)}a${n(r)} ${n(r)} 0 1 ${hole ? 0 : 1} ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 ${hole ? 0 : 1} ${n(-2 * r)} 0z`
const poly = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('') + 'z'
const path = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('')
const each = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('')

// lettering greeked: a line of words, each a short bar
const greek = (x, y, w, seed = 1, h = 1) => {
  let s = (seed * 7919) % 233280, d = '', cx = x
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280
  while (cx < x + w - 1) { const len = Math.min(1.4 + rnd() * 5, x + w - cx); d += rect(cx, y, len, h); cx += len + 1.2 }
  return d
}
// figures of seven segments
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '−': 'g' }
const seven = (str, x, y, h) => {
  const w = h * .5, t = h * .12, v = h / 2 - t * 1.5, gap = h * .24
  let d = ''
  for (const ch of str) {
    if (ch === '.') { d += rect(x - gap / 2 - t / 2, y + h - t, t, t); continue }
    const seg = { a: [x + t, y, w - 2 * t, t], b: [x + w - t, y + t, t, v], c: [x + w - t, y + h / 2 + t / 2, t, v], d: [x + t, y + h - t, w - 2 * t, t], e: [x, y + h / 2 + t / 2, t, v], f: [x, y + t, t, v], g: [x + t, y + h / 2 - t / 2, w - 2 * t, t] }
    for (const s of SEG[ch] ?? '') d += rect(...seg[s])
    x += w + gap
  }
  return d
}
// a scale's figures, drawn in hairlines on a grid two wide and three tall, h tall, centred on (x, y)
const FIG = { 0: 'M0 0H2V3H0z', 1: 'M1 0V3M.3 .6L1 0', 2: 'M0 0H2V1.5H0V3H2', 3: 'M0 0H2V3H0M0 1.5H2', 4: 'M0 0V1.5H2M2 0V3', 5: 'M2 0H0V1.5H2V3H0', 6: 'M2 0H0V3H2V1.5H0', 7: 'M0 0H2V3', 8: 'M0 0H2V3H0zM0 1.5H2', 9: 'M2 1.5H0V0H2V3H0', '−': 'M0 1.5H2', '+': 'M0 1.5H2M1 .5V2.5' }
const figs = (str, x, y, h) => {
  const s = h / 3, adv = 2.9 * s, x0 = x - (str.length * adv - .9 * s) / 2, y0 = y - h / 2
  return [...str].map((ch, i) => (FIG[ch] ?? '').replace(/([MLHV])([^MLHVz]*)/g, (_, c, a) => {
    const v = a.trim().split(/[\s,]+/).filter(Boolean).map(Number)
    return c === 'H' ? `H${n(x0 + i * adv + v[0] * s)}` : c === 'V' ? `V${n(y0 + v[0] * s)}` : `${c}${n(x0 + i * adv + v[0] * s)} ${n(y0 + v[1] * s)}`
  })).join('')
}
// signs the same in every language: a wave's, a transport key's
const wave = (k, x, y, w, h) => k === 'sine' ? path(Array.from({ length: 17 }, (_, i) => [x + w * i / 16, y + h / 2 - h / 2 * Math.sin(2 * Math.PI * i / 16)]))
  : k === 'square' ? `${M(x, y + h / 2)}V${n(y)}H${n(x + w / 2)}V${n(y + h)}H${n(x + w)}V${n(y + h / 2)}`
  : k === 'tri' ? path([[x, y + h / 2], [x + w / 4, y], [x + w * 3 / 4, y + h], [x + w, y + h / 2]])
  : path([[x, y + h / 2], [x + w / 2, y], [x + w / 2, y + h], [x + w, y + h / 2]])
const play = (x, y, s, dir = 1) => dir > 0 ? poly([[x, y], [x + s * .86, y + s / 2], [x, y + s]]) : poly([[x + s * .86, y], [x, y + s / 2], [x + s * .86, y + s]])

// a picture: layers of paths, each a class ('' the silhouette's ink); runs of one class are one path
const make = (w, h, size) => {
  let s = '', c = null, d = ''
  const flush = () => { if (d) s += `<path${c ? ` class="${c}"` : ''} d="${d}"/>`; d = '' }
  const p = (cls, ...ds) => { if (cls !== c) { flush(); c = cls } d += ds.join(''); return p }
  p.g = (cls, tf) => { flush(); c = null; s += `<g${cls ? ` class="${cls}"` : ''}${tf ? ` transform="${tf}"` : ''}>`; return p }
  p.end = () => { flush(); c = null; s += '</g>'; return p }
  p.done = () => { flush(); return { viewBox: `0 0 ${w} ${h}`, size, svg: s } }
  return p
}

// parts: a knob ('w' a white cap, its pointer ink; 'b' a black cap ringed in white, its pointer white) with its
// skirt's ticks; a screw; a jack; a BNC socket; an XLR; a DIN; a row of lamps, so many lit
const knob = (p, cx, cy, r, a, kind = 'b', k = 0) => {
  if (k) p('h', ticks(cx, cy, r + 1.3, r + 3, -135, 135, k))
  return kind === 'w' ? p('k', circ(cx, cy, r))('iw', ray(cx, cy, r * .3, r * .82, a)) : p('h', circ(cx, cy, r))('w', ray(cx, cy, r * .2, r * .8, a))
}
const screws = (p, pts, r = 1.8) => p('k', pts.map(([x, y]) => circ(x, y, r)).join(''))('', pts.map(([x, y]) => circ(x, y, r * .5)).join(''))
const jack = (p, cx, cy, r) => p('k', circ(cx, cy, r))('', circ(cx, cy, r * .48))
const bnc = (p, cx, cy, r) => p('k', circ(cx, cy, r), rect(cx - r - 1.6, cy - .8, 1.8, 1.6), rect(cx + r - .2, cy - .8, 1.8, 1.6))('', circ(cx, cy, r * .68))('k', circ(cx, cy, r * .22))
const xlr = (p, cx, cy, r) => p('k', circ(cx, cy, r))('', circ(cx, cy, r * .8))('k', [[-.36, -.2], [.36, -.2], [0, .38]].map(([dx, dy]) => circ(cx + dx * r, cy + dy * r, r * .12)).join(''), rect(cx - r * .12, cy - r * .78, r * .24, r * .16))
const din = (p, cx, cy, r) => p('k', circ(cx, cy, r))('', circ(cx, cy, r * .84))('k', [-90, -45, 0, 45, 90].map(a => circ(...at(cx, cy, r * .5, a), r * .1)).join(''), rect(cx - r * .1, cy + r * .6, r * .2, r * .24))
const lamps = (p, pts, lit, r = .8) => p('k', pts.slice(0, lit).map(([x, y]) => circ(x, y, r)).join(''))('g', pts.slice(lit).map(([x, y]) => circ(x, y, r)).join(''))
const bars = (p, pts, lit, w, h) => p('k', pts.slice(0, lit).map(([x, y]) => rect(x, y, w, h)).join(''))('g', pts.slice(lit).map(([x, y]) => rect(x, y, w, h)).join(''))
const toggle = (p, cx, cy, up = true) => p('k', circ(cx, cy, 2.3))('w', line(cx, cy, cx, cy + (up ? -5.5 : 5.5)))('', circ(cx, cy, .8))

const D = {
  // A bench function generator: the bail's hubs at its sides, its feet; a display, the wave keys, the decades, the
  // frequency dial (its pointer the cyan: the frequency is what the tool sets), amplitude and offset, the outputs
  'tone-generator': () => {
    const p = make(300, 136, 'xl')
    p('', rect(10, 4, 280, 124, 3), circ(10, 66, 10), circ(290, 66, 10), rect(26, 124, 30, 12, 1.5), rect(244, 124, 30, 12, 1.5))
    p('h', circ(10, 66, 6.5), circ(290, 66, 6.5))('k', circ(10, 66, 1.8), circ(290, 66, 1.8))
    // display
    p('k', greek(26, 9.5, 40, 3), rect(26, 15, 90, 31, 2))('', seven('440.00', 33, 21, 19), greek(100, 38, 12, 5, 1.6))
    // wave keys, their lamps
    const W = ['sine', 'square', 'tri', 'saw']
    p('k', W.map((_, i) => rect(26 + i * 22.5, 57, 18, 12, 1.5)).join(''))('ih', W.map((k, i) => wave(k, 30 + i * 22.5, 60, 10, 6)).join(''))
    lamps(p, W.map((_, i) => [35 + i * 22.5, 52.5]), 1, .9)
    // decades: six keys under their lamps
    p('k', greek(26, 75, 34, 7), each(6, i => rect(26 + i * 15.4, 83, 10.5, 6.5, 1)))
    lamps(p, [3, 0, 1, 2, 4, 5].map(i => [31.2 + i * 15.4, 79]), 1, .8)
    // power and the sweep's slide
    p('k', rect(26, 104, 15, 12, 1.5))('ih', line(26, 110, 41, 110))('k', greek(46, 108, 24, 11))
    p('h', line(80, 112, 118, 112), each(10, i => line(80 + i * 4.2, 104.5, 80 + i * 4.2, 106.5)))('k', rect(92, 108, 6, 8, 1))
    // the frequency dial: its scale, its knurled skirt, its cap, the finger's dimple, the cyan pointer
    p('h', arc(172, 66, 51, -150, 150), ticks(172, 66, 47, 50, -150, 150, 51), each(11, i => figs(String(i), ...at(172, 66, 56.5, -150 + i * 30), 3.4)))('w', ticks(172, 66, 45, 50.5, -150, 150, 11))
    p.g('dial')('h', ring(172, 66, 38.5, 41, 72), circ(172, 66, 31))('k', circ(...at(172, 66, 22, 40), 4.2))('cw', ray(172, 66, 31.5, 44.5, 40)).end()
    // amplitude, offset
    p('k', greek(238, 12, 20, 17), greek(268, 12, 16, 19))
    knob(p, 248, 34, 11, -40, 'w', 11); p('ih', circ(248, 34, 7.8))
    knob(p, 276, 34, 6.5, 30, 'w', 9)
    // switches, the outputs under their bracket
    toggle(p, 240, 64, true); toggle(p, 256, 64, false); toggle(p, 272, 64, true)
    p('k', greek(235, 76, 10, 23), greek(251, 76, 10, 29), greek(267, 76, 10, 31))
    p('h', `${M(238, 93)}v-4h48v4`)('k', greek(242, 84, 16, 37), greek(266, 84, 16, 41))
    bnc(p, 250, 106, 6.4); bnc(p, 274, 106, 6.4)
    return p.done()
  },

  // A small mixer, four channels and the master (its cheeks past the panel at both ends): an input, gain, three bands,
  // an aux, the pan, a mute and a fader each, the faders at four levels; two meters, the master faders
  'stem-splitter': () => {
    const p = make(206, 164, 'l')
    p('', rect(0, 0, 9, 164, 3), rect(197, 0, 9, 164, 3), rect(7, 4, 192, 156, 1))
    p('h', rect(2.5, 6, 4, 152, 2), rect(199.5, 6, 4, 152, 2))
    screws(p, [[4.5, 14], [4.5, 150], [201.5, 14], [201.5, 150]], 1.3)
    const lv = [.32, .62, .48, .74]
    for (let i = 0; i < 4; i++) {
      const cx = 28 + i * 30
      xlr(p, cx, 18, 6.4)
      knob(p, cx, 35, 4.8, -60 + i * 25, 'w', 7)
      for (const [j, y] of [49, 61, 73].entries()) knob(p, cx, y, 4, [-30, 20, 60, -70][(i + j) % 4], 'b')
      knob(p, cx, 86, 3.6, 40 - i * 30, 'b')
      knob(p, cx, 98, 3.6, [-45, 45, -20, 20][i], 'w')
      p('k', rect(cx - 5.5, 106, 11, 5, 1))
      const y0 = 118, y1 = 154, fy = y1 - (y1 - y0) * lv[i]
      p('h', line(cx, y0, cx, y1), each(10, j => line(cx - 5, y0 + j * 4, cx - 3, y0 + j * 4)))
      bars(p, Array.from({ length: 8 }, (_, j) => [cx + 6.5, y1 - 2.4 - j * 4.4]), Math.round(lv[i] * 8), 2.4, 2.4)
      p.g('fader')('k', rect(cx - 4.5, fy - 2.8, 9, 5.6, 1))('ih', line(cx - 4.5, fy, cx + 4.5, fy)).end()
      if (i < 3) p('h', line(cx + 15, 10, cx + 15, 154))
    }
    p('h', line(134, 10, 134, 154))
    // master: two sends, the phones, the meters, the control room, its keys, the stereo faders
    knob(p, 146, 18, 4.5, -30, 'w', 7); knob(p, 165, 18, 4.5, 50, 'w', 7); jack(p, 186, 18, 4.2)
    bars(p, Array.from({ length: 16 }, (_, j) => [142, 100 - j * 4.4]), 11, 4.2, 2.8)
    bars(p, Array.from({ length: 16 }, (_, j) => [148, 100 - j * 4.4]), 9, 4.2, 2.8)
    p('k', greek(141, 107, 12, 5))
    knob(p, 176, 48, 9, 70, 'b', 11); p('h', ring(176, 48, 7, 9, 36))
    p('k', each(3, i => rect(161 + i * 11, 66, 8, 5, 1)))
    lamps(p, [[165, 75], [176, 75], [187, 75]], 1, .8)
    p('k', greek(160, 84, 30, 9), greek(160, 90, 22, 15))
    for (const cx of [166, 184]) {
      p('h', line(cx, 104, cx, 154), each(13, j => line(cx - 5, 104 + j * 4.15, cx - 3, 104 + j * 4.15)))
      p.g('fader')('k', rect(cx - 4.5, 117, 9, 5.6, 1))('ih', line(cx - 4.5, 119.8, cx + 4.5, 119.8)).end()
    }
    return p.done()
  },

  // A voice processor: a gooseneck microphone in its collar, a bank of sixteen band faders whose caps draw a sentence's
  // intonation, rising at its end; a screen of syllables, pitch and formant, the keys
  prosody: () => {
    const p = make(212, 146, 'l')
    p('', rect(0, 40, 212, 102, 4), rect(22, 33, 14, 9, 1.5), rect(12, 140, 26, 6, 1.5), rect(174, 140, 26, 6, 1.5))
    // the gooseneck, its rings, its capsule
    const neck = t => { const u = 1 - t; return [u * u * u * 29 + 3 * u * u * t * 29 + 3 * u * t * t * 40 + t * t * t * 62, u * u * u * 35 + 3 * u * u * t * 8 + 3 * u * t * t * 4 + t * t * t * 9] }
    p('neck', path(Array.from({ length: 21 }, (_, i) => neck(i / 20))))
    p('h', each(13, i => { const t = (i + 1) / 15, [x, y] = neck(t), [x2, y2] = neck(t + .01), a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; return line(x - 2.1 * Math.cos(a), y - 2.1 * Math.sin(a), x + 2.1 * Math.cos(a), y + 2.1 * Math.sin(a)) }))
    p.g('', 'rotate(9 62 9)')('', rect(60, 3.5, 22, 11, 5))('k', rect(64, 3.5, 1.6, 11))('h', each(4, i => line(69 + i * 3, 4.5, 69 + i * 3, 13.5))).end()
    p('h', line(22, 42, 36, 42))
    // gain, the talk key, the output
    knob(p, 29, 62, 6, -20, 'w', 9)
    p('k', rect(22, 78, 14, 6, 1), greek(21, 90, 16, 3))
    jack(p, 29, 104, 4)
    p('k', greek(21, 116, 16, 7))
    // the band faders: lamps over them, the caps on a sentence's pitch
    const f = [.42, .56, .72, .8, .7, .52, .44, .5, .6, .48, .36, .3, .27, .33, .52, .7]
    p('k', f.map((v, i) => v > .55 ? circ(50 + i * 8, 48, .8) : '').join(''))('g', f.map((v, i) => v > .55 ? '' : circ(50 + i * 8, 48, .8)).join(''))
    p('h', f.map((_, i) => line(50 + i * 8, 54, 50 + i * 8, 106)).join(''), each(14, j => line(44, 54 + j * 4, 46.5, 54 + j * 4)), `${M(46, 112)}v3h124v-3`)
    p.g('fader')('k', f.map((v, i) => rect(47 + i * 8, 106 - 52 * v - 1.8, 6, 3.6, .6)).join(''))('ih', f.map((v, i) => line(47 + i * 8, 106 - 52 * v, 53 + i * 8, 106 - 52 * v)).join('')).end()
    p('k', greek(64, 119, 92, 13))
    // the screen: syllables at their pitch; pitch and formant; the keys
    p('k', rect(178, 48, 28, 22, 1.5))('', [[.4, 3.4], [.62, 4], [.76, 3], [.48, 4.4], [.3, 3], [.6, 3.6]].map(([v, w], i) => rect(180.5 + i * 4.1, 66 - 15 * v, w, 1.7)).join(''))
    knob(p, 185, 85, 5.2, -40, 'b', 9); knob(p, 201, 85, 5.2, 30, 'b', 9)
    p('k', greek(178, 96, 28, 17), each(6, i => rect(178 + (i % 3) * 10, 104 + Math.floor(i / 3) * 9, 8, 6, 1)))
    p('k', each(8, i => rect(48 + i * 15.6, 127, 11.5, 6, 1)))
    lamps(p, [[192, 129]], 1, 1)
    return p.done()
  },

  // A noise reduction unit for the rack: its ears' slots, its handles; power, the input's meter and the reduction's,
  // five sections of a knob and a key (hum, clicks, crackle, wind, plosives), the amount, the bypass
  denoise: () => {
    const p = make(220, 52, 'l')
    p('', rect(0, 0, 220, 52, 1), rect(3.5, 6, 6, 3.4, 1.7, true), rect(3.5, 42.6, 6, 3.4, 1.7, true), rect(210.5, 6, 6, 3.4, 1.7, true), rect(210.5, 42.6, 6, 3.4, 1.7, true))
    p('h', rect(12.5, 7, 4.5, 38, 2.2), rect(203, 7, 4.5, 38, 2.2))
    p('k', rect(23, 15, 7, 11, 1.2), greek(22, 31, 10, 3))('ih', line(23, 20.5, 30, 20.5))
    p('k', greek(37, 10, 26, 5))
    bars(p, Array.from({ length: 12 }, (_, j) => [37 + j * 3.6, 15]), 8, 2.4, 2.4)
    bars(p, Array.from({ length: 12 }, (_, j) => [37 + j * 3.6, 19.5]), 6, 2.4, 2.4)
    bars(p, Array.from({ length: 12 }, (_, j) => [37 + j * 3.6, 28]), 4, 2.4, 2.4)
    p('k', greek(37, 34, 20, 7))('h', `${M(37, 40)}v2h42.6v-2`)
    p('h', rect(88, 8, 84, 37, 1.5))
    for (let i = 0; i < 5; i++) {
      const cx = 96.5 + i * 16.8
      knob(p, cx, 19, 4.6, [-60, -10, 40, -30, 70][i], 'b', 7)
      p('k', rect(cx - 3.5, 30, 7, 4.5, .8), greek(cx - 5, 39, 10, 11 + i))
      lamps(p, [[cx + 5.6, 32]], [1, 1, 0, 1, 0][i], .7)
    }
    knob(p, 187, 21, 9, 50, 'w', 11); p('ih', circ(187, 21, 6.5))
    p('k', rect(179, 40, 16, 5, 1))
    lamps(p, [[175, 42.5]], 1, .8)
    return p.done()
  },

  // A reel-to-reel deck: the two reels over its top (their windows, the tape wound on them, more on the left), the
  // tape's path over the heads and the capstan; a level meter and a wow and flutter meter, its needle the cyan (what
  // the tool reads); the transport keys, a counter, speed
  dewow: () => {
    const p = make(172, 192, 'l')
    p('', rect(4, 38, 164, 150, 3), circ(44, 38, 38), circ(128, 38, 38), rect(12, 186, 22, 6, 1), rect(138, 186, 22, 6, 1))
    for (const [cx, pack] of [[44, 29], [128, 19]]) {
      p.g('reel')('k', [0, 120, 240].map(a => sector(cx, 38, 13, 34, a + 25, a + 95)).join(''))('', circ(cx, 38, pack))('h', circ(cx, 38, 36))
      p('k', circ(cx, 38, 7))('', circ(cx, 38, 5))('k', [0, 120, 240].map(a => rect(...at(cx, 38, 4.2, a).map(v => v - .9), 1.8, 1.8)).join(''), circ(cx, 38, 1.4)).end()
    }
    // the tape: off the supply, round the guide, across the heads, the capstan, the guide, onto the take-up
    p('h', `${M(15, 38)}L19 77.5A4 4 0 0 0 23 82H149A4 4 0 0 0 153 77.5L147 38`)
    p('k', circ(23, 78, 3.2), circ(149, 78, 3.2))('', circ(23, 78, 1.2), circ(149, 78, 1.2))
    p('k', rect(58, 83, 52, 15, 2))('', rect(66, 82, 6, 6), rect(80, 82, 6, 6), rect(94, 82, 6, 6))
    p('k', circ(124, 86.5, 2), circ(132, 92, 5.2))('', circ(132, 92, 2))
    // meters
    for (const [x, a, cls] of [[18, -10, 'iw'], [94, 18, 'cw']]) {
      p('k', rect(x, 106, 60, 32, 2))('ih', arc(x + 30, 134, 22, -50, 50), ticks(x + 30, 134, 22, 25, -50, 50, 11))('', rect(x + 22, 133, 16, 5, 2.5))
      p.g('needle')(cls, ray(x + 30, 134, 3, 26, a)).end()
    }
    // the keys: rewind, play, fast forward, stop, pause, record
    p('k', each(6, i => rect(18 + i * 23, 146, 19, 10, 1.5)))
    p('', play(22, 148.5, 5, -1), play(26, 148.5, 5, -1), play(48, 148, 6), play(64, 148.5, 5), play(68.5, 148.5, 5), rect(91, 148.5, 5, 5), rect(113, 148.5, 1.8, 5), rect(117, 148.5, 1.8, 5), circ(140.5, 151, 2.6))
    p('k', rect(18, 166, 34, 11, 1.5))('', seven('0217', 21, 168, 7))
    p('k', greek(60, 166, 30, 5), greek(60, 171, 20, 9))
    toggle(p, 104, 172, false)
    knob(p, 138, 172, 6, -45, 'b', 7)
    lamps(p, [[156, 168]], 1, 1)
    p('k', rect(151, 173, 10, 6, 1))
    return p.done()
  },

  // A turntable from above: the cover's hinges at its back; the platter's strobe dots, a record, its label; the arm on
  // the record; start, the speeds; the pitch fader, its cap the cyan (what the tool sets)
  'pitch-tempo': () => {
    const p = make(140, 116, 'm')
    p('', rect(0, 4, 140, 112, 4), rect(18, 0, 16, 6, 1), rect(106, 0, 16, 6, 1))
    p.g('platter')('h', circ(58, 60, 50), ring(58, 60, 46.2, 48.2, 90))('gh', circ(58, 60, 43), circ(58, 60, 37), circ(58, 60, 30.5), circ(58, 60, 24))('k', circ(58, 60, 15))('', circ(58, 60, 1.6), greek(50, 52, 16, 3), greek(52, 66, 12, 5)).end()
    // the arm: its base, counterweight, the tube, the headshell over the grooves
    p('h', circ(118, 26, 10))('k', circ(118, 26, 5.5), rect(114, 4, 8, 11, 1.5))('', circ(118, 26, 2.2))('ih', line(114, 7.5, 122, 7.5), line(114, 10.5, 122, 10.5))
    p('ww', path([[118, 26], [96, 74], [88, 84]]))('k', poly([[84, 82], [91, 82], [92, 92], [83, 91]]))
    p('k', rect(126, 52, 6, 3, 1.5))
    // start, speeds, the pitch
    p('k', rect(5, 100, 13, 9, 1.5), rect(5, 84, 8, 4.5, 1), rect(5, 91, 8, 4.5, 1))
    p('h', line(128, 66, 128, 110), each(13, i => line(121.5, 66 + i * 11 / 3, i === 6 ? 125 : 124, 66 + i * 11 / 3)), figs('−', 128, 61.5, 3.2), figs('+', 128, 113, 3.2))
    p.g('fader')('c', rect(123, 85, 10, 6, 1)).end()
    return p.done()
  },

  // A tape splicing block: the tape lying in its channel and out past both ends, cut at the 45° slot, the piece between
  // the two cuts (the pause) lifted out over it; the square slot, the screws, the editor's marks on the tape
  desilence: () => {
    const p = make(112, 40, 'm')
    const cut = (x0, y) => x0 + (27 - y)
    p('', poly([[cut(50, 23.8), 23.8], [cut(62, 23.8), 23.8], [cut(62, 30.2), 30.2], [cut(50, 30.2), 30.2]].map(([x, y]) => [x + 3, y - 20])))
    p('', rect(8, 16, 96, 22, 1.5))('k', rect(8, 23, 96, 8))
    p('', poly([[0, 23.8], [cut(50, 23.8), 23.8], [cut(50, 30.2), 30.2], [0, 30.2]]), poly([[cut(62, 23.8), 23.8], [112, 23.8], [112, 30.2], [cut(62, 30.2), 30.2]]))
    p('h', line(cut(50, 38), 38, cut(50, 31), 31), line(cut(50, 23), 23, cut(50, 16), 16), line(88, 16, 88, 23), line(88, 31, 88, 38))
    screws(p, [[14, 19.5], [98, 19.5], [14, 34.5], [98, 34.5]], 1.4)
    p('k', rect(38, 24.8, 1.2, 4.4), rect(70, 24.8, 1.2, 4.4))
    // the single-edged blade lying on its back edge: its folded spine, the bevel of its edge
    p.g('', 'rotate(-10 92 8)')('', rect(78, 3, 28, 3.6, .8), rect(79, 6, 26, 8.4))('h', line(79, 6.4, 105, 6.4), line(79, 12.6, 105, 12.6)).end()
    return p.done()
  },

  // A field recorder: two capsules crossed over it, a guard about them; the screen, its levels; the record key red,
  // the keys round it, the menu, the speaker; a rocker at its side
  recorder: () => {
    const p = make(52, 128, 's')
    p('', rect(4, 44, 44, 84, 6), rect(14, 34, 24, 14, 3), rect(47, 60, 2.6, 14, 1), rect(2.4, 64, 2.6, 10, 1))
    p('neck', `M3 46C3 -4 49 -4 49 46`)
    for (const a of [-36, 36]) p.g('', `rotate(${a} 26 36)`)('', rect(20, 12, 12, 24, 5))('k', rect(20, 29, 12, 1.6))('h', each(4, i => line(20.5, 15 + i * 3, 31.5, 15 + i * 3))).end()
    p('k', rect(11, 52, 30, 20, 1.5))('', rect(14, 61, 19, 2.2), rect(14, 65.5, 14, 2.2), greek(14, 55, 22, 3, 1.4))
    p('h', circ(26, 86, 6.4))('r', circ(26, 86, 4.2))
    p('k', rect(11, 84, 6, 4, 1), rect(35, 84, 6, 4, 1), rect(22, 95.5, 8, 4, 1), each(3, i => rect(13 + i * 10, 104, 6, 3.5, 1)))
    p('k', each(15, i => circ(15 + (i % 5) * 5.5, 113 + Math.floor(i / 5) * 4, .7)))
    return p.done()
  },

  // A clip-on tuner: its round head, the needle's scale, ♭ and ♯ at its ends, the needle the cyan (what the tool
  // reads); the ball joint, the clip and its jaw
  tuner: () => {
    const p = make(48, 86, 's')
    p('', circ(23, 22, 22), rect(43.5, 8, 4.5, 7, 1.5), rect(19, 40, 8, 8, 2), circ(23, 50, 4.6), `M14.5 53H31.5L28.5 66H17.5z`, circ(23, 68.5, 4.4), `M17 70H29L33 83Q33 86 30 86H16Q13 86 13 83z`)
    p('h', circ(23, 22, 19.2), ticks(23, 30, 14, 16.5, -60, 60, 13))('w', ray(23, 30, 13, 17.5, 0))
    p('h', `M10.5 16.5v8.5M10.5 21.5c2.6-1.8 4.6 .8 0 3.5`, `M33 17.5v7.5M35.6 17v7.5M31.6 21.2l5.4-1.3M31.6 23.8l5.4-1.3`)
    p('k', rect(16, 33, 14, 5.5, 1))('', greek(18, 35, 10, 3, 1.4))
    p.g('needle')('cw', ray(23, 30, 0, 16, 9)).end()
    p('k', circ(23, 30, 1.6))
    p('h', each(3, i => line(18, 56.5 + i * 2.6, 28, 56.5 + i * 2.6)), circ(23, 68.5, 2.6))('k', circ(23, 68.5, 1), rect(14.5, 82.4, 17, 2.4, 1))
    return p.done()
  },

  // A key wheel, the slide rule of keys and tempo: the tempo's scale round its rim; the turning disc, twelve keys in a
  // ring of majors over a ring of minors, the key found solid; the cursor across it, its grips past the rim, its
  // hairline the cyan (what the tool reads)
  'key-bpm': () => {
    const p = make(60, 62, 's')
    p('', circ(30, 31, 27))
    p.g('', 'rotate(-40 30 31)')('', rect(24, 0, 12, 9, 2.5), rect(24, 53, 12, 9, 2.5))('h', each(3, i => line(26.5, 2.5 + i * 2, 33.5, 2.5 + i * 2) + line(26.5, 55.5 + i * 2, 33.5, 55.5 + i * 2))).end()
    p('h', ring(30, 31, 24.2, 25.8, 60))('w', ring(30, 31, 23, 26, 6))
    p.g('dial')('h', circ(30, 31, 21.5), circ(30, 31, 15), circ(30, 31, 8.5), ring(30, 31, 15, 21.5, 12, 15), ring(30, 31, 8.5, 15, 12))('k', sector(30, 31, 15.8, 20.7, -15, 15)).end()
    p.g('', 'rotate(-40 30 31)')('cw', line(30, 7, 30, 27), line(30, 35, 30, 55)).end()
    p('k', circ(30, 31, 3))('', circ(30, 31, 1.4))
    return p.done()
  },

  // A compact disc: the hole through it, the clamping rings, the edge of what is written, a glint
  'lossless-check': () => {
    const p = make(58, 58, 's')
    p('', circ(29, 29, 29), circ(29, 29, 7.5, true))
    p('h', circ(29, 29, 10), circ(29, 29, 12.6), circ(29, 29, 16.8))('k', sector(29, 29, 13.4, 14.6, -80, 250))('gh', arc(29, 29, 22.5, 290, 330), arc(29, 29, 25, 110, 135))
    return p.done()
  },

  // A strip of film: its perforations, six frames, and beside them the soundtrack, the cyan (what the tool takes out)
  'extract-audio': () => {
    const p = make(36, 114, 's')
    p('', rect(0, 0, 36, 114), each(24, i => rect(1.8, 1.4 + i * 4.75, 2.8, 2, 0, true) + rect(31.4, 1.4 + i * 4.75, 2.8, 2, 0, true)))
    p('h', each(6, i => rect(11.5, 1.5 + i * 19, 17.5, 16, 1)), line(10, 0, 10, 114))
    p('k', each(6, i => circ(15 + i * 2.2, 6.5 + i * 19 + Math.abs(2.5 - i) * .6, 1.6)))('h', each(6, i => line(12, 12.5 + i * 19, 28.5, 12.5 + i * 19)))
    const a = y => .25 + 1.35 * (.5 + .5 * Math.sin(y * .11 + 1)) * Math.abs(Math.sin(y * 2.1 + 2 * Math.sin(y * .37)))
    const ys = Array.from({ length: 191 }, (_, i) => i * .6)
    p('c', poly([...ys.map(y => [7.6 - a(y), y]), [7.6, 114], ...ys.reverse().map(y => [7.6 + a(y), y])]))
    return p.done()
  },

  // A clapperboard: the sticks striped, the upper one raised on its hinge; the slate's fields greeked, the sound's
  // field with a wave in it, the cyan (the soundtrack the tool removes or replaces)
  'video-audio': () => {
    const p = make(112, 116, 'm'), o = 14
    p('', rect(0, 32 + o, 112, 70, 2), rect(0, 21 + o, 112, 10, 1))
    p('k', each(7, i => poly([[2 + i * 16, 31 + o], [10 + i * 16, 31 + o], [19 + i * 16, 21 + o], [11 + i * 16, 21 + o]].map(([x, y]) => [Math.min(x, 110), y]))))
    p.g('', `rotate(-12 3 ${21 + o})`)('', rect(0, 10 + o, 112, 10, 1))('k', each(7, i => poly([[2 + i * 16, 20 + o], [10 + i * 16, 20 + o], [19 + i * 16, 10 + o], [11 + i * 16, 10 + o]].map(([x, y]) => [Math.min(x, 110), y])))).end()
    p('k', circ(4, 21 + o, 2.4))('', circ(4, 21 + o, .9))
    p('h', line(4, 52 + o, 108, 52 + o), line(4, 72 + o, 108, 72 + o), line(56, 52 + o, 56, 72 + o), line(38, 72 + o, 38, 98 + o), line(74, 72 + o, 74, 98 + o))
    p('k', greek(6, 36 + o, 20, 3), rect(6, 41 + o, 66, 4, 1), greek(6, 55 + o, 14, 5), greek(59, 55 + o, 14, 7), rect(6, 61 + o, 24, 7, 1), rect(59, 61 + o, 14, 7, 1), greek(6, 75 + o, 12, 9), rect(6, 82 + o, 26, 6, 1), greek(41, 75 + o, 12, 11), rect(41, 82 + o, 18, 6, 1), greek(77, 75 + o, 12, 13))
    p('cw', path(Array.from({ length: 29 }, (_, i) => [78 + i, 88 + o - 6 * Math.sin(i * .9) * Math.sin(i * .11 + .2)])))
    return p.done()
  },

  // A small keyboard: the MIDI socket, a display, four knobs, the keys of the voices; pitch and modulation wheels
  'midi-to-mp3': () => {
    const p = make(140, 54, 'm')
    p('', rect(0, 0, 140, 54, 3))
    din(p, 12, 12, 7)
    p('k', rect(26, 5, 32, 13, 1.2))('', greek(29, 8, 24, 3, 1.4), greek(29, 12, 18, 5, 1.4))
    for (const [i, a] of [-40, 10, 60, -80].entries()) knob(p, 68 + i * 12, 12, 3.8, a, 'b', 0)
    p('k', each(6, i => rect(116 + (i % 3) * 7.6, 6 + Math.floor(i / 3) * 6.4, 5.6, 4.2, .8)))
    lamps(p, [[118.8, 4], [126.4, 4], [134, 4]].map(([x, y]) => [x, y - .6]), 1, .55)
    p('h', rect(5, 28, 5.2, 20, 2.6), rect(13, 28, 5.2, 20, 2.6), each(6, i => line(5.6, 31 + i * 2.8, 9.6, 31 + i * 2.8) + line(13.6, 31 + i * 2.8, 17.6, 31 + i * 2.8)))
    const kw = 113 / 15
    p('k', each(15, i => rect(24 + i * kw + .35, 25, kw - .7, 26, .8)))
    p('', [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map(i => rect(24 + (i + 1) * kw - 2.3, 25, 4.6, 15.5, .6)).join(''))
    return p.done()
  },

  // A roll for a player piano, unrolled to the right as a piano roll reads: the spool and its flanges, the paper, the
  // notes punched through it (pitch up, time to the right), the leader and its tab
  'audio-to-midi': () => {
    const p = make(138, 84, 'm')
    // four bars of 23 units: the bass on its half bars, the chord held half the bar and broken in eighths after it,
    // the melody over them (no two holes overlap: one over another would close it)
    const notes = [], bar = 23, e = bar / 4, x0 = 24
    const roots = [0, 3, 2, 4], chord = [[5, 7, 9], [8, 10, 12], [7, 9, 11], [6, 9, 11]]
    const mel = [[14, 2], [15, 1], [16, 1], [17, 2], [16, 1], [15, 1], [14, 4], [16, 2], [15, 2]]
    roots.forEach((r, b) => {
      const x = x0 + b * bar
      notes.push([r, x, 2 * e - 1], [r, x + 2 * e, 2 * e - 1], [chord[b][1], x + 2 * e, e - .9], [chord[b][2], x + 3 * e, e - .9])
      chord[b].forEach(l => notes.push([l, x, 2 * e - 1]))
    })
    let t = x0
    for (const [l, d] of mel) { notes.push([l, t, d * e - .9]); t += d * e }
    p('', rect(2, 8, 16, 68, 3), rect(0, 3, 20, 5, 1), rect(0, 76, 20, 5, 1), rect(7, 0, 6, 4, 1), rect(7, 80, 6, 4, 1),
      `${M(17, 12)}H118Q140 42 118 72H17z`, rect(126, 36, 12, 12, 3), circ(132, 42, 2, true),
      notes.map(([l, x, w]) => rect(x, 64.6 - l * 2.6, w, 1.7, .6, true)).join(''))
    p('h', line(5, 8, 5, 76), line(15, 8, 15, 76), line(17, 15, 118, 15), line(17, 69, 118, 69))('gh', line(8.5, 8, 8.5, 76), line(11.5, 8, 11.5, 76))
    return p.done()
  },

  // A loudness meter on its stand: the screws at its corners, the window, the scale (the zone over the target solid),
  // the needle the cyan (what the tool reads), the dome over its pivot; three readouts, the target's selector
  loudness: () => {
    const p = make(120, 102, 'm')
    p('', rect(0, 0, 120, 88, 6), poly([[34, 87], [86, 87], [98, 100], [22, 100]]), rect(18, 99, 84, 3, 1))
    screws(p, [[7, 7], [113, 7], [7, 81], [113, 81]], 2.2)
    p('h', `M14 58V30C14 18 30 11 60 11C90 11 106 18 106 30V58z`)
    p('w', arc(60, 60, 36, -46, 46))('h', ticks(60, 60, 37.5, 40, -46, 46, 47))('w', ticks(60, 60, 36, 42, -46, 46, 5))('k', sector(60, 60, 31, 34, 20, 46))
    p('h', ['20', '10', '5', '0', '3'].map((t, i) => figs(t, ...at(60, 60, 46.5, -46 + i * 23), 3.4)).join(''))
    p.g('needle')('cw', ray(60, 60, 4, 43, 7)).end()
    p('k', `M50 58A10 10 0 0 1 70 58z`)('ih', line(51.5, 55, 68.5, 55), line(53.5, 52, 66.5, 52))
    p('k', rect(14, 63, 26, 10, 1.2), rect(47, 63, 26, 10, 1.2), rect(80, 63, 26, 10, 1.2))('', seven('−14', 18, 64.8, 6.4), greek(50, 66.5, 20, 5, 2.2), greek(83, 66.5, 18, 7, 2.2))
    knob(p, 22, 80, 4, 30, 'b', 5)
    p('k', rect(34, 77, 10, 5, 1), rect(47, 77, 10, 5, 1), greek(62, 79, 30, 9))
    lamps(p, [[99, 79.5]], 1, 1)
    return p.done()
  },

  // A spectrum analyser for the bench: its handle, its feet; the screen's graticule, a voice's harmonics over time
  // and a hiss through them; the soft keys, the knob, the keypad, the input
  spectrogram: () => {
    const p = make(140, 94, 'm')
    p('', rect(22, 0, 96, 4.5, 2.2), rect(22, 0, 5, 12), rect(113, 0, 5, 12), rect(0, 8, 140, 80, 3), rect(10, 87, 16, 6, 1), rect(114, 87, 16, 6, 1))
    p('h', rect(8, 15, 84, 60, 2))('gh', each(9, i => line(8 + (i + 1) * 8.4, 15, 8 + (i + 1) * 8.4, 75)), each(7, i => line(8, 15 + (i + 1) * 7.5, 92, 15 + (i + 1) * 7.5)))
    const f = t => 1 + .28 * Math.sin(Math.PI * t * 1.3) - .14 * t
    const tr = k => path(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [10 + t * 80, 72 - k * 6 * f(t)] }))
    p('w', tr(1), tr(2))('h', tr(3), tr(4))('gh', tr(5), tr(6), tr(7))
    p('k', each(14, i => rect(54 + (i % 2) * 2.6, 20 + i * 2.6, 1.6 + (i % 3), .9)))
    p('k', each(5, i => rect(95, 17 + i * 11.5, 6, 7, 1)))
    knob(p, 120, 30, 10, 40, 'b'); p('h', ring(120, 30, 8, 10, 48))('k', circ(...at(120, 30, 5.5, 40), 1.8))
    p('k', each(12, i => rect(106 + (i % 3) * 9.4, 47 + Math.floor(i / 3) * 6.6, 7, 4.6, .8)))
    bnc(p, 112, 80, 3.6)
    p('k', rect(122, 77, 10, 6, 1), greek(10, 79, 50, 3), greek(10, 82.5, 30, 5))
    return p.done()
  },

  // A loudspeaker and the measuring microphone on its stand pointed at it: the tweeter, the woofer's surround, cone and
  // cap, its screws, the port; the microphone's capsule, its clip, the tripod
  measure: () => {
    const p = make(124, 132, 'm')
    p('', rect(0, 0, 66, 132, 2))
    screws(p, [[5, 5], [61, 5], [5, 127], [61, 127]], 1.6)
    p('h', circ(33, 24, 10))('k', circ(33, 24, 5.4))('', circ(33, 24, 3.8))('k', circ(33, 24, 2.2))
    p('h', circ(33, 72, 28))('k', circ(33, 72, 25))('', circ(33, 72, 22))('h', circ(33, 72, 17), circ(33, 72, 12.5))('k', circ(33, 72, 7.5))
    screws(p, [45, 135, 225, 315].map(a => at(33, 72, 26.5, a)), 1.1)
    p('h', rect(17, 110, 32, 9, 4.5))
    p('k', greek(23, 124, 20, 3))
    p('cord', line(104, 36, 104, 113), line(104, 112, 85, 130), line(104, 112, 123, 130), line(104, 112, 104, 130))
    p('', rect(98, 108, 12, 6, 1.5), rect(98, 31, 12, 10, 2), `M74 34.5L78 31.5H118A2.5 2.5 0 0 1 118 39.5H78z`)
    p('h', line(86, 31.5, 86, 39.5), line(89, 31.5, 89, 39.5))('k', rect(76, 33, 2, 3))
    return p.done()
  },

  // A stopwatch: its ring, crown and pushers; the seconds' ticks, a dial of the minutes; the hand the cyan (what the
  // tool reads)
  latency: () => {
    const p = make(86, 106, 'm')
    p('neck', circ(43, 6, 4.2))
    p('', rect(34, 9, 18, 7, 2), rect(38.5, 14, 9, 9, 1), circ(43, 64, 41.5))
    for (const a of [-42, 42]) p.g('', `rotate(${a} 43 64)`)('', rect(40, 14, 6, 10, 1), rect(38.5, 13, 9, 4, 1.5)).end()
    p('h', circ(43, 64, 38.5), ring(43, 64, 33, 36, 60))('w', ring(43, 64, 31, 36.5, 12))
    p('h', figs('60', 43, 37.5, 3.6), figs('15', 69.5, 64, 3.6), figs('45', 16.5, 64, 3.6))
    p('h', circ(43, 82, 9), ring(43, 82, 7, 8.6, 30))('w', ray(43, 82, 0, 7, 110))
    p.g('hand')('cw', ray(43, 64, -9, 35, 52)).end()
    p('k', circ(43, 64, 2.6))('', circ(43, 64, 1))
    return p.done()
  },

  // A dictation machine typing out what it hears: the strip of paper over it, the lines of the transcript, each after
  // its time; the cassette's window, the speaker, the slide, speed and volume, the pedal's socket
  transcribe: () => {
    const p = make(110, 126, 'm')
    const torn = Array.from({ length: 14 }, (_, i) => [26 + i * 4, i % 2 ? 4 : 6.5])
    p('', poly([[26, 52], ...torn, [78, 6], [78, 52]]), rect(0, 48, 110, 78, 4))
    p('k', each(9, i => rect(31, 12 + i * 4.3, 3, 1.1) + greek(36.5, 12 + i * 4.3, i === 8 ? 16 : 37, i * 3 + 1, 1.1)))
    p('h', line(20, 52, 84, 52))
    p('k', rect(10, 60, 34, 24, 2))('', circ(19, 72, 9), circ(35, 72, 6))('k', circ(19, 72, 4), circ(35, 72, 4))('', circ(19, 72, 2.4), circ(35, 72, 2.4), rect(19, 80.5, 16, 1))
    p('k', each(24, i => circ(58 + (i % 6) * 7.6, 63 + Math.floor(i / 6) * 6, 1)))
    p('h', rect(10, 95, 40, 5, 2.5))('k', rect(26, 93.5, 8, 8, 1.5), greek(10, 106, 40, 7))
    knob(p, 64, 98, 4.6, -30, 'b', 7); knob(p, 82, 98, 4.6, 40, 'b', 7)
    jack(p, 99, 98, 3.4)
    p('k', greek(58, 112, 44, 9))
    return p.done()
  },

  // A karaoke machine and its microphone, the plug pulled: the handle, two speakers, the keys, the deck's door, the
  // two microphone sockets (one empty), the echo; the microphone lying beside, its cord ending in its plug
  'vocal-remover': () => {
    const p = make(142, 100, 'm')
    p('neck', `M18 30Q59 -6 100 30`)
    p('', rect(0, 24, 118, 70, 6))
    for (const cx of [25, 93]) p('h', circ(cx, 60, 20), circ(cx, 60, 16.5), circ(cx, 60, 13), circ(cx, 60, 9.5))('k', circ(cx, 60, 5.5))('', circ(cx, 60, 2))
    p('k', each(5, i => rect(47 + i * 5, 29, 4, 4, .6)))
    p('h', rect(48, 38, 22, 28, 2))('k', rect(50, 40, 18, 4, .8))('h', rect(53, 50, 12, 8, 1))
    jack(p, 53, 78, 3.2); jack(p, 65, 78, 3.2)
    knob(p, 59, 88, 2.6, -40, 'w')
    p('k', greek(8, 86, 8, 3), greek(102, 86, 8, 5))
    // the microphone, standing; its cord; the plug at its end, lying out
    p('', circ(131, 30, 8.5), poly([[124, 36], [138, 36], [134, 76], [128, 76]]), rect(128.5, 76, 5, 4, 1))
    p('h', circ(131, 30, 6.5), line(124.5, 28, 137.5, 28), line(124, 32, 138, 32), line(127, 23.5, 135, 23.5), line(128, 24, 128, 36), line(131, 22, 131, 38), line(134, 24, 134, 36))
    p('k', rect(123.8, 37, 14.4, 2.2), rect(129.5, 50, 3, 7, 1))
    p('cord', `M131 80C131 92 124 96 112 97`)
    p('', rect(96, 95, 16, 4, 1.5), rect(90, 96.2, 7, 1.6))
    return p.done()
  },

  // A metronome, the pyramid: its cap, its winding key at the side; the tempo's scale, the rod swung out, its weight;
  // the plinth
  metronome: () => {
    const p = make(86, 140, 'm')
    p('', rect(28, 1, 28, 6, 2), poly([[31, 6], [53, 6], [76, 126], [8, 126]]), rect(2, 124, 80, 16, 2), rect(70, 92, 6, 4), rect(75, 87, 11, 14, 4), rect(78.5, 91.5, 4, 5, 1.5, true))
    p('h', poly([[35.5, 16], [48.5, 16], [62, 104], [22, 104]]))
    p('h', each(25, i => { const y = 22 + i * 3, w = i % 4 ? 2.2 : 4.5; return line(42 - w, y, 42 + w, y) }))
    p.g('rod', 'rotate(-16 42 100)')('ww', line(42, 100, 42, 14))('k', poly([[37, 40], [47, 40], [48.5, 50], [35.5, 50]]))('ih', line(36.5, 45, 47.5, 45)).end()
    p('k', circ(42, 100, 2.8))('', circ(42, 100, 1))
    p('h', line(2, 128.5, 82, 128.5))('k', greek(30, 132.5, 24, 3))
    return p.done()
  },

  // A compact cassette: its write tabs open at the back, the label (its strip, its side), the window, the hubs, the
  // tape wound, the screws, the head's opening at its front
  'convert-audio': () => {
    const p = make(120, 76, 'm')
    p('', `M3 0H13V3.5H20V0H100V3.5H107V0H117A3 3 0 0 1 120 3V73A3 3 0 0 1 117 76H3A3 3 0 0 1 0 73V3A3 3 0 0 1 3 0z`)
    p('h', rect(8, 6, 104, 48, 3))('k', rect(12, 9, 96, 9, 1))('', greek(24, 12.5, 64, 3, 1.6), rect(15, 11, 5, 5, .6))
    p('h', rect(30, 25, 60, 21, 3), arc(42, 35.5, 16, 46, 134), circ(78, 35.5, 10.5))
    p.g('reel')('k', circ(42, 35.5, 6))('', circ(42, 35.5, 4.2))('k', each(6, i => circ(...at(42, 35.5, 3.6, i * 60), .7))).end()
    p.g('reel')('k', circ(78, 35.5, 6))('', circ(78, 35.5, 4.2))('k', each(6, i => circ(...at(78, 35.5, 3.6, i * 60), .7))).end()
    p('h', `M17 76L25 57H95L103 76`)('k', circ(35, 67, 2.8), circ(85, 67, 2.8), rect(44, 69, 4, 4), rect(72, 69, 4, 4), rect(55, 68, 10, 5))('', circ(35, 67, 1.3), circ(85, 67, 1.3))
    p('h', line(26, 74.8, 94, 74.8))
    screws(p, [[4.5, 71], [115.5, 71], [60, 62]], 1.6)
    return p.done()
  },
}

export default Object.fromEntries(Object.entries(D).map(([slug, draw]) => [slug, draw()]))
// the hand's tools, for a second candidate drawn in it (hands/silhouette-b.js)
export { n, at, line, ray, ticks, ring, arc, sector, rect, circ, poly, path, each, greek, seven, figs, wave, make, knob, screws, jack, bnc, xlr, din, lamps, bars, toggle }

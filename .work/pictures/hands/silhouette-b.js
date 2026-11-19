// The set "silhouette", second candidates: for six tools another device that does the job, drawn in the same hand
// and scale (hands/silhouette.js, whose tools it uses; hands/silhouette.css)
import { line, ray, ticks, ring, arc, rect, circ, poly, path, each, greek, seven, make, knob, jack, xlr, din, lamps, at } from './silhouette.js'

export default {
  // A handheld tuner: its two jacks on top; the meter's window, ♭ and ♯ at its ends, the needle the cyan (what the
  // tool reads); the notes' lamps, the keys, the reference on its display, the microphone's holes
  tuner: (() => {
    const p = make(50, 90, 's')
    p('', rect(8, 0, 7, 8, 1), rect(35, 0, 7, 8, 1), rect(2, 6, 46, 84, 5))
    p('h', line(8, 3.5, 15, 3.5), line(35, 3.5, 42, 3.5))
    p('k', rect(7, 12, 36, 30, 2))('ih', arc(25, 46, 24, -38, 38), ticks(25, 46, 24, 27, -38, 38, 15), 'M11 28v7.5M11 32.5c2.4-1.6 4.2.8 0 3.2', 'M37.5 28.5v6.5M39.9 28v6.5M36.4 31.9l4.8-1.2M36.4 34.3l4.8-1.2')('iw', ray(25, 46, 23, 29, 0))
    p.g('needle')('cw', ray(25, 46, 6, 29, 7)).end()
    p('', 'M18 42A7 7 0 0 1 32 42z')
    lamps(p, Array.from({ length: 7 }, (_, i) => [9 + i * 5.3, 48]), 0, .8); p('k', circ(30.2, 48, .8))
    p('k', rect(7, 54, 10, 5, 1), rect(20, 54, 10, 5, 1), rect(33, 54, 10, 5, 1), rect(7, 63, 17, 8, 1))('', seven('440', 9, 64.5, 5))
    p('k', each(12, i => circ(30 + (i % 4) * 4, 64.5 + Math.floor(i / 4) * 3.4, .7)), greek(7, 77, 36, 3))('h', line(9, 84, 41, 84))
    return p.done()
  })(),

  // The round trip itself: an audio interface, a patch cord from its phones' socket hanging under it and back up into
  // its first input (cased in the sheet's colour where it lies on the panel); gains, the second input, the monitor
  latency: (() => {
    const p = make(120, 92, 'm')
    p('', rect(0, 0, 120, 62, 4))
    p('cord', 'M106 46V60C106 92 16 92 16 60V40')('case', line(16, 40, 16, 59), line(106, 46, 106, 59))('cord', line(16, 40, 16, 62), line(106, 46, 106, 62))
    p('k', circ(16, 40, 8))('', circ(16, 40, 6.4))('h', circ(16, 40, 3.6))
    xlr(p, 42, 40, 8)
    knob(p, 16, 16, 5, -30, 'b', 7); knob(p, 42, 16, 5, 40, 'b', 7)
    lamps(p, [[26, 9], [52, 9]], 2, .9)
    knob(p, 82, 28, 12, 30, 'w', 11); p('ih', circ(82, 28, 9))
    p('k', circ(106, 46, 4.4))('', circ(106, 46, 3))('h', circ(106, 46, 1.8))
    p('k', greek(26, 52, 28, 5), greek(66, 52, 24, 7), rect(100, 8, 10, 5, 1))
    return p.done()
  })(),

  // A converter box: the input, the output, a printed arrow from one to the other through the selector, twelve
  // lamps round it for the formats, the one set the cyan
  'convert-audio': (() => {
    const p = make(120, 60, 'm')
    p('', rect(0, 0, 120, 54, 3), rect(10, 52, 18, 6, 1), rect(92, 52, 18, 6, 1))
    jack(p, 16, 27, 7.4); jack(p, 104, 27, 7.4)
    p('h', line(26, 27, 37, 27), line(83, 27, 94, 27))('k', poly([[37, 25], [40, 27], [37, 29]]), poly([[94, 25], [97, 27], [94, 29]]))
    knob(p, 60, 27, 11, 60, 'b'); p('h', ring(60, 27, 9, 11, 40))
    const pts = Array.from({ length: 12 }, (_, i) => at(60, 27, 17.5, i * 30))
    p('g', pts.filter((_, i) => i !== 2).map(([x, y]) => circ(x, y, 1)).join(''))('c', circ(...pts[2], 1.1))
    p('k', greek(8, 42, 16, 3), greek(96, 42, 16, 5), greek(48, 48, 24, 7))
    return p.done()
  })(),

  // A video cassette from above: the lid along its front, the window over both reels, the tape wound, the label,
  // the tab at its back
  'video-audio': (() => {
    const p = make(140, 78, 'm')
    p('', rect(0, 0, 140, 78, 3), rect(6, 72, 7, 3, 0, true))
    p('h', line(3, 9, 137, 9), rect(26, 18, 88, 28, 3), arc(46, 32, 13, 30, 150), circ(94, 32, 8.5), each(5, i => line(4 + i * 1.6, 14, 4 + i * 1.6, 66) + line(128.6 + i * 1.6, 14, 128.6 + i * 1.6, 66)))
    for (const cx of [46, 94]) p.g('reel')('k', circ(cx, 32, 6.5))('', circ(cx, 32, 4.6))('k', each(6, i => circ(...at(cx, 32, 3.9, i * 60), .7))).end()
    p('k', rect(14, 52, 112, 16, 1.5))('', greek(20, 56.5, 70, 3, 1.6), greek(20, 61, 44, 5, 1.6))
    return p.done()
  })(),

  // A broadcast microphone, the singer's: its ribbed head, its spine, the yoke, the stand; on the base its switch,
  // slid off
  'vocal-remover': (() => {
    const p = make(58, 124, 's')
    const hw = y => 16 * Math.sqrt(Math.max(0, 1 - ((y - 31) / 27) ** 2))
    p('neck', 'M12 31V44Q12 66 29 66Q46 66 46 44V31')
    p('', 'M29 4C50 4 50 58 29 58C8 58 8 4 29 4z', circ(12, 31, 3.6), circ(46, 31, 3.6), rect(26.5, 64, 5, 42), 'M8 120Q8 103 29 103Q50 103 50 120z', rect(4, 118, 50, 6, 1.5))
    p('h', each(16, i => { const y = 8.5 + i * 3, w = hw(y) - 2; return line(29 - w, y, 27, y) + line(31, y, 29 + w, y) }), circ(12, 31, 1.8), circ(46, 31, 1.8))
    p('k', rect(27.4, 6.5, 3.2, 49, 1.6), rect(22, 110, 14, 4.6, 2.3))('', rect(22.7, 110.7, 5.4, 3.2, 1.6))
    return p.done()
  })(),

  // A General MIDI sound module, half a rack wide: MIDI in, the display (the program), the sixteen channels' lamps,
  // the part keys, the volume, the phones
  'midi-to-mp3': (() => {
    const p = make(140, 44, 'm')
    p('', rect(0, 0, 140, 40, 2), rect(8, 38, 16, 6, 1), rect(116, 38, 16, 6, 1))
    din(p, 14, 20, 8.5)
    p('k', rect(30, 8, 40, 16, 1.5))('', seven('001', 33, 11, 7), greek(48, 12, 18, 3, 1.4), greek(48, 17, 13, 5, 1.4))
    lamps(p, Array.from({ length: 16 }, (_, i) => [78 + (i % 8) * 4.2, 9 + Math.floor(i / 8) * 4.2]), 0, .75)
    p('k', [0, 1, 3, 9, 10].map(i => circ(78 + (i % 8) * 4.2, 9 + Math.floor(i / 8) * 4.2, .75)).join(''))
    p('k', each(4, i => rect(76 + i * 8.6, 21, 6.4, 4.2, .8)), greek(30, 30, 40, 7), greek(76, 31, 28, 9))
    knob(p, 122, 18, 8.5, 40, 'w', 11)
    jack(p, 122, 33, 2.6)
    return p.done()
  })(),
}

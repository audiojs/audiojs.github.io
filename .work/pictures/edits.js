// The suggested edits' pictures, "edit", kept in the workshop (overview.html shows them; the home's strip of edits
// that drew them is gone, its recipes a row of words, 2026-11-16): each edit drawn as an instrument would show what it does to a sound, in
// hairlines, few and exact: a meter's scale where the edit is a level, a tape where it is a cut, a keyboard where it
// is a key. No word, figure or letter in any: the page is to be read in other languages, and the edit's name stands
// over its picture. One box for all, 240 by 150 units, shown about 240 px wide (a unit a pixel); every line a
// hairline, 1 px at any size (edits.css), round-capped; nothing filled but a small solid mark (a speck, a hub). Two
// inks, the ink and the soft (.sf); the one thing the edit sets (.cy) is the ink at rest and takes the cyan under the
// hand, once in a picture. What can be true is computed: a meter's divisions from its law, a groove a spiral, a
// keyboard's black keys where a piano's stand, a phrase stretched by the factor its knob names. The part that would
// move has a class of its own (.level, .needle, .hiss, .lift, .shift, .arm, .long; the knob's pointer, .turn).
// The knob, one drawing in every card, its pointer turned by --at (0…1) on the card
const W = 240, H = 150, VB = `0 0 ${W} ${H}`
const f = n => +n.toFixed(2)
// a number in 0…1, the same each time for the same i; an ease from 0 to 1 over 0…1
const rnd = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s) }
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)
// a path: its classes, its data; a line through points; a circle
const path = (cls, d) => `<path class="${cls}" d="${d}"/>`
const line = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('')
const circle = (cls, cx, cy, r) => `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${r}"/>`
// a point at `deg` clockwise from straight up, r from (cx, cy); an arc from a0 to a1 (degrees, clockwise)
const polar = (cx, cy, r, deg) => { const a = deg * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)] }
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = polar(cx, cy, r, a0), [x1, y1] = polar(cx, cy, r, a1); return `M${f(x0)} ${f(y0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}` }
// a tick along a radius, from r0 out to r1
const tick = (cx, cy, r0, r1, deg) => { const [x0, y0] = polar(cx, cy, r0, deg), [x1, y1] = polar(cx, cy, r1, deg); return `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}` }
// a sound's peaks about the line y, a hairline each `step` from x0 to x1, a(x) each way (nothing where it is silent)
const peaks = (x0, x1, step, y, a) => { let d = ''; for (let x = x0; x <= x1 + 1e-6; x += step) { const h = a(x); if (h > .4) d += `M${f(x)} ${f(y - h)}V${f(y + h)}` } return d }

const pictures = {
  // a voice memo as it was recorded and as it comes out: the same five syllables, at the left each as loud as the
  // speaker happened to be, a room's tail after it and hiss under it all (soft); at the right each brought to the one
  // level, nothing between them, under the level's two lines (the mark)
  enhance: {
    viewBox: VB,
    svg: (() => {
      const y = 75, A = 50, w = 104, at = [0, 136]
      const syl = [[.02, .15, .36], [.2, .37, 1], [.43, .51, .26], [.57, .75, .6], [.81, .97, .32]]
      // a syllable's swell over its span, and its grain: as recorded the grain is the room's and the mouth's, levelled
      // most of it is held to the line
      const swell = (p, a, b) => Math.sin(Math.PI * (p - a) / (b - a)) ** .45
      const body = p => syl.find(([a, b]) => p >= a && p <= b)
      const tail = (p, i) => Math.max(0, ...syl.filter(([, b]) => p > b).map(([, b, g]) => g * .45 * Math.exp(-(p - b) / .04))) * (.55 + .45 * rnd(i + 5))
      const raw = x => { const p = (x - at[0]) / w, s = body(p); return A * .8 * Math.max(s ? s[2] * swell(p, ...s) * (.62 + .38 * rnd(x)) : 0, tail(p, x), .035 + .03 * rnd(x * 3)) }
      const even = x => { const p = (x - at[1]) / w, s = body(p); return s ? A * .94 * swell(p, ...s) * (.84 + .16 * rnd(x - at[1] + at[0])) : 0 }
      return path('ln sf', peaks(at[0], at[0] + w, 2, y, raw))
        + `<g class="level">${path('ln', peaks(at[1], at[1] + w, 2, y, even))}</g>`
        + path('ln cy', `M${at[1]} ${y - A}H${W}M${at[1]} ${y + A}H${W}`)
    })()
  },
  // a programme meter, a VU's: its scale a true one, the needle's swing linear in the signal's voltage, so the
  // decibels crowd at the right (−20 at 7 % of the swing, 0 at 71 %, +3 at its end; under it the modulation's per
  // cent, 0 to 100 a tenth apart), the zone over 0 a double line, the shroud over the pivot; the needle at 0, the
  // level a master is set to (the mark)
  master: {
    viewBox: VB,
    svg: (() => {
      const cx = 120, cy = 180, R = 132, swing = 42
      const vu = db => 10 ** (db / 20) / 10 ** (3 / 20), deg = p => -swing + 2 * swing * p
      const db = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3], long = [-20, -10, 0, 3]
      const marks = db.map(d => tick(cx, cy, R, R + (long.includes(d) ? 13 : 8), deg(vu(d)))).join('')
      const per = Array.from({ length: 11 }, (_, k) => tick(cx, cy, R - (k % 5 ? 5 : 9), R, deg(k / 10 * vu(0)))).join('')
      return path('ln', arc(cx, cy, R, deg(0), deg(1)) + marks)
        + path('ln', arc(cx, cy, R + 4, deg(vu(0)), deg(1)))
        + path('ln sf', per + arc(cx, cy, 44, -swing, swing))
        + `<g class="needle">${path('ln wd cy', tick(cx, cy, 44, R + 10, deg(vu(0))))}</g>`
    })()
  },
  // a voice's wave on a scope, hiss and hum over it at the left thinning out to nothing (soft), and the wave found in
  // it, drawn through it and on clean to the right (the mark)
  denoise: {
    viewBox: VB,
    svg: (() => {
      const y = 75, P = 46, wave = x => 30 * (Math.sin(2 * Math.PI * x / P) + .42 * Math.sin(4 * Math.PI * x / P + 1.1) + .16 * Math.sin(6 * Math.PI * x / P + .4)) / 1.3
      // the hiss a fresh number each step, the hum a slow wave under it, both thinning out from x 40 to 190
      const thin = x => 1 - ease((x - 40) / 150), noisy = [], clean = []
      for (let x = 0; x <= 190; x += 1.25) noisy.push([x, y - wave(x) - thin(x) * (30 * (rnd(x * 7) - .5) + 7 * Math.sin(2 * Math.PI * x / 120 + 2))])
      for (let x = 0; x <= W; x += 1) clean.push([x, y - wave(x)])
      return `<g class="hiss">${path('ln sf', line(noisy))}</g>` + path('ln cy', line(clean))
    })()
  },
  // a tape, a talk on it: its silences cut out on the splicing block's slant and lifted off, over the joins (the
  // mark), each as long as it ran, a flat line on it; the ends brought together under them, the cut there a slant
  tighten: {
    viewBox: VB,
    svg: (() => {
      const top = 94, h = 18, mid = top + h / 2, cuts = [74, 156], gone = [46, 30], s = h / 2, lift = 46
      const parts = [[0, cuts[0]], [cuts[0], cuts[1]], [cuts[1], W]]
      const talk = (a, b) => x => { const p = (x - a) / (b - a); return (h / 2 - 3) * Math.min(1, ease(p * 5) * ease((1 - p) * 5)) * (.3 + .7 * Math.abs(Math.sin(p * 9.3 + a))) * (.5 + .5 * rnd(x * 5)) }
      const said = parts.map(([a, b]) => peaks(a + (a ? s + 3 : 2), b - (b < W ? s + 3 : 2), 2, mid, talk(a, b))).join('')
      const slant = x => `M${x - s} ${top + h}L${x + s} ${top}`
      const piece = (x, n) => { const a = x - n / 2, b = x + n / 2, y0 = top - lift; return `M${f(a + s)} ${y0}H${f(b + s)}L${f(b - s)} ${y0 + h}H${f(a - s)}Z` + `M${f(a + s + 2)} ${y0 + h / 2}H${f(b - s - 2)}` }
      return path('ln', `M0 ${top}H${W}M0 ${top + h}H${W}` + cuts.map(slant).join('')) + path('ln sf', said)
        + path('ln sf dsh', cuts.map(x => `M${x} ${top - lift + h + 6}V${top - 6}`).join(''))
        + `<g class="lift">${path('ln cy', cuts.map((x, k) => piece(x, gone[k])).join(''))}</g>`
    })()
  },
  // a piano roll: an octave's keys up the left, C at its foot, the black keys set as many makers set them (C to E's
  // five tops and F to B's seven equal, so the keys' rows are the notes'); a phrase on them (soft), and the same raised a
  // fifth and drawn out by half again (the mark): its key and its tempo, each changed alone
  retune: {
    viewBox: VB,
    svg: (() => {
      const foot = 140, white = 16, keyW = 30, blackW = 18, x0 = keyW + 12
      // where each of the octave's twelve notes stands, from the keyboard's foot up: C to E five equal rows over three
      // white keys, F to B seven over four
      const rows = [...Array.from({ length: 5 }, (_, k) => [k * 3 * white / 5, 3 * white / 5]), ...Array.from({ length: 7 }, (_, k) => [3 * white + k * 4 * white / 7, 4 * white / 7])]
      const note = n => { const [a, h] = rows[n % 12], o = Math.floor(n / 12) * 7 * white; return foot - o - a - h / 2 }
      // (a line between two white keys stops at the black key over it)
      const sharps = [1, 3, 6, 8, 10].map(n => rows[n]), under = u => sharps.some(([a, h]) => u > a && u < a + h)
      const whites = Array.from({ length: 9 }, (_, k) => `M0 ${foot - k * white}H${under(k % 7 * white) && k % 8 ? keyW - blackW : keyW}`).join('') + `M0 ${foot}V${foot - 8 * white}M${keyW} ${foot}V${foot - 8 * white}`
      const blacks = sharps.map(([a, h]) => `M${keyW} ${f(foot - a)}H${keyW - blackW}V${f(foot - a - h)}H${keyW}`).join('')
      const bar = ([a, b, n]) => { const y = note(n); return `M${f(a + 2)} ${f(y - 2.6)}H${f(b - 2)}A2.6 2.6 0 0 1 ${f(b - 2)} ${f(y + 2.6)}H${f(a + 2)}A2.6 2.6 0 0 1 ${f(a + 2)} ${f(y - 2.6)}Z` }
      // the phrase up and down a third, C D E D C; raised a fifth, G A B A G, every note the same steps apart
      const tune = [[0, 20, 0], [24, 38, 2], [42, 56, 4], [60, 74, 2], [78, 108, 0]].map(([a, b, n]) => [x0 + a, x0 + b, n])
      const k = 1.5, moved = tune.map(([a, b, n]) => [x0 + (a - x0) * k, x0 + (b - x0) * k, n + 7])
      return path('ln', whites + blacks) + path('ln sf', tune.map(bar).join(''))
        + `<g class="shift">${path('ln cy', moved.map(bar).join(''))}</g>`
    })()
  },
  // a record from above, its one groove a spiral in three bands, the label and the hole; the arm on its pivot, to
  // scale with the record (a 12-inch record; a common 9-inch arm's proportions, 230 mm from pivot to stylus, 212 to
  // the spindle; its headshell turned in 22°), the stylus in the groove (the mark); specks on the grooves still to
  // come round to it, none on those it has played
  restore: {
    viewBox: VB,
    svg: (() => {
      const cx = 104, cy = 75, R = 70, mm = R / 150, Le = 230 * mm, d = 212 * mm
      // the groove: from the rim, a half-turn at a time, each a half circle on the line through the centre, closing
      // in by half the pitch; between the bands a turn runs wider; at its end the run-out, a half-turn far wider,
      // into the locked groove, a circle
      let r = R, side = 1, k = 0, g = `M${f(cx + r)} ${cy}`
      const turn = step => { const r2 = r - step; g += `A${f((r + r2) / 2)} ${f((r + r2) / 2)} 0 0 1 ${f(cx - side * r2)} ${cy}`; r = r2; side = -side; k++ }
      while (r > 32) turn(k === 1 ? 2.6 : (k === 8 || k === 16) ? 4.6 : 1.6)
      turn(4)
      g += `A${f(r)} ${f(r)} 0 0 1 ${f(cx - side * r)} ${cy}A${f(r)} ${f(r)} 0 0 1 ${f(cx + side * r)} ${cy}`
      // the arm: its pivot at d from the spindle, up and right; the stylus where a circle Le about the pivot meets
      // the groove, r = 50 out
      const P = polar(cx, cy, d, 54), rs = 50, CP = Math.hypot(P[0] - cx, P[1] - cy)
      const phi = Math.acos((CP * CP + rs * rs - Le * Le) / (2 * CP * rs)) * 180 / Math.PI, S = polar(cx, cy, rs, 54 + phi)
      const ux = (S[0] - P[0]) / Le, uy = (S[1] - P[1]) / Le, at = t => [P[0] + ux * t, P[1] + uy * t]
      const [a0, a1] = [at(-14), at(Le - 12)], [w0, w1] = [at(-15), at(-7)], nx = -uy, ny = ux
      const block = (p, q, half) => line([[p[0] + nx * half, p[1] + ny * half], [q[0] + nx * half, q[1] + ny * half], [q[0] - nx * half, q[1] - ny * half], [p[0] - nx * half, p[1] - ny * half]]) + 'Z'
      // the headshell turned in by its offset, 22°, the cartridge on it and the stylus under its tip
      const off = 22 * Math.PI / 180, hx = ux * Math.cos(off) - uy * Math.sin(off), hy = ux * Math.sin(off) + uy * Math.cos(off)
      const h0 = [S[0] - hx * 10, S[1] - hy * 10], h1 = [S[0] + hx * 2, S[1] + hy * 2], hn = [-hy, hx]
      const shell = line([[h0[0] + hn[0] * 3.4, h0[1] + hn[1] * 3.4], [h1[0] + hn[0] * 3.4, h1[1] + hn[1] * 3.4], [h1[0] - hn[0] * 3.4, h1[1] - hn[1] * 3.4], [h0[0] - hn[0] * 3.4, h0[1] - hn[1] * 3.4]]) + 'Z'
      // specks: on the grooves the record will bring round to the stylus (it turns clockwise: the half before it,
      // coming round from the top), none on the half behind it
      let specks = ''
      for (let i = 0; i < 16; i++) { const a = 54 + phi - 176 + rnd(i * 3.1) * 160, rr = 30 + rnd(i * 7.7) * 36; const [sx, sy] = polar(cx, cy, rr, a); specks += circle('dt', sx, sy, 1.1) }
      return path('ln sf', g) + circle('ln', cx, cy, R) + circle('ln', cx, cy, 22) + circle('dt', cx, cy, 1.6) + specks
        + `<g class="arm">${path('ln dk', `M${f(a0[0])} ${f(a0[1])}L${f(a1[0])} ${f(a1[1])}`)}${path('ln', `M${f(a0[0])} ${f(a0[1])}L${f(a1[0])} ${f(a1[1])}` + block(w0, w1, 4.5))}`
        + circle('ln', P[0], P[1], 5) + circle('dt', P[0], P[1], 1.6) + path('ln dk', shell) + path('ln cy', shell) + circle('dt cy', S[0], S[1], 1.4) + '</g>'
    })()
  },
  // a blackbird's phrase on a spectrogram, its notes as their pitch runs (a whistle rising, a sweep down, a trill),
  // each over its octave, fainter: at the left as sung, a time's ruler under it; at the right the same eight times
  // as long, as its knob's far end, its ruler as much wider, the notes at their pitch (the mark)
  slow: {
    viewBox: VB,
    svg: (() => {
      const y = k => 118 - 100 * k / 8, foot = 134
      const notes = [
        [0, .2, t => 1.9 + 1.1 * (t ** .6)],
        [.27, .4, t => 3.6 - 1.6 * ease(t)],
        [.48, .97, t => 2.55 - .35 * t + .3 * Math.sin(2 * Math.PI * 5 * t)]
      ]
      // (a point each unit of a note's length, and 48 at least, so a trill keeps its turns at 1×)
      const draw = (x0, len, k) => notes.map(([a, b, hz]) => { const n = Math.max(48, Math.ceil((b - a) * len)); return line(Array.from({ length: n + 1 }, (_, i) => [x0 + (a + (b - a) * i / n) * len, y(hz(i / n) * k)])) }).join('')
      const ruler = (x0, len) => Array.from({ length: 7 }, (_, i) => `M${f(x0 + i * len / 6)} ${foot - 3}V${foot + 3}`).join('') + `M${x0} ${foot}H${x0 + len}`
      const a = 14, n = 18, b = 82
      return path('ln sf', draw(a, n, 1) + draw(a, n, 2) + ruler(a, n) + draw(b, 8 * n, 2)) + path('ln sf', ruler(b, 8 * n))
        + `<g class="long">${path('ln cy', draw(b, 8 * n, 1))}</g>`
    })()
  }
}

// The knob, the same in every card: its cap, a ring of ticks round it over 270° as a pot's skirt is marked, 0 to 10
// with three between, a gap at its foot; the pointer on the cap (.turn), drawn straight up and turned by the card's
// --at, 0 at the ring's left end and 1 at its right (edits.css)
const knob = {
  viewBox: '0 0 72 72',
  svg: (() => {
    const c = 36, ticks = Array.from({ length: 41 }, (_, k) => tick(c, c, 23, k % 4 ? 26.5 : 30, -135 + k * 270 / 40)).join('')
    return path('ln sf', ticks) + circle('ln', c, c, 18.5) + `<g class="turn">${path('ln wd', `M${c} ${c - 7}V${c - 18.5}`)}</g>`
  })()
}

// The last cell's field of dots, 240 by 120: a grid of them, each as large as a slow wave makes it there, the site's
// pulses in two dimensions; heaviest at the top left, thinning out to the right
const field = {
  viewBox: '0 0 240 120',
  svg: (() => {
    let d = ''
    for (let j = 0; j < 8; j++) for (let i = 0; i < 18; i++) {
      const x = 6 + i * 13.5, y = 6 + j * 15, p = i / 17, q = j / 7
      const r = .5 + 1.9 * (1 - p) ** 1.3 * (.6 + .4 * Math.cos(Math.PI * (q * 1.4 - p * .8)) ** 2)
      d += `M${f(x - r)} ${y}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`
    }
    return `<path class="dt" d="${d}"/>`
  })()
}

export default { name: 'edit', pictures, knob, field }

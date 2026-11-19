// The hidden parts' pictures, "app": the applications' and the plugins' (the home's apps and plugins parts, hidden for
// now), in the tools' old hand: each an app's panel with its words, 200 wide, its head a label at the left and what it
// is set to at the right; written into the page by its key wherever the page asks for one in a block that names the
// set (data-pic, data-pics="app": scripts/util-previews.mjs); inked and cast by app.css. The tools' pictures are the
// set "panel" now (panel.js); the drawings this hand made of them stand in the workshop
// (.work/pictures/hands/wordless-1116.js, with the stylesheet of its time)
const hidden = (() => {
  const W = 200, P = 14, S = 90, L = 180
  const f = n => +n.toFixed(1)
  const text = (cls, x, y, s, anchor) => `<text class="${cls}" x="${f(x)}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`
  // a label (Geist Mono, small, the softer ink); a scale's figure (smaller); a line of words (Geist); a value (Geist,
  // large, the ink), its unit after it in the softer ink
  const lb = (x, y, s, anchor) => text('lb', x, y, s, anchor)
  const fn = (x, y, s, anchor = 'middle') => text('fn', x, y, s, anchor)
  const tx = (x, y, s, anchor) => text('tx', x, y, s, anchor)
  const vl = (x, y, s, size, anchor, unit = '', cls = 'vl') => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px"${anchor ? ` text-anchor="${anchor}"` : ''}>${s}${unit && `<tspan class="un" dx="3.5">${unit}</tspan>`}</text>`
  // a panel's head: what it is at the left, what it is set to or reads at the right
  const head = (left, right = '') => lb(P, 19, left) + (right && lb(W - P, 19, right, 'end'))
  // a scale's ticks: n steps from x0 to x1 about the line y, each h long, every `each`th H
  const ticks = (x0, x1, n, y, h, each = 0, H = h, but = () => true) => Array.from({ length: n + 1 }, (_, i) => i).filter(but).map(i => { const t = each && i % each === 0 ? H : h; return `M${f(x0 + (x1 - x0) * i / n)} ${f(y - t / 2)}v${t}` }).join('')
  // a waveform as the old widget drew it: a bar each step, as tall as the shape asks there (0 to 1 of amp)
  const bars = (x, w, y, amp, shape, step = 2) => {
    let d = ''
    for (let i = 0; i <= w; i += step) { const a = Math.max(.5, amp * Math.min(1, shape(i / w, i))); d += `M${f(x + i)} ${f(y - a)}V${f(y + a)}` }
    return d
  }
  // a sound's grain, the same each time it is drawn; a phrase's swell
  const grain = i => .62 + .38 * Math.abs(Math.sin(i * 1.37) * Math.cos(i * .41 + 1))
  const bump = (p, at, w) => Math.exp(-(((p - at) / w) ** 2))
  const speech = (p, i) => (bump(p, .1, .05) + bump(p, .28, .07) + .8 * bump(p, .52, .06) + bump(p, .72, .08) + .7 * bump(p, .92, .05)) * grain(i)

  // The applications', each 200 by 180
  const apps = {
    // the prosody editor: a sentence's melody on its semitones, a syllable a note and the curve through it, its word under it; one word
    // pulled up three semitones, where it was dashed; the time under them
    prosody: {
      viewBox: `0 0 ${W} ${L}`,
      svg: (() => {
        const lane = 9, top = 34, y = v => top + v * lane, up = 3 * lane, w = W - 2 * P
        // a syllable: from x0 to x1, its pitch (in lanes from the top) gliding from a to b, bowed by bend, a voice's
        // tremble on it; its note the lane it mostly holds
        const contour = ([x0, x1, a, b, bend], lift = 0) => {
          const pts = []
          for (let x = x0; x <= x1; x += 2) { const t = Math.min(1, (x - x0) / (x1 - x0)), v = a + (b - a) * t * t * (3 - 2 * t) + bend * Math.sin(Math.PI * t) + .05 * Math.sin(x * .9); pts.push(`${x} ${f(y(v) - lift)}`) }
          return 'M' + pts.join('L')
        }
        const note = ([x0, x1, a, b], lift = 0) => `M${x0} ${f(y(Math.round((a + b) / 2)) - lift)}H${x1}`
        const syl = [[16, 50, 3.3, 3.7, -.9, 'Where'], [58, 86, 5.5, 5.7, -.5, 'are'], [94, 124, 6, 6.8, -.4, 'you'], [132, 184, 7, 9.4, -.5, 'going?']]
        let out = lb(P, 19, 'PITCH') + text('lb hot', W - P, 19, '+3 ST', 'end') + `<path class="ln" d="${Array.from({ length: 11 }, (_, v) => `M${P} ${y(v)}H${W - P}`).join('')}"/>`
        syl.forEach((s, i) => {
          out += i === 1
            ? `<path class="was" d="${contour(s)}${note(s)}M72 ${f(y(5.6) - 4)}V${f(y(5.6) - up + 5)}"/><g class="lift"><path class="hot nt" d="${note(s, up)}"/><path class="hot ct" d="${contour(s, up)}"/></g>`
            : `<path class="nt" d="${note(s)}"/><path class="ct" d="${contour(s)}"/>`
          out += text(i === 1 ? 'tx hot' : 'tx', (s[0] + s[1]) / 2, 143, s[5], 'middle')
        })
        return out + `<path class="tk" d="${ticks(P, W - P, 16, 154, 2.5, 5, 5)}"/>` + [0, .5, 1, 1.5].map((s, i) => fn(P + w * s / 1.6, 167, i === 3 ? '1.5 s' : s ? s.toFixed(1) : '0', i ? 'middle' : 'start')).join('')
      })()
    },
    // four oscillators, a lane each: its name and two and a half periods of its wave, the one sounding cyan
    oscillators: {
      viewBox: `0 0 ${W} ${L}`,
      svg: (() => {
        const y0 = 30, h = 34.5, x0 = 66, w = 120, a = 10, n = 2.5
        const wave = (shape, c) => { let d = ''; for (let i = 0; i <= w; i++) { const p = i / w * n; d += `${i ? 'L' : 'M'}${x0 + i} ${f(c - a * shape(p - Math.floor(p)))}` } return d }
        const lanes = [['Sine', p => Math.sin(2 * Math.PI * p)], ['Triangle', p => p < .25 ? 4 * p : p < .75 ? 2 - 4 * p : 4 * p - 4], ['Saw', p => 2 * p - 1], ['Square', p => p < .5 ? 1 : -1]]
        return head('OSCILLATORS', '440 Hz')
          + `<path class="ln" d="${[0, 1, 2, 3, 4].map(k => `M${P} ${y0 + k * h}H${W - P}`).join('')}"/>`
          + lanes.map(([name, shape], k) => { const c = y0 + k * h + h / 2; return tx(P, f(c + 3), name) + `<path class="${k ? 'ct' : 'hot ct'}" d="${wave(shape, c)}"/>` }).join('')
      })()
    },
    // a keyboard, two octaves from C3: the key held cyan, its note and its pitch over the keys (equal temperament on
    // A4 = 440 Hz: E4 five semitones under it, 440 / 2^(5/12) = 329.6 Hz)
    piano: {
      viewBox: `0 0 ${W} ${L}`,
      svg: (() => {
        const keys = 14, w = (W - 2 * P) / keys, top = 92, tall = 70, held = 9, sharp = [0, 1, 3, 4, 5]
        const whites = Array.from({ length: keys }, (_, i) => `<rect class="${i === held ? 'bt a' : 'sd'}" x="${f(P + i * w + .6)}" y="${top}" width="${f(w - 1.2)}" height="${tall}" rx="1.4"/>`).join('')
        const blacks = Array.from({ length: keys - 1 }, (_, i) => sharp.includes(i % 7) ? `<rect class="bk" x="${f(P + (i + 1) * w - w * .3)}" y="${top - 1}" width="${f(w * .6)}" height="${f(tall * .62)}" rx="1"/>` : '').join('')
        return head('PIANO', 'C3 – B4') + vl(P - 1, 66, 'E4', 30) + vl(W - P, 66, '329.6', 17, 'end', 'Hz') + whites + blacks
      })()
    },
    // a sound drawn as curves that can be edited: a rising whistle, its curve through the points that hold it, the one
    // in hand cyan, where the curve was before it was pulled dashed; a second, lower curve under it; the playhead
    mel: {
      viewBox: `0 0 ${W} ${L}`,
      svg: (() => {
        const top = 34, lane = 14, rows = 9, y = v => top + v * lane
        const through = pts => pts.map(([x, v], i) => { if (!i) return `M${x} ${f(y(v))}`; const [px, pv] = pts[i - 1], mx = (px + x) / 2; return `C${mx} ${f(y(pv))} ${mx} ${f(y(v))} ${x} ${f(y(v))}` }).join('')
        const whistle = [[18, 7.2], [62, 6.4], [104, 3.1], [146, 2.2], [184, 1.4]], was = [[62, 6.4], [104, 4.6], [146, 2.2]], under = [[18, 8.3], [80, 8], [130, 6.9], [184, 6.6]]
        return head('MEL', '0:01.6')
          + `<path class="ln" d="${Array.from({ length: rows + 1 }, (_, k) => `M${P} ${y(k)}H${W - P}`).join('')}"/>`
          + `<path class="wv dim" d="${through(under)}"/><path class="was" d="${through(was)}"/><path class="ct" d="${through(whistle)}"/>`
          + whistle.map(([x, v], i) => `<circle class="${i === 2 ? 'th hot' : 'th'}" cx="${x}" cy="${f(y(v))}" r="${i === 2 ? 3.2 : 2.4}"/>`).join('')
          + `<path class="hot ph" d="M84 ${y(0)}V${y(rows)}"/>`
      })()
    }
  }

  // The plugins', each 200 by 90: what the processor does to a
  // sound, at a glance
  const smooth = pts => pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [px, py] = pts[i - 1], mx = (px + x) / 2; return `C${mx} ${py} ${mx} ${y} ${x} ${y}` }).join('')
  const plugins = {
    // an equalizer: its curve over the bands, the bass up, the middle down, the top up; a point a band, the one in hand cyan
    eq: {
      viewBox: `0 0 ${W} ${S}`,
      svg: (() => {
        const pts = [[P, 54], [44, 44], [84, 58], [116, 64], [152, 50], [W - P, 46]]
        return head('EQ', '5 BANDS') + `<path class="ln" d="M${P} 40H${W - P}M${P} 55H${W - P}M${P} 70H${W - P}"/><path class="ct" d="${smooth(pts)}"/>`
          + pts.slice(1, -1).map(([x, y], i) => `<circle class="${i === 2 ? 'th hot' : 'th'}" cx="${x}" cy="${y}" r="${i === 2 ? 3.2 : 2.4}"/>`).join('') + fn(P, 82, '20', 'start') + fn(100, 82, '1k') + fn(W - P, 82, '20k', 'end')
      })()
    },
    // a compressor: what goes in against what comes out, straight up to the threshold and flatter over it (where it
    // would have gone dashed); beside it how much it takes off, a meter
    dynamics: {
      viewBox: `0 0 ${W} ${S}`,
      svg: head('COMPRESSOR', '4 : 1')
        + `<path class="ln" d="M${P} 28V80H70"/><path class="was" d="M46 48L66 28"/><path class="ct" d="M${P} 80L46 48L70 42"/><circle class="th hot" cx="46" cy="48" r="3"/>`
        + lb(92, 40, 'REDUCTION') + vl(92, 62, '−6.2', 17, '', 'dB') + `<path class="mt" d="M92 74H${W - P}"/><path class="lv hot" d="M92 74H134"/>`
    },
    // a reverb: the sound struck, then its tail dying away
    reverb: {
      viewBox: `0 0 ${W} ${S}`,
      svg: head('REVERB', 'PLATE · 2.4 s') + `<path class="wv lit" d="M20 34V76M22 38V72"/><path class="wv" d="${bars(26, 160, 55, 17, (p, i) => Math.exp(-3.4 * p) * grain(i))}"/>`
    },
    // a denoiser: the sound in its noise, then clear of it, the edge between them cyan
    denoise: {
      viewBox: `0 0 ${W} ${S}`,
      svg: head('DENOISE', '−24 dB') + `<path class="wv dim" d="${bars(P, 84, 55, 17, (p, i) => Math.max(.34 * grain(i * 3), speech(p * .5, i)))}"/><path class="hot" d="M100 30V80"/><path class="wv lit" d="${bars(102, 84, 55, 17, (p, i) => speech(.5 + p * .5, i))}"/>`
    },
    // a time stretch: a phrase, and under it the same phrase a quarter longer
    stretch: {
      viewBox: `0 0 ${W} ${S}`,
      svg: head('STRETCH', '1.25×') + `<path class="wv dim" d="${bars(P, 136, 40, 9, speech)}"/><path class="wv lit" d="${bars(P, 170, 66, 9, speech)}"/><path class="hot" d="M154 40h26M176 36l4 4-4 4"/>`
    }
  }
  return { apps, plugins }
})()

export const { apps, plugins } = hidden
export default { name: 'app', pictures: { ...apps, ...plugins } }

// The sound measured, on a sheet over the page (the owner, 27 Nov: "The analyze doesn't display info modal - why? I
// think it would be meaningful to show exhaustive info, no? Like table etc."): what the opening's editor holds, as its
// engine measures it (the element's measure(), audiojs/audio repl/embed.js: each figure a stat of the library by its
// name, README Analysis), set as a table in parts. A figure read on a scale has a bar of its own in its row, every bar
// of a part on one scale, named over them ("loudness is noisy in a sense not clear what is what": its three readings
// stood as three marks on one line; a row a bar now); the loudness bars cross the delivery targets the library checks
// against (its check(): EBU R 128 -23, Apple Podcasts -16, Spotify -14 LUFS), named under them. The spectrum is its
// bands as bars over a grid of levels, the band under the pointer read out; the pauses a strip the sheet's whole
// width, as long as the sound, a pause a gap, the time under the pointer read out and, pressed, the editor's time
// ("pauses can be full-width", "it can be more interactive"). The library's verdict against each delivery spec has
// its mark, a check or a cross ("passes can have an icon near it"). Each name's tooltip is two or three words on what
// it is and the stat or call that measures it ("a short tooltip with 2-3 words and what plugin or op detects that").
// Nothing of the sound changes. Loaded when the word is pressed (home/index.js); its look home/index.css .measure
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== false)); return e }
const has = v => typeof v === 'number' && Number.isFinite(v)
// a figure as it is read: a true minus, the digits its unit is read to (no minus before a zero)
const num = (v, digits = 1) => has(v) ? (+v.toFixed(digits) || 0).toFixed(digits).replace('-', '−') : '–'
const hz = f => !has(f) ? '–' : f >= 1000 ? `${+(f / 1000).toFixed(2)} kHz` : `${Math.round(f)} Hz`
const time = s => !has(s) ? '–' : `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`
const part01 = (v, min, max) => Math.min(1, Math.max(0, (v - min) / (max - min)))
const share = (v, min, max) => `${(part01(v, min, max) * 100).toFixed(2)}%`
const LAYOUTS = { 1: 'mono', 2: 'stereo', 6: '5.1', 8: '7.1' }

// A row of a part: what is measured (its tooltip: what it is in a few words, then what measures it), a bar where it is
// read on its part's scale (bar: { min, max, at, from: where the bar begins, the scale's least unless said, hot,
// targets: the points the scale is read against, a hairline each across the bar }), its figure
const row = (name, [what, by], value, unit = '', bar) => el('div', { className: 'row' }, [
  el('dt', { textContent: name, title: [name, what, by].filter(Boolean).join('\n') }),
  el('dd', { className: bar && has(bar.at) ? 'bar on' : 'bar' }, bar && has(bar.at) ? [
    el('i', { className: bar.hot ? 'fill hot' : 'fill', style: has(bar.from) ? `left: ${share(Math.min(bar.at, bar.from), bar.min, bar.max)}; width: ${(Math.abs(part01(bar.at, bar.min, bar.max) - part01(bar.from, bar.min, bar.max)) * 100).toFixed(2)}%` : `width: ${share(bar.at, bar.min, bar.max)}` }),
    ...(bar.targets ?? []).map(t => el('i', { className: 'target', style: `left: ${share(t.at, bar.min, bar.max)}` }))
  ] : []),
  el('dd', { className: 'val' }, [el('b', { textContent: value }), unit && ` ${unit}`])
])
// The scale the bars of a part are read on: its ends named over them, and the points it is read against (targets: at,
// side), each a figure here, over its hairlines in the bars
const scale = (min, max, unit, targets = []) => el('div', { className: 'row scale', ariaHidden: 'true' }, [el('dt'), el('dd', { className: 'bar' }, [
  el('span', { textContent: num(min, 0) }), ...targets.map(t => el('span', { className: `at ${t.side ?? ''}`, style: `left: ${share(t.at, min, max)}`, textContent: t.label ?? num(t.at, 0) })), el('span', { textContent: `${num(max, 0)} ${unit}`.trim() })
]), el('dd', { className: 'val' })])
const part = (name, kids, wide) => el('section', { className: wide ? 'wide' : '' }, [el('h3', { textContent: name }), ...kids])

// The spectrum: its mel bands as bars, each as tall as its level under the loudest (60 dB the plot's height, a line
// across at each 20), a band's middle where the mel scale has its frequency (HTK's, the library's: 2595 log10(1 + f /
// 700)); the frequencies named under it, the centroid and the top frequency marked on it; the band under the pointer
// lit and read out, its frequency and its level under the loudest band
const mel = f => 2595 * Math.log10(1 + f / 700), lem = m => 700 * (10 ** (m / 2595) - 1)
function bands({ db, from, to, centroid, top }) {
  if (!db?.length) return null
  const peak = Math.max(...db), n = db.length, at = f => share(mel(f), mel(from), mel(to)), middle = b => lem(mel(from) + (b + 1) * (mel(to) - mel(from)) / (n + 1))
  const said = el('output', { className: 'said' }), bars = el('div', { className: 'bars', style: `--n: ${n}` }, db.map(v => el('i', { style: `height: ${share(v, peak - 60, peak)}` })))
  const plot = el('div', { className: 'plot' }, [
    bars,
    has(centroid) && centroid > from && centroid < to && el('i', { className: 'mark hot', style: `left: ${at(centroid)}` }),
    has(top) && top > from && top < to && el('i', { className: 'mark', style: `left: ${at(top)}` }),
    said
  ])
  const read = e => {
    const r = bars.getBoundingClientRect(), b = Math.min(n - 1, Math.max(0, Math.round((e.clientX - r.left) / r.width * (n + 1) - 1)))
    for (const [i, bar] of [...bars.children].entries()) bar.classList.toggle('on', i === b)
    said.textContent = `${hz(middle(b))}, ${num(db[b] - peak)} dB`; said.style.left = `${Math.min(90, Math.max(10, (b + 1) / (n + 1) * 100)).toFixed(2)}%`
  }
  plot.addEventListener('pointermove', read)
  plot.addEventListener('pointerleave', () => { said.textContent = ''; for (const bar of bars.children) bar.classList.remove('on') })
  return el('div', { className: 'bands', role: 'img', ariaLabel: `Spectrum from ${hz(from)} to ${hz(to)}, ${n} mel bands, levels under the loudest band` }, [
    el('div', { className: 'levels', ariaHidden: 'true' }, [0, -20, -40].map(d => el('span', { style: `top: ${(-d / 60 * 100).toFixed(2)}%`, textContent: num(d, 0) }))),
    plot,
    // (the frequencies named, each a tenth of the plot's width from the last at the least: the mel scale packs the low ones)
    el('div', { className: 'ends', ariaHidden: 'true' }, [100, 200, 500, 1000, 2000, 5000, 10000, 20000].filter(f => f > from * 1.2 && f < to * .97).reduce((kept, f) => { const x = part01(mel(f), mel(from), mel(to)); return !kept.length || x - kept.at(-1)[1] >= .1 ? [...kept, [f, x]] : kept }, []).map(([f]) => el('span', { className: 'at', style: `left: ${at(f)}`, textContent: f >= 1000 ? `${f / 1000}k` : `${f}` })))
  ])
}
// The pauses along the sound: its length a strip, a pause a gap in it; the time under the pointer read out, and
// pressed, the editor's time (its caret, or its playhead while it plays)
function strip(ranges = [], duration, sound) {
  if (!duration) return null
  const said = el('output', { className: 'said' }), bar = el('div', { className: 'strip', role: 'img', ariaLabel: `${ranges.length} pauses along ${time(duration)}` }, [...ranges.map(([t, d]) => el('i', { style: `left: ${share(t, 0, duration)}; width: ${share(d, 0, duration)}` })), said])
  const at = e => { const r = bar.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration }
  bar.addEventListener('pointermove', e => {
    const t = at(e), pause = ranges.find(([p, d]) => t >= p && t <= p + d)
    said.textContent = pause ? `pause ${time(pause[0])} to ${time(pause[0] + pause[1])}` : time(t); said.style.left = `${Math.min(92, Math.max(8, t / duration * 100)).toFixed(2)}%`
  })
  bar.addEventListener('pointerleave', () => { said.textContent = '' })
  bar.addEventListener('click', e => { if (sound) sound.time = at(e) })
  return el('div', { className: 'time' }, [bar, el('div', { className: 'ends', ariaHidden: 'true' }, [el('span', { textContent: '0:00' }), el('span', { textContent: time(duration) })])])
}
// The library's verdict against a delivery spec (its check()): its mark, a check or a cross; passes, or what fails,
// the rule and its figure, in the red that marks what fails; every rule with its limits, and the edit that would mend
// it, in the row's tooltip
const SPECS = { podcast: 'Apple Podcasts', spotify: 'Spotify', broadcast: 'EBU R 128', acx: 'ACX', netflix: 'Netflix', atsc: 'ATSC A/85' }
const limits = r => has(r.min) && has(r.max) ? `, ${num(r.min)} to ${num(r.max)}` : has(r.max) ? `, ${num(r.max)} at the most` : has(r.min) ? `, ${num(r.min)} at the least` : ''
const ruled = r => `${r.name}: ${has(r.value) ? `${num(r.value)} ${r.unit ?? ''}`.trim() : r.value ?? '–'}${limits(r)}${r.pass === false ? ': fails' : ''}${r.note ? ` (${r.note})` : ''}`
function verdict({ spec, pass, rules }) {
  const failed = rules.filter(r => r.pass === false), first = failed[0], hint = failed.find(r => r.hint)?.hint
  const about = [SPECS[spec] ?? spec, `check('${spec}')`, ...rules.map(ruled), hint && `To pass: ${hint}`].filter(Boolean).join('\n')
  const mark = el('i', { className: 'm', ariaHidden: 'true' })
  mark.dataset.m = pass ? 'pass' : 'fail'
  return el('div', { className: pass ? 'row' : 'row fails' }, [
    el('dt', { textContent: SPECS[spec] ?? spec, title: about }), el('dd', { className: 'bar' }),
    el('dd', { className: 'val' }, [...pass ? [el('b', { textContent: 'passes' })] : [el('b', { textContent: first ? `${first.name} ${has(first.value) ? num(first.value) : ''}`.trim() : 'fails' }), first?.unit && has(first.value) && ` ${first.unit}`], mark])
  ])
}

function sheet(m, sound) {
  const { level: L = {}, loudness: U = {}, spectrum: S = {}, stereo: T, music: M = {}, silence: P, delivery: D } = m
  const dB = { min: -96, max: 0 }, lufs = { min: -40, max: 0, targets: [{ at: -23, side: 'mid' }, { at: -16, side: 'before' }, { at: -14, side: 'after' }] }, lr = { min: -1, max: 1, targets: [{ at: 0, side: 'mid', label: '0' }] }
  const left = [
    part('File', [el('dl', {}, [
      row('Duration', ['Its length'], time(m.duration)),
      row('Sample rate', ['Samples a second'], hz(m.sampleRate)),
      row('Channels', ['Channel count'], LAYOUTS[m.channels] ?? `${m.channels ?? '–'}`),
      has(m.bitDepth) && row('Bit depth', ['Bits a sample'], `${m.bitDepth}`, 'bit')
    ])]),
    part('Level', [el('dl', {}, [
      scale(dB.min, dB.max, 'dB'),
      row('Peak', ['Largest sample', "stat('db')"], num(L.db), 'dBFS', { ...dB, at: L.db }),
      row('True peak', ['Peak between samples', "stat('truepeak'), @audio/loudness"], num(L.truepeak), 'dBTP', { ...dB, at: L.truepeak }),
      row('RMS', ['Mean power', "stat('rms')"], num(L.rms), 'dBFS', { ...dB, at: L.rms }),
      row('Noise floor', ['Quietest 0.4 s', "stat('noisefloor')"], num(L.noisefloor), 'dB', { ...dB, at: L.noisefloor }),
      row('Crest', ['Peak over RMS', "stat('crest')"], num(L.crest), 'dB'),
      row('DC offset', ['Mean sample value', "stat('dc')"], num(L.dc, 4)),
      row('Clipped', ['Full-scale samples', "stat('clipping')"], has(L.clipped) ? L.clipped.toLocaleString('en-US') : '–', L.clipped === 1 ? 'sample' : 'samples')
    ])]),
    part('Loudness', [el('dl', {}, [
      scale(lufs.min, lufs.max, 'LUFS', lufs.targets),
      row('Integrated', ['Whole programme, gated', "stat('loudness'), ITU-R BS.1770-4"], num(U.loudness), 'LUFS', { ...lufs, at: U.loudness, hot: true }),
      row('Short-term max', ['Loudest 3 s', "stat('shortterm'), EBU Tech 3341"], num(U.shortterm), 'LUFS', { ...lufs, at: U.shortterm }),
      row('Momentary max', ['Loudest 400 ms', "stat('momentary'), EBU Tech 3341"], num(U.momentary), 'LUFS', { ...lufs, at: U.momentary }),
      row('Range', ['Loudness spread', "stat('lra'), @audio/loudness"], num(U.lra), 'LU')
    ]), el('p', { className: 'key', textContent: 'Targets: −23 EBU R 128, −16 Apple Podcasts, −14 Spotify' })])
  ]
  const right = [
    part('Spectrum', [
      bands(S),
      el('dl', {}, [
        row('Centroid', ['Centre of mass', "stat('centroid')"], hz(S.centroid)),
        row('Top frequency', ['Highest it holds', 'the editor’s reading, within 60 dB of the loudest band'], hz(S.top)),
        row('Flatness', ['Tone or noise', "stat('flatness'): 0 a tone, 1 noise"], num(S.flatness, 3), '', { min: 0, max: 1, at: S.flatness })
      ])
    ]),
    T && part('Stereo', [el('dl', {}, [
      scale(lr.min, lr.max, '', lr.targets),
      row('Correlation', ['Left against right', 'the editor’s reading: +1 alike, −1 inverted'], num(T.correlation, 2), '', { ...lr, at: T.correlation, from: 0, hot: true }),
      row('Balance', ['Left over right', 'the editor’s reading'], num(T.balance), 'dB'),
      row('Summed to mono', ['Level in mono', 'the editor’s reading'], num(T.summed), 'dB')
    ])]),
    part('Music', [el('dl', {}, [
      row('Tempo', ['Steady beat’s rate', 'detect()'], has(M.bpm) ? num(M.bpm, 1) : 'none clear', has(M.bpm) ? 'BPM' : ''),
      row('Key', ['One key throughout', "stat('key'), Krumhansl-Schmuckler"], M.key ?? 'none clear')
    ])]),
    D?.length && part('Delivery', [el('dl', {}, D.map(verdict))])
  ]
  return el('div', { className: 'parts' }, [el('div', {}, left), el('div', {}, right),
    P && part('Pauses', [strip(P.ranges, m.duration, sound), el('dl', {}, [
      row('Count', ['Silent stretches', 'silence()'], `${P.count}`),
      row('Total', ['Their length together'], time(P.total), m.duration ? `(${num(100 * P.total / m.duration, 0)}%)` : '')
    ])], true)])
}

let box
export async function measure(sound) {
  if (!box) {
    box = el('dialog', { className: 'measure' })
    box.setAttribute('aria-labelledby', 'measure-title')
    // (a press on the dark round the sheet shuts it, as Escape does)
    box.addEventListener('click', e => { if (e.target === box) box.close() })
    document.body.append(box)
    // (a name's title a tooltip, the site's own: popoff, as on the sheet; not loaded, the browser's)
    import('/audio/assets/popoff.js').then(m => m.default?.(box, { delay: 150, side: 'top' }), () => {})
  }
  const head = (name, kind) => el('header', {}, [el('h2', { id: 'measure-title', textContent: name }), kind && el('span', { className: 'kind', textContent: kind }), el('form', { method: 'dialog' }, [el('button', { ariaLabel: 'Close', textContent: '×' })])])
  box.replaceChildren(head('Measuring…'), el('p', { className: 'wait', textContent: 'Reading the sound' }))
  box.showModal()
  // (the editor waits two minutes at the most for a run on its way; past that, no answer)
  const m = await Promise.race([sound.measure(), new Promise(done => setTimeout(done, 150000))])
  if (!box.open) return
  if (!m || m.error) return box.replaceChildren(head(m?.name ?? 'Not measured'), el('p', { className: 'wait', textContent: m?.error ?? 'The editor gave no answer' }))
  box.replaceChildren(
    head(m.name, m.kind),
    m.about && el('p', { className: 'about', textContent: m.about.replace(/\n/g, '. ') }),
    sheet(m, sound),
    el('footer', {}, ['Measured in your browser, nothing uploaded. Each figure is a ', el('a', { href: '/package/audio/#analysis', textContent: 'stat of audio' }), '; point at a name for what measures it.'])
  )
}

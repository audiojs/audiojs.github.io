// Usage's ways drawn, "use": a picture of each way under its name in the form of the ways across (home/variants/
// start-across.css; the owner, 17 Nov: "with nice illustrations under them", after a row of six with a line drawing
// under each name): /audio a sound's waveform, /cli a terminal's lines, /modules blocks joined as a chain, /repl the
// editor's window with a wave and a caret, /mcp an agent calling a tool, /app a window on a desktop. Drawn as the
// modules' icons are (home/pictures/modules.js), larger: line only, no word, figure or letter in any (the page is to
// be read in other languages, and the way's name stands over it), and no one's mark (the agent is the site's own spark,
// the desktop no maker's). One box for all, 160 by 80 units, a unit a pixel where the column holds the picture at that
// size (a 1440 px window); laid larger or smaller with the column, every stroke as wide as the stylesheet gives it in
// pixels whatever the size (non-scaling). Inks (the stylesheet, [data-pics="use"] .pic): the ink (.hl a line, .br a
// bar, .fl a body), one soft grey (.sf), the sheet's cyan once at most (.cy), the sheet's ground inside a line drawn
// round (.dkf). What has a function is computed from it: the filter's response from its transfer function; a sound is
// made up to look like one. Written in by npm run build wherever the block asks for one by its key
// (scripts/util-previews.mjs draw)
const W = 160, H = 80
const f = n => +n.toFixed(2)
// a number in 0…1, the same each time for the same i
const rnd = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s) }
const path = (cls, d) => `<path class="${cls}" d="${d}"/>`
const box = (cls, x, y, w, h, r = 0) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${r ? ` rx="${r}"` : ''}/>`
const dot = (cls, cx, cy, r) => `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${r}"/>`
// words on a line as a terminal or a bar sets them: a stroke a word, from x, each as long as its letters at `em` a
// letter, a letter's room between two
const words = (x, y, lens, em = 4) => lens.map(n => { const d = `M${f(x)} ${y}h${f(n * em - em)}`; x += (n + 1) * em; return d }).join('')
// a sound's envelope over 0…1: onsets [at, height, decay], each rising in a few milliseconds and dying away
const sound = onsets => p => onsets.reduce((a, [at, h, d]) => p < at ? a : a + h * Math.exp(-(p - at) / d) * (1 - Math.exp(-(p - at) / .006)), 0)
// a waveform's bars from x0 to x1, one each 2 units, about the line y, the loudest `peak` each way, its grain the
// same each time
const wave = (env, x0, x1, y, peak, seed = 0) => {
  const xs = []; for (let x = x0; x <= x1; x += 2) xs.push(x)
  const amp = xs.map((x, i) => env((x - x0) / (x1 - x0)) * (.55 + .45 * rnd(i + seed))), top = Math.max(...amp)
  return xs.map((x, i) => { const a = Math.max(.5, amp[i] / top * peak); return `M${f(x)} ${f(y - a)}V${f(y + a)}` })
}
// an arrow along y from x0 to x1, its head at x1, pointing the way it runs
const arrow = (x0, x1, y) => { const s = Math.sign(x1 - x0); return `M${f(x0)} ${y}H${f(x1)}M${f(x1 - 4 * s)} ${y - 4}l${4 * s} 4l${-4 * s} 4` }
// a spark of four points, the site's sign of an agent (home/pictures/ways.js agent, drawn, no one's mark): its tips R
// from its middle, its sides bowed in to k
const spark = (cx, cy, R, k = .16 * R) => `M${f(cx)} ${f(cy - R)}Q${f(cx + k)} ${f(cy - k)} ${f(cx + R)} ${f(cy)}Q${f(cx + k)} ${f(cy + k)} ${f(cx)} ${f(cy + R)}Q${f(cx - k)} ${f(cy + k)} ${f(cx - R)} ${f(cy)}Q${f(cx - k)} ${f(cy - k)} ${f(cx)} ${f(cy - R)}Z`

// a voice: a phrase of six syllables, the loudest first, begun as the picture begins, each its own decay (made up to
// look like one)
const voice = sound([[-.01, 1, .1], [.17, .7, .06], [.31, .9, .12], [.5, .55, .05], [.6, .85, .09], [.8, .45, .07]])

// /audio: a sound, the whole box its waveform, as the editor draws a file opened
const audio = path('br', wave(voice, 1, W - 1, H / 2, 34).join(''))

// /cli: a terminal's lines, no window round them (the editor's and the app's have one): the command that checks a file
// against a delivery spec (the way's first card: audio clean.mp3 check podcast), its prompt a chevron; what it prints,
// a tick and a rule's words twice, quieter; pass; then the prompt again and the cursor waiting, in the cyan
const chevron = (x, y) => `M${x} ${y - 5}l5 5l-5 5`
const tick = (x, y) => `M${x} ${y}l3 3.5l6 -7`
const cli = [
  path('hl', chevron(2, 10) + words(14, 10, [5, 9, 5, 7])),
  path('hl', tick(6, 26) + tick(6, 41)),
  path('hl sf', words(22, 26, [8, 6, 4, 9]) + words(22, 41, [4, 4, 5, 4, 3])),
  path('hl', words(6, 56, [4])),
  path('hl', chevron(2, 71)),
  box('fl cy', 14, 65, 6, 12)
].join('')

// /modules: blocks joined as a chain, each one package's job: a file decoded to its samples (a buffer, a grid of
// cells), a filter (a second-order lowpass at 1 kHz, its response computed, 20 Hz to 20 kHz on a log scale, 0 to -36 dB),
// a meter (its reading lit); a line in, arrows between, a line out
const lowpass = (hz, fc = 1000) => { const r = hz / fc; return -10 * Math.log10((1 - r * r) ** 2 + 2 * r * r) }
const response = (x0, x1, y0, y1) => {
  const pts = []; for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40, hz = 20 * 1000 ** (i / 40), y = y0 + Math.min(1, -lowpass(hz) / 36) * (y1 - y0); pts.push(`${i ? 'L' : 'M'}${f(x)} ${f(y)}`) }
  return pts.join('')
}
const cells = (x, y, w, h, nx, ny) => { let d = ''; for (let i = 1; i < nx; i++) d += `M${f(x + w * i / nx)} ${y}V${y + h}`; for (let j = 1; j < ny; j++) d += `M${x} ${f(y + h * j / ny)}H${x + w}`; return d }
const modules = [
  path('hl', 'M1 40H6'),
  path('hl sf', cells(6, 24, 32, 32, 4, 4)),
  box('hl', 6, 24, 32, 32, 2),
  path('hl', arrow(38, 55, 40)),
  box('hl', 59, 22, 36, 36, 2),
  path('hl sf', 'M64 31H90'),
  path('hl', response(64, 90, 31, 52)),
  path('hl', arrow(95, 112, 40)),
  box('hl', 116, 22, 14, 36, 2),
  box('fl cy', 120, 36, 6, 18),
  path('hl', arrow(130, 159, 40))
].join('')

// /repl: the editor's window: over its picture the chain of edits as its bar sets it, the sound's name, then each edit,
// a thin bar between two (voice.wav | trim | normalize), the button for one more quieter; the sound's waveform, the
// caret where it plays, in the cyan, what it has played in the ink and what is to come quieter
const replWave = wave(voice, 9, W - 9, 50, 20, 7), caret = 98
const repl = [
  box('hl dkf', 1, 1, W - 2, H - 2, 4),
  path('hl sf', `M1 19H${W - 1}`),
  path('hl', words(10, 10, [9]) + words(56, 10, [4]) + words(84, 10, [9])),
  path('hl sf', 'M50 6v8M78 6v8M126 6v8' + words(132, 10, [5])),
  path('br', replWave.filter(d => +d.slice(1).split(' ')[0] < caret).join('')),
  path('br sf', replWave.filter(d => +d.slice(1).split(' ')[0] > caret).join('')),
  path('hl cy', `M${caret} 26V74`)
].join('')

// /mcp: an agent calling a tool: the agent the site's spark, a small one by it; its call to audio's tool an arrow, in
// the cyan, what the tool gives back an arrow home, quieter; the tool a box holding the sound it measures and edits
const mcp = [
  path('hl', spark(24, 42, 18)),
  path('hl sf', 'M46 14v8M42 18h8'),
  path('hl cy', arrow(54, 102, 34)),
  path('hl sf', arrow(102, 54, 48)),
  box('hl', 110, 18, 48, 46, 3),
  path('br', wave(sound([[.05, 1, .15], [.45, .8, .1], [.7, .6, .12]]), 117, 151, 41, 14, 3).join(''))
].join('')

// /app: a window on a desktop: the screen, its menu bar's menus along its top and the dock at its foot, quieter; on
// it the app's window, its three controls, a waveform in it; under the app's icon in the dock the dot of an app that
// is open, in the cyan
const app = [
  box('hl sf', 1, 1, W - 2, H - 2, 4),
  path('hl sf', `M1 11H${W - 1}` + words(9, 6, [2, 4, 4, 3]) + words(132, 6, [5])),
  box('hl dkf', 30, 18, 100, 44, 3),
  dot('fl sf', 37, 24.5, 1.75), dot('fl sf', 43, 24.5, 1.75), dot('fl sf', 49, 24.5, 1.75),
  path('hl sf', 'M30 31H130'),
  path('br', wave(voice, 38, 122, 46, 11, 11).join('')),
  box('hl sf', 48, 66, 64, 10, 3),
  box('hl sf', 53, 68, 6, 6, 1.5), box('hl sf', 65, 68, 6, 6, 1.5), box('hl', 77, 68, 6, 6, 1.5), box('hl sf', 89, 68, 6, 6, 1.5), box('hl sf', 101, 68, 6, 6, 1.5),
  dot('fl cy', 80, 78.5, 1.25)
].join('')

const pic = svg => ({ viewBox: `0 0 ${W} ${H}`, svg })
export default { name: 'use', pictures: { audio: pic(audio), cli: pic(cli), modules: pic(modules), repl: pic(repl), mcp: pic(mcp), app: pic(app) } }

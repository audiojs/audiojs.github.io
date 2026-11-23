// Run with "node .work/home/index2/build.mjs". The published files are static.
// The site dev server and this workshop use the same adjacent audio checkout.
import { createRequire } from 'node:module'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { deflateRawSync } from 'node:zlib'
import { bar, chrome } from '../../../scripts/bar.mjs'
import { AUDIO, ROOT } from '../../../scripts/serve.mjs'
import panels from '../../../home/pictures/panel.js'

const here = fileURLToPath(new URL('.', import.meta.url))
const requireAudio = createRequire(join(AUDIO, 'package.json'))
const load = name => import(pathToFileURL(requireAudio.resolve(name)))
const { default: decode } = await load('@audio/decode')
const { stftAnalyse } = await load('@audio/stft')

const recordings = [
  { id: 'whale', name: 'Humpback song', src: '/samples/animals/humpback-song.mp3', credit: 'Garland et al., Southern Ocean, 2010', url: 'https://doi.org/10.1371/journal.pone.0079422' },
  { id: 'piano', name: 'Goldberg Aria', src: '/samples/music/classical/goldberg-aria.mp3', credit: 'Kimiko Ishizaka, Open Goldberg Variations', url: 'https://opengoldbergvariations.org/' }
]

// A trace is the RMS magnitude spectrum over one slice of time. Frequencies
// run logarithmically across the sheet. Every ridge shares one level scale.
function waterfall(samples, fs) {
  const slices = 60, bands = 140, size = 2048
  const sums = Array.from({ length: slices }, () => new Float64Array(bands))
  const count = new Uint32Array(slices)
  const low = 55, high = Math.min(7000, fs / 2)
  const hz = x => low * (high / low) ** x
  const bins = Array.from({ length: bands }, (_, b) => {
    const bin = hz(b / (bands - 1)) * size / fs
    // One sixth of an octave, to preserve the broad shape of a partial.
    return [Math.max(0, Math.round(bin / 2 ** (1 / 12))), Math.min(size / 2, Math.round(bin * 2 ** (1 / 12)))]
  })
  stftAnalyse(samples, (mag, phase, pos) => {
    const t = Math.min(slices - 1, Math.floor((pos + size / 2) / samples.length * slices))
    count[t]++
    for (let b = 0; b < bands; b++) {
      const [first, last] = bins[b]
      let power = 0
      for (let k = first; k <= last; k++) power += mag[k] ** 2
      sums[t][b] += power / (last - first + 1)
    }
  }, { frameSize: size, hopSize: 512 })
  const traces = sums.map((row, t) => row.map(v => Math.sqrt(v / Math.max(1, count[t]))))
  const peak = Math.max(...traces.map(row => Math.max(...row)))
  const fixed = x => +x.toFixed(1)
  const lines = traces.map((row, t) => {
    const z = t / (slices - 1), x = 18 + 115 * z, y = 310 - 196 * z
    const points = Array.from(row, (v, b) => {
      const level = Math.max(0, 1 + 20 * Math.log10(Math.max(v / peak, 1e-6)) / 38)
      return fixed(x + 537 * b / (bands - 1)) + ',' + fixed(y - 114 * level ** 1.65)
    })
    return '<polyline points="' + fixed(x) + ',' + fixed(y) + ' ' + points.join(' ') + ' ' + fixed(x + 537) + ',' + fixed(y) + '" data-slice="' + t + '"/>'
  }).reverse()
  const ticks = [100, 1000, high > 5000 ? 5000 : 3000].map(hz => {
    const x = fixed(18 + 537 * Math.log(hz / low) / Math.log(high / low))
    return '<path d="M' + x + ' 319v5"/><text x="' + x + '" y="341">' + (hz < 1000 ? hz + ' Hz' : hz / 1000 + ' kHz') + '</text>'
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 696 352"><style>
    :root{--paper:#efefed;--ink:#252927;--accent:#137d91}
    polyline{fill:var(--paper);stroke:var(--ink);stroke-width:1.4;stroke-linejoin:round}
    .current{stroke:var(--accent);stroke-width:3}
    text{font:11px monospace;fill:var(--ink);text-anchor:middle}
    @media(max-width:450px){text{font-size:19px}}
    path{stroke:var(--ink)}
  </style>${lines.join('\n')}${ticks.join('')}</svg>\n`
}

const options = []
for (const r of recordings) {
  const { channelData, sampleRate } = await decode(await readFile(join(ROOT, r.src)))
  const mono = channelData[0].map((sample, i) => channelData.reduce((sum, ch) => sum + ch[i], 0) / channelData.length)
  const duration = (mono.length / sampleRate).toFixed(2)
  await writeFile(join(here, r.id + '.svg'), waterfall(mono, sampleRate))
  const script = '// ' + r.name + ' — ' + r.credit + ', CC0\n' + "audio('" + r.src + "')"
  const link = '/audio/playground/#code=' + deflateRawSync(script).toString('base64url')
  options.push(`<option value="${r.id}" data-src="${r.src}" data-seconds="${duration}" data-credit="${r.credit}" data-source="${r.url}" data-editor="${link}">${r.name}</option>`)
}

const tools = [['loudness', 'Loudness meter'], ['key-bpm', 'Key finder'], ['denoise', 'Noise remover']]
const tiles = tools.map(([slug, name]) => {
  const p = panels.pictures[slug]
  return `<a class="tool" href="/util/${slug}/"><span class="pic"><svg aria-hidden="true" viewBox="${p.viewBox}">${p.svg}</svg></span><span>${name} <i aria-hidden="true">↗</i></span></a>`
})

const file = join(here, 'index.html')
let html = await readFile(file, 'utf8')
for (const [name, value] of Object.entries({ chrome: chrome().trimEnd(), bar: bar('/.work/home/index2/'), recordings: options.join('\n'), tools: tiles.join('\n') })) {
  const from = '<!-- ' + name + ' -->', to = '<!-- /' + name + ' -->'
  html = html.replace(new RegExp(from + '[\\s\\S]*?' + to), () => from + '\n' + value + '\n' + to)
}
await writeFile(file, html)

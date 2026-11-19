// Tests for /util/loudness/'s delivery check (the page is inline in scripts/util-pages.mjs): takes made here, measured
// by the page, held to Apple Podcasts, Spotify and EBU R 128 before and after normalizing; every verdict differential
// against the audio library's own check() (audio@2.15.1 from esm.sh, the release whose fn/check.js the page's rules
// are copied from), run in the same browser on the same samples: the take as dropped (its 16-bit codes), and the
// result made again as the page makes it (the gain, then @audio/dynamics@0.2.5's limiter at the ceiling).
// Usage: node scripts/pages/loudness.test.mjs [chromium firefox webkit]
//
// The takes, each its own reference: a voice-like take (a 140 Hz voice's harmonics in syllables, a little breath
// noise) scaled to -23.4 LUFS by @audio/loudness, the page's own meter; and a loud, clipped take (a dense chord and
// noise driven into the rails) at about -8 LUFS. What each spec wants is the library's (fn/check.js): Apple Podcasts
// -16 ±1 LUFS and true peak ≤ -1 dBTP; Spotify true peak ≤ -1 dBTP, ≤ -2 when louder than -14 LUFS (loudness only how
// it plays); EBU R 128 -23 ±0.2 LUFS and true peak ≤ -1 dBTP.
import { createServer } from 'http'
import { site } from '../serve.mjs'
import * as pw from 'playwright'

let pass = 0, fail = 0
const ok = (cond, msg) => { cond ? pass++ : fail++; console.log((cond ? '  √ ' : '  × ') + msg) }
const SPECS = { 'Apple Podcasts': 'podcast', Spotify: 'spotify', 'EBU R 128': 'broadcast' }

const server = createServer(site)
await new Promise(r => server.listen(0, r))
const url = `http://127.0.0.1:${server.address().port}/util/loudness/`
const STUB = `
  window.__drop = file => { const dt = new DataTransfer(); dt.items.add(file); document.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })) }
  window.__done = async (ms = 120000) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise(r => setTimeout(r, 200)); const err = document.querySelector('.status.err'), p = document.querySelector('.panel > .row:nth-child(2)'); if (err) return { err: err.textContent }; if (p && p.hidden) break }
    return { rows: [...document.querySelectorAll('.panel .report > div')].map(d => ({ k: d.querySelector('.k')?.textContent, v: d.querySelector('.v')?.textContent, note: d.querySelector('.note')?.textContent || '' })) } }
`

for (const engine of process.argv.length > 2 ? process.argv.slice(2) : ['chromium']) {
  console.log(`\n▶ ${engine}`)
  const browser = await pw[engine].launch()
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  await context.addInitScript(STUB)
  const page = await context.newPage(), errors = []
  page.setDefaultTimeout(120000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !/error loading dynamically imported module|^Error$/.test(m.text().trim())) errors.push(m.text()) })
  await page.goto(url)
  const tag = s => `${engine}: ${s}`

  // the takes, as 16-bit mono WAVs at 48 kHz, and their codes kept to hold the library to (made again on each load)
  const prepare = () => page.evaluate(async () => {
    const { lufs } = await import('https://esm.sh/@audio/loudness@1.2.0'), fs = 48000, n = fs * 12
    let seed = 9; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1
    const voice = new Float32Array(n); let ph = 0
    for (let i = 0; i < n; i++) {
      const t = i / fs, f0 = 140 * (1 + .08 * Math.sin(2 * Math.PI * .7 * t)), syl = Math.max(0, Math.sin(Math.PI * ((t * 3.3) % 1))) ** 1.5 * (((t * 3.3) | 0) % 5 === 4 ? 0 : 1)
      ph += f0 / fs; let s = 0; for (let h = 1; h <= 20; h++) s += Math.sin(2 * Math.PI * h * ph) / h * (h > 2 && h < 7 ? 1.6 : 1)
      voice[i] = s * syl * .3 + .01 * rand()
    }
    const g = 10 ** ((-23.4 - lufs([voice], { fs })) / 20)
    const loud = new Float32Array(n)
    for (let i = 0; i < n; i++) { const t = i / fs; loud[i] = Math.max(-1, Math.min(1, 3 * (Math.sin(2 * Math.PI * 110 * t) + Math.sin(2 * Math.PI * 138.6 * t) + Math.sin(2 * Math.PI * 164.8 * t) + .5 * rand()) * (.6 + .4 * Math.sin(2 * Math.PI * 2 * t) ** 2))) }
    const codes = d => Int16Array.from(d, v => Math.max(-32768, Math.min(32767, Math.round(v * 32767))))
    const wav = (c, name) => {
      const buf = new ArrayBuffer(44 + c.length * 2), dv = new DataView(buf), str = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)) }
      str(0, 'RIFF'); dv.setUint32(4, 36 + c.length * 2, true); str(8, 'WAVE'); str(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true)
      dv.setUint32(24, fs, true); dv.setUint32(28, fs * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, c.length * 2, true)
      for (let i = 0; i < c.length; i++) dv.setInt16(44 + i * 2, c[i], true)
      return new File([buf], name, { type: 'audio/wav' })
    }
    const v = codes(voice.map(x => x * g)), l = codes(loud)
    window.__takes = { voice: { file: wav(v, 'voice-take.wav'), pcm: Float32Array.from(v, x => x / 32768) }, loud: { file: wav(l, 'loud-master.wav'), pcm: Float32Array.from(l, x => x / 32768) } }
    // the library's verdicts on samples: pass, and the names of the rules that fail
    const audio = (await import('https://esm.sh/audio@2.15.1')).default
    // (its stat plugins load by a bare specifier, which a page resolves itself, core.js says: here from esm.sh, at the
    // version audio@2.15.1 requires, @audio/loudness ^1.3.0)
    audio.import = spec => import('https://esm.sh/' + spec.replace(/^@audio\/loudness\//, '@audio/loudness@1.3.0/'))
    window.__lib = async (pcm, spec) => { const r = await audio.from([pcm], { sampleRate: fs }).check(spec); return { pass: r.pass, failed: r.rules.filter(x => x.pass === false).map(x => x.name), notes: r.rules.map(x => x.note).filter(Boolean) } }
    // the page's result made again: the gain to the target, then the limiter at the ceiling
    const { limiter } = await import('https://esm.sh/@audio/dynamics@0.2.5')
    window.__made = (pcm, target, ceiling = -1) => { const k = 10 ** ((target - lufs([pcm], { fs })) / 20); return limiter(pcm.map(x => x * k), { ceiling, fs }) }
  })

  // the page's three verdicts, each beside the library's on the same samples
  const verdicts = async (take, target) => {
    const r = await page.evaluate(async ([take, target]) => {
      if (target != null) { const f = document.getElementById('opts'); f.querySelector('[name=target]').value = String(target); f.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 300)) }
      else window.__drop(window.__takes[take].file)
      return window.__done()
    }, [take, target ?? null])
    if (r.err) return { err: r.err }
    const out = {}
    for (const [name, spec] of Object.entries(SPECS)) {
      const row = r.rows.find(x => x.k === name)
      const lib = await page.evaluate(([take, target, spec]) => window.__lib(target == null ? window.__takes[take].pcm : window.__made(window.__takes[take].pcm, target), spec), [take, target ?? null, spec])
      out[name] = { page: row?.v, note: row?.note, lib }
    }
    return out
  }
  // a verdict agrees where the page says Passing exactly when the library passes, and names every rule that fails
  const agrees = v => (v.page === 'Passing') === v.lib.pass && v.lib.failed.every(n => v.note.toLowerCase().includes(n.toLowerCase()))
  const line = v => Object.entries(v).map(([k, x]) => `${k} ${x.page} (library ${x.lib.pass ? 'passes' : 'fails ' + x.lib.failed.join(', ')})`).join('; ')

  // a voice take at -23.4 LUFS: Apple Podcasts and EBU R 128 not passing for loudness, Spotify passing, playing it up
  await page.goto(url); await prepare()
  let v = await verdicts('voice')
  ok(!v.err && Object.values(v).every(agrees), tag(`voice take, -23.4 LUFS, as measured: ${line(v)}`))
  ok(v['Apple Podcasts'].page === 'Not passing' && /^Loudness -23\.4 LUFS, wants -17 to -15\.$/.test(v['Apple Podcasts'].note), tag(`Apple Podcasts: "${v['Apple Podcasts'].note}"`))
  ok(v.Spotify.page === 'Passing' && /^Plays 9\.4 dB louder, /.test(v.Spotify.note) && v.Spotify.lib.notes.includes('plays 9.4 dB louder'), tag(`Spotify, as the library words it (${v.Spotify.lib.notes.join(', ')}): "${v.Spotify.note}"`))
  ok(v['EBU R 128'].page === 'Not passing' && /wants -23\.2 to -22\.8/.test(v['EBU R 128'].note), tag(`EBU R 128: "${v['EBU R 128'].note}"`))
  // normalized to -16: Apple Podcasts passing, its note saying how the take fared before
  v = await verdicts('voice', -16)
  ok(!v.err && Object.values(v).every(agrees), tag(`normalized to -16: ${line(v)}`))
  ok(v['Apple Podcasts'].page === 'Passing' && /Before: not passing, loudness -23\.4 LUFS, wants -17 to -15\.$/.test(v['Apple Podcasts'].note), tag(`Apple Podcasts after: "${v['Apple Podcasts'].note}"`))
  // normalized to -14: Spotify plays it as is; -14 is out of Apple's tolerance
  v = await verdicts('voice', -14)
  ok(!v.err && Object.values(v).every(agrees) && v.Spotify.page === 'Passing' && /^Plays as is/.test(v.Spotify.note) && v['Apple Podcasts'].page === 'Not passing', tag(`normalized to -14: ${line(v)}`))
  // normalized to -23: EBU R 128 passing
  v = await verdicts('voice', -23)
  ok(!v.err && Object.values(v).every(agrees) && v['EBU R 128'].page === 'Passing', tag(`normalized to -23: ${line(v)}`))

  // a loud clipped master: every spec not passing, Spotify for its true peak over -2 (louder than -14 LUFS)
  await page.goto(url); await prepare()
  v = await verdicts('loud')
  ok(!v.err && Object.values(v).every(agrees) && Object.values(v).every(x => x.page === 'Not passing') && /^True peak \+?-?[\d.]+ dBTP, wants -2 or lower\.$/.test(v.Spotify.note), tag(`loud master, as measured: ${line(v)}; Spotify "${v.Spotify?.note}"`))
  v = await verdicts('loud', -16)
  ok(!v.err && Object.values(v).every(agrees), tag(`loud master normalized to -16, ceiling -1: ${line(v)}`))

  ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, tag('no horizontal overflow at 390 px'))
  ok(errors.length === 0, tag('no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : '')))
  await browser.close()
}
server.close()
console.log(`\n# pass ${pass}  fail ${fail}`)
process.exit(fail ? 1 : 0)

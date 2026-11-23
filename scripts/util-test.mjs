// Browser regression test for the util shell: container tags must survive decode → encode.
// Serves the site root, opens /util/convert-audio/, uploads a tagged M4A, and checks the
// saved MP3 / FLAC / OGG / Opus / WAV carry title, artist and cover art.
// Run: npm i -D playwright && node scripts/util-test.mjs   (needs network: pages load @audio/* from esm.sh)
import { createServer } from 'http'
import { site } from './serve.mjs'
import { join } from 'path'
import { fileURLToPath } from 'url'

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/+$/, '')
const FIXTURE = join(ROOT, 'scripts/fixtures/tagged.m4a')   // title "Lena Sine", artist "audiojs", 1 PNG cover
const EXPECT = { title: 'Lena Sine', artist: 'audiojs' }
const FORMATS = ['mp3', 'flac', 'ogg', 'opus', 'wav']

let chromium
try { ({ chromium } = await import('playwright')) } catch { console.error('playwright is not installed: npm i -D playwright'); process.exit(2) }

// the site as npm run dev serves it (scripts/serve.mjs): /audio/ too, where every page's tokens, Geist and mark come from
const server = createServer(site)
await new Promise(r => server.listen(0, r))
const base = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch()
const page = await browser.newPage()
const errors = []
page.on('pageerror', e => errors.push(e.message))
let failed = 0
const check = (ok, msg) => { console.log((ok ? '  ok ' : '  FAIL ') + msg); if (!ok) failed++ }

try {
  await page.goto(base + '/util/convert-audio/')
  await page.setInputFiles('#file', FIXTURE)
  await page.waitForSelector('.out:not([hidden]) a.btn[href^="blob:"]', { timeout: 60000 })
  check((await page.textContent('#panel .m')).includes('Lena Sine — audiojs'), 'file line shows title — artist')

  for (const fmt of FORMATS) {
    const before = await page.getAttribute('.out a.btn', 'href')
    await page.selectOption('.out select', fmt)
    await page.waitForFunction(b => { const a = document.querySelector('.out a.btn'); return a && a.href !== b && !a.closest('.out').hidden }, before, { timeout: 60000 })
    // parse the saved bytes with the same tag parsers the page decodes with
    const r = await page.evaluate(async fmt => {
      const bytes = new Uint8Array(await (await fetch(document.querySelector('.out a.btn').href)).arrayBuffer())
      const p = await import('https://esm.sh/@audio/decode@4.1.1/meta')
      const parse = { mp3: p.mp3, flac: p.flac, ogg: p.oga, opus: p.opus, wav: p.wav }[fmt]
      const m = parse?.(bytes)?.meta
      return { size: bytes.length, title: m?.title, artist: m?.artist, pictures: m?.pictures?.length ?? 0, parser: !!parse }
    }, fmt)
    check(r.parser && r.title === EXPECT.title && r.artist === EXPECT.artist, `${fmt}: title/artist kept (${r.title} / ${r.artist}, ${r.size} B)`)
    if (fmt === 'mp3' || fmt === 'flac') check(r.pictures === 1, `${fmt}: cover art kept (${r.pictures})`)
  }
  // untagged source → encoders get no `meta`, nothing invented, output still produced
  await page.click('#panel button.ghost')
  await page.setInputFiles('#file', join(ROOT, 'scripts/fixtures/plain.wav'))
  await page.waitForSelector('.out:not([hidden]) a.btn[href^="blob:"]', { timeout: 60000 })
  check(!(await page.textContent('#panel .m')).includes(' — '), 'untagged file line has no title')
  const prev = await page.getAttribute('.out a.btn', 'href')
  await page.selectOption('.out select', 'mp3')
  await page.waitForFunction(b => { const a = document.querySelector('.out a.btn'); return a && a.href !== b && !a.closest('.out').hidden }, prev, { timeout: 60000 })
  const plain = await page.evaluate(async () => {
    const bytes = new Uint8Array(await (await fetch(document.querySelector('.out a.btn').href)).arrayBuffer())
    const m = (await import('https://esm.sh/@audio/decode@4.1.1/meta')).mp3(bytes)?.meta
    return { size: bytes.length, title: m?.title ?? null }
  })
  check(plain.size > 1000 && plain.title === null, `untagged wav → mp3 without tags (${plain.size} B)`)
  // the progress bar (util.js ticks(), util.css .bar), the shell's own and one made on a 600 px bar of the page: a cell
  // in each 8 px; the solid share the value given; the cells a step crosses filling in turn, never past the value, then
  // settled; a status line between two figures not emptying it; busy claiming no value, its ticks thickening in a wave;
  // a figure touching only the cells whose share changes; with motion reduced the share at once and nothing running
  check(await page.$eval('#panel .bar', b => !!b.ticks && b.getAttribute('role') === 'progressbar'), 'the shell\'s bar is the ticks, a progressbar')
  const probe = async (pg, steps) => pg.evaluate(async steps => {
    const { ticks } = await import(document.querySelector('link[rel=modulepreload]').href)
    const bar = document.createElement('div'); bar.className = 'bar'; bar.style.width = '800px'; document.body.append(bar)
    const m = ticks(bar), wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    await frame()
    const fills = () => [...bar.children].map(c => +getComputedStyle(c, '::after').scale.split(' ')[0] || 0)
    const read = () => { const f = fills(), w = bar.getBoundingClientRect().width; return { cells: f.length, share: +([...bar.children].reduce((s, c, i) => s + f[i] * c.getBoundingClientRect().width, 0) / w).toFixed(4), mid: f.filter(v => v > .02 && v < .98).length, past: f.findLastIndex(v => v > .001), busy: bar.classList.contains('busy'), now: bar.getAttribute('aria-valuenow'), running: bar.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length } }
    const out = {}
    for (const [name, p, ms] of steps) {
      if (name === 'touched') { const seen = new Set(), mo = new MutationObserver(rs => rs.forEach(r => seen.add(r.target))); mo.observe(bar, { attributes: true, subtree: true }); m.set(p); mo.takeRecords().forEach(r => seen.add(r.target)); mo.disconnect(); out[name] = seen.size; continue }
      if (p !== undefined) m.set(p)
      ms ? await wait(ms) : await frame()
      out[name] = read()
    }
    bar.remove()
    return out
  }, steps)
  const b = await probe(page, [['busy0'], ['half', .5, 1000], ['step', .3, 1000], ['stepping', .6, 150], ['settled', null, 0], ['between', .6, 1000], ['partial', .605, 600], ['touched', .61], ['busy', null, 400]])
  check(b.busy0.cells === 100 && b.busy0.busy && b.busy0.now === null, `an 800 px bar, ${b.busy0.cells} cells, one in each 8 px (the site's one step, bar.css --pulse), busy as it is made, no value claimed`)
  check(Math.abs(b.half.share - .5) < .002 && b.half.mid === 0 && b.half.now === '50', `set(0.5): solid ${b.half.share} of it, every cell settled, aria-valuenow ${b.half.now}`)
  check(Math.abs(b.step.share - .3) < .002 && b.step.mid === 0 && b.step.past === 29, `back to 0.3: solid ${b.step.share}, the last cell filled the 30th`)
  check(b.stepping.mid >= 2 && b.stepping.past <= 59 && b.stepping.share < .6, `on to 0.6, 150 ms in: ${b.stepping.mid} cells mid-way, none past the 60th, solid ${b.stepping.share} (under the value, never over it)`)
  check(!b.settled.busy, 'a status line between two figures: the bar not emptied')
  check(Math.abs(b.between.share - .6) < .002 && b.between.mid === 0, `settled at 0.6: solid ${b.between.share}, no cell mid-way`)
  check(Math.abs(b.partial.share - .605) < .002 && b.partial.mid === 1 && b.partial.now === '61', `0.605: solid ${b.partial.share}, the 61st cell half filled, aria-valuenow ${b.partial.now}`)
  check(b.touched <= 2, `a figure touches only the cells whose share changes: ${b.touched} for 0.605 → 0.61`)
  check(b.busy.busy && b.busy.now === null && b.busy.share === 0 && b.busy.running > 0, `busy: no value claimed, nothing filled, ${b.busy.running} ticks thickening in a wave`)
  const still = await browser.newPage({ reducedMotion: 'reduce' })
  await still.goto(base + '/util/convert-audio/')
  const r = await probe(still, [['at', .62], ['busy', null, 400]])
  check(Math.abs(r.at.share - .62) < .002 && r.at.mid === 0 && r.at.running === 0, `motion reduced: 0.62 at once (solid ${r.at.share} the next frame), nothing running`)
  check(r.busy.busy && r.busy.running === 0, 'motion reduced, busy: the ticks stand')
  await still.close()
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''))
} finally {
  await browser.close()
  server.close()
}
console.log(failed ? `\n${failed} failed` : '\nall passed')
process.exit(failed ? 1 : 0)

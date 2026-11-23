// node brizm.mjs [id...] → listen/audio/<id>/brizm.flac: each track's original.flac through Brizm's Fix AI Audio as its
// page offers it (https://bpmscan.pages.dev/fix-ai-audio/), on the device, at the settings the page opens with
// (Brighten 50, Clean 50, Punch off), its WAV as downloaded. Nothing is uploaded: the page's on-device mode runs in
// the browser (its own words: "processed on your device, never uploaded"). Then bench.mjs reads it beside the others.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import audio from '../../../audio/audio.js'
const { chromium } = createRequire(new URL('../../', import.meta.url))('playwright')
const here = path.dirname(new URL(import.meta.url).pathname), out = path.join(here, 'listen/audio'), dataFile = path.join(here, 'listen/data.json')
const data = JSON.parse(fs.readFileSync(dataFile)), only = process.argv.slice(2)
const browser = await chromium.launch(), page = await (await browser.newContext({ acceptDownloads: true })).newPage()
for (const id of Object.keys(data)) {
  if (only.length && !only.includes(id)) continue
  const dir = path.join(out, id)
  try {
    await page.goto('https://bpmscan.pages.dev/fix-ai-audio/', { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('#file-input', { state: 'attached' })
    const set = await page.evaluate(() => ({ brighten: [document.getElementById('toggle-brighten').checked, +document.getElementById('brighten-amount').value], punch: [document.getElementById('toggle-punch').checked, +document.getElementById('punch-amount').value], clean: [document.getElementById('toggle-clean').checked, +document.getElementById('clean-amount').value] }))
    await page.setInputFiles('#file-input', path.join(dir, 'original.flac'))
    const button = page.getByRole('button', { name: 'Download WAV' })
    await button.waitFor({ state: 'visible', timeout: 120000 })
    await page.waitForTimeout(1500)
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 120000 }), button.click()])
    const wav = path.join(dir, 'brizm.wav'); await download.saveAs(wav)
    const a = audio(wav), pcm = await a.read(), flac = path.join(dir, 'brizm.flac')
    if (fs.existsSync(flac)) fs.rmSync(flac)
    await audio.from(pcm, { sampleRate: a.sampleRate }).save(flac); fs.rmSync(wav)
    data[id].variants.brizm = { label: 'Brizm Fix AI Audio, on device', stages: [{ name: 'its page’s settings', why: `Brighten ${set.brighten[0] ? set.brighten[1] : 'off'}, Punch ${set.punch[0] ? set.punch[1] : 'off'}, Clean ${set.clean[0] ? set.clean[1] : 'off'}: an exciter, a transient shaper and a spectral gate, by its own description` }] }
    console.log(id, 'ok', a.sampleRate, pcm.length, 'ch', (pcm[0].length / a.sampleRate).toFixed(1), 's')
  } catch (e) { console.log(id, 'FAILED', e.message.split('\n')[0]) }
}
fs.writeFileSync(dataFile, JSON.stringify(data, null, 1))
await browser.close()
process.exit(0)

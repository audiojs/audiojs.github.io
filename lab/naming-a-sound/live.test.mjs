// FIG 7.1 in a browser, with the packages as published: node --test lab/naming-a-sound/live.test.mjs. It needs the network
// (jsDelivr, Hugging Face), and is skipped while @audio/neural-denoise 0.7.0 or @audio/neural-tag 0.1.0 is not on npm.
// Each test opens the article afresh; a page error fails it.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { site } from '../../scripts/serve.mjs'

let chromium
try { ({ chromium } = await import('playwright')) } catch { console.error('playwright is not installed: npm i -D playwright'); process.exit(2) }

const PACKAGES = ['@audio/neural-denoise/0.7.0', '@audio/neural-tag/0.1.0']
const missing = (await Promise.all(PACKAGES.map(p => fetch(`https://registry.npmjs.org/${p}`).then(r => r.ok ? null : p, () => p)))).filter(Boolean)
// (false where none is missing: a 0 here would run the tests and still report them skipped)
const skip = missing.length ? `not on npm yet (or no network): ${missing.join(', ')}` : false

let server, base, browser
before(async () => {
  server = createServer(site)
  await new Promise(r => server.listen(0, r))
  base = `http://127.0.0.1:${server.address().port}`
  browser = await chromium.launch()
})
after(async () => { await browser?.close(); server?.close() })

// the article, its live figure in view; `block` a part of an address answered 404
async function open(block) {
  const page = await browser.newPage(), errors = [], asked = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => asked.push(r.url()))
  if (block) await page.route(u => u.href.includes(block), r => r.fulfill({ status: 404, body: '' }))
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
  await page.goto(base + '/lab/naming-a-sound/', { waitUntil: 'domcontentloaded' })
  await page.$eval('#fig-7-1', f => f.scrollIntoView({ block: 'center' }))
  return { page, errors, asked }
}
const said = page => page.waitForFunction(() => ['named', 'failed'].includes(document.querySelector('#fig-7-1').dataset.state), null, { timeout: 120000 })
  .then(() => page.$eval('#fig-7-1', f => ({ state: f.dataset.state, word: f.querySelector('.k-big').textContent, who: f.querySelector('.k-who').textContent, tags: f.querySelectorAll('.k-tags li').length, fails: [...f.querySelectorAll('.k-fail')].map(p => p.textContent) })))
const pick = async (page, key) => { await page.selectOption('#fig-7-1 .controls select', key); return said(page) }

test('a sound picked is named as readings.json has it; cleared, the figure waits again', { skip }, async () => {
  const { page, errors, asked } = await open()
  assert.equal(await page.$eval('#fig-7-1', f => f.dataset.state), 'empty')
  assert.ok(!asked.some(u => /neural-(denoise|tag)/.test(u)), 'nothing fetched before a sound is given')
  const tone = await pick(page, 'tone')
  assert.deepEqual([tone.state, tone.word, tone.tags], ['named', 'telephone', 5], 'the first listener has no word, the tagger says telephone')
  const speech = await pick(page, 'speech')
  assert.deepEqual([speech.state, speech.word, speech.tags], ['named', 'speech', 0], 'the first listener\'s word, the tagger not asked')
  await page.click('#fig-7-1 .controls button')
  assert.equal(await page.$eval('#fig-7-1', f => f.dataset.state), 'empty')
  assert.deepEqual(errors, [])
  await page.close()
})

test('silence is said by level, nothing fetched', { skip }, async () => {
  const { page, errors, asked } = await open()
  const s = await pick(page, 'silence')
  assert.deepEqual([s.state, s.word], ['named', 'silence'])
  assert.ok(!asked.some(u => /neural-(denoise|tag)/.test(u)))
  assert.deepEqual(errors, [])
  await page.close()
})

test('a listener that cannot be loaded is named in a line, and the other still speaks', { skip }, async () => {
  const { page, errors } = await open('neural-denoise@')
  const s = await pick(page, 'tone')
  assert.deepEqual([s.state, s.word, s.fails.length], ['failed', 'telephone', 1])
  assert.match(s.fails[0], /^The first listener could not be loaded/)
  assert.deepEqual(errors, [])
  await page.close()
})

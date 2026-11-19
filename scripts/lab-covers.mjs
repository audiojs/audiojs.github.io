// The lab's pictures for the home: each article's thumbnail as the lab's front draws it (lab/index.html: a canvas an
// article, drawn in the page from the voice), taken off its canvas two device pixels to one where the lab draws that
// many (the spectrogram is one to one), and written as WebP: home/articles/<slug>.webp, 400 by 150; the first
// article's a band too, the part's whole width (<slug>-wide.webp, 1312 by 150). The home shows them where a form of
// its articles has pictures, and so loads none of the lab's scripts. Run after an article is added or its thumbnail
// changes: node scripts/lab-covers.mjs
import { createServer } from 'http'
import { mkdirSync, writeFileSync } from 'fs'
import { chromium } from 'playwright'
import { site, ROOT } from './serve.mjs'

const OUT = `${ROOT}/home/articles`, CARD = 400, BAND = 1312
const server = createServer(site)
await new Promise(r => server.listen(0, r))
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 })
await page.goto(`http://127.0.0.1:${server.address().port}/lab/`, { waitUntil: 'networkidle' })

// every thumbnail as wide as `width` says (the lab draws each to its box, on a resize), then each read off its
// canvas once it has ink on it: [slug, WebP]
const drawn = async width => {
  await page.addStyleTag({ content: `.experiments { display: block !important; } .experiments li { width: ${width}px !important; } .experiments li a { display: block !important; }` })
  await page.evaluate(() => dispatchEvent(new Event('resize')))
  await page.waitForFunction(width => [...document.querySelectorAll('.experiments canvas')].every(c => {
    if (c.clientWidth !== width || c.width < width) return false
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, [r, g, b] = d
    for (let i = 4; i < d.length; i += 4) if (d[i] !== r || d[i + 1] !== g || d[i + 2] !== b) return true
    return false
  }), width, { timeout: 30000 })
  return page.$$eval('.experiments li', lis => lis.map(li => [li.querySelector('a').pathname.split('/')[2], li.querySelector('canvas').toDataURL('image/webp', .92)]))
}

mkdirSync(OUT, { recursive: true })
const save = (name, url) => { const bytes = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(`${OUT}/${name}.webp`, bytes); console.log(`covers: ${name}.webp ${(bytes.length / 1024).toFixed(1)} KB`) }
for (const [slug, url] of await drawn(CARD)) save(slug, url)
const [[first, band]] = await drawn(BAND)
save(`${first}-wide`, band)

await browser.close()
server.close()

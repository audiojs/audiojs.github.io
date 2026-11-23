// node lab/deslop/cover.mjs cover.png, then cwebp -q 90 cover.png -o home/articles/deslop.webp: the article's picture
// for the home's list, 800 by 300, wordless as the others are: five generated tracks' tops in three parts (tones, noise,
// attacks: figure 3.1's bars, from readings.json), in the lab's panel inks
import { createRequire } from 'node:module'
import fs from 'node:fs'
const { chromium } = createRequire(new URL('../../', import.meta.url))('playwright')
const R = JSON.parse(fs.readFileSync(new URL('readings.json', import.meta.url))), rows = [...R.tops.generated].sort((a, b) => b.noise - a.noise).filter((_, i, all) => [0, 3, 7, 11, 13].includes(i))
const W = 400, H = 150, x0 = 18, w = W - 36
const bars = rows.map((t, i) => { const y = 15 + i * 28.5; let x = x0, out = ''; for (const [k, fill] of [['tones', '#636363'], ['noise', '#5cbacc'], ['attacks', '#2e2e2e']]) { const d = t[k] * w; out += `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(0, d - 1).toFixed(1)}" height="6" fill="${fill}"/>`; x += d } return out }).join('')
const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage()
await page.setContent(`<body style="margin:0;background:#1d1d1d"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bars}</svg></body>`)
await page.screenshot({ path: process.argv[2] ?? 'cover.png' })
await browser.close()
console.log(rows.map(t => `${t.name} ${t.noise}`).join(', '))

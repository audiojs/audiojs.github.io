// Browser check for the home, the modules page and the archive. On the home: its instrument is the audio playground,
// embedded (audiojs/audio under /audio/, served as npm run dev serves it, scripts/serve.mjs, from a checkout of it beside
// this one): the opening sound, a recording of the site's samples, opens by its path on the page's own ground, the parts the home turns off are gone, its
// scales lie within its sheet, its quick edits stand in sight as the chain over its picture, its sound's kind by its
// level, one added by the chain's field makes the sound and stands in the chain, and undo takes it back, a press on the page closes its menu; under
// the playground the suggested edits, in the page's columns, each its icon, a press making the editor's own edits; usage with
// no head, its name for a screen reader, its six ways a row of tabs on the dark, the one chosen the sheet's light, npm i
// audio first in the library's way, its contents and its references beside what it shows; the row scrolled sideways
// where twelve-cell tabs do not fit; a head's side on its line's first
// baseline at its right; the foot its columns alone; the sheet at wide windows, what is on it as wide as it less a
// margin at each side; a way down the page scrolled; the tools,
// every tool once on the sheet, a device of one size, its readouts true to their rules, its name under it, three across, four on a wide window, two on a phone, the shelves an index over it, nothing moving; the desktop app hidden; the CLI's door; the lab's articles, two across, three on a wide window, each its day and length over its name; the
// modules, after usage, before the tools: the catalogue's search and its categories as the tools' shelves, its families and libraries as the catalogue files
// them, a row each, its picture, what it does in a line, its packages folded under a chevron and its floater, at four widths; the comparison, the page's last part, a chart off the conformance suite's results, scrolled sideways, each column its tool's platform, what it does and covers, its features and speed folded; the FAQ folded in two columns, its answers' room growing and going; what audiojs is for, nothing under it; a part's head on one line at its top; the mark is drawn live and moves with
// the playground; the name is the mark and the word alone; in the menu a link's stripe runs under its label, as wide
// as it (4 px there, 1 px in a page), its ticks' widths a sine going left to right over ticks that stay put, standing
// where motion is reduced, and no other link of the home has one; npm i audio copies; the menu goes where it says; a
// phone's width scrolls only down; it is set in Geist, its code in Geist Mono. On the modules page: a category keeps its packages, a search the rows that hold every
// word, both in the address; every unit under one category; a dossier a page of its own, a technical file. The
// archived pages load whole. Needs the network for the archive's packages from esm.sh and the plots from jsDelivr.
// Run: node scripts/home-test.mjs
import { createServer } from 'http'
import { existsSync, readFileSync, readdirSync } from 'fs'
import { homedir } from 'os'
import { join, resolve } from 'path'
import { site, AUDIO } from './serve.mjs'

// the conformance suite's results, where the home's comparison is read from (scripts/compare-page.mjs)
const SUITE = join(resolve(process.env.AUDIO_ROOT || join(homedir(), 'projects/@audio')), 'test/results/latest.json')

let chromium
try { ({ chromium } = await import('playwright')) } catch { console.error('playwright is not installed: npm i -D playwright'); process.exit(2) }

// the site as npm run dev serves it: /audio/ from the checkout of audiojs/audio beside this one
const server = createServer(site)
await new Promise(r => server.listen(0, r))
const base = `http://127.0.0.1:${server.address().port}`

let failed = 0
// (the decode family's packages, as the catalogue lists them: what its row on the home opens)
const decoded = JSON.parse(readFileSync(new URL('../package/catalog.json', import.meta.url), 'utf8')).units.find(u => u.id === 'decode').kin.length
const check = (ok, msg) => { console.log((ok ? '  ok ' : '  FAIL ') + msg); if (!ok) failed++ }
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
// where a header's parts stand in the window: the name's left and top, the first section's left and top, GitHub's
// right; the home's, kept, for every other page's to be held to
const placed = () => { const r = q => document.querySelector(q).getBoundingClientRect(); return [r('.site-top .site-brand').left, r('.site-top .site-brand').top, r('.site-bar nav a').left, r('.site-bar nav a').top, innerWidth - r('.site-bar .site-gh').right] }
let home
// A rule on the home's sheet takes no room (home/index.css): a pseudo-element two pixels tall, its line on the lower
// (down a side, two wide, its line on the right one). ruled(e, side) reads the one over a thing, under it or at its
// left as its border was read: its width and its colour, none a 0 px transparent one
const rules = () => { window.ruled = (e, side = 'top') => {
  for (const ps of ['::before', '::after']) {
    const c = getComputedStyle(e, ps), h = parseFloat(c.height), w = parseFloat(c.width)
    if (c.content === 'none' || c.display === 'none' || c.position !== 'absolute') continue
    if (side === 'left') { if (w === 2 && c.borderRightWidth === '1px' && Math.abs(parseFloat(c.left) + 1) < .5) return { width: '1px', color: c.borderRightColor }; continue }
    if (h !== 2 || c.borderBottomWidth !== '1px') continue
    const at = parseFloat(c.top) + 1
    if (side === 'top' ? Math.abs(at) < .5 : Math.abs(at - e.getBoundingClientRect().height) < .5) return { width: '1px', color: c.borderBottomColor }
  }
  return { width: '0px', color: 'rgba(0, 0, 0, 0)' }
} }
// The opening's editor at rest: its sound in and what its script asks made (its first edit, auto(), takes seconds,
// the recording as it is drawn meanwhile): its length said and no work for eight looks running
const settled = p => p.waitForFunction(() => { const s = document.querySelector('.hero audio-repl')?.state; if (!s?.duration || s.working) return (window.__idle = 0, false); return (window.__idle = (window.__idle ?? 0) + 1) > 8 }, null, { timeout: 120000, polling: 100 }).catch(() => {})
const open = async (path, viewport = { width: 1440, height: 900 }) => {
  const context = await browser.newContext({ viewport, acceptDownloads: true })
  await context.addInitScript(rules)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base })
  const page = await context.newPage(), errors = [], missing = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => r.status() >= 400 && r.url().startsWith(base) && missing.push(r.url()))
  await page.goto(base + path)
  return { page, errors, missing, context }
}

try {
  console.log('/')
  {
    const { page, errors, missing, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
    // the embed's text (for where scripts don't run) never in sight: hidden before its script comes, then its skeleton
    check(await page.$eval('audio-repl pre', p => !p.checkVisibility({ visibilityProperty: true })), 'the embed\'s code text out of sight while it loads')
    const nav = await page.$$eval('.site-bar nav a', as => as.map(a => a.textContent + ' ' + a.getAttribute('href')).join(', '))
    // (on the home the menu leads to the sections' pages, as on every page: the parts of those names are not shown
    // there now, home/blocks.js)
    check(nav === 'library /library/, plugins /package/?plugins, editor /audio/playground/, utils /util/, packages /package/', `the menu, the sections' pages: ${nav}`)
    // its header on the dark the poster lies on (bar.css .on-dark), one line as tall as --head, no notch about its
    // menu; where its parts stand, kept: every other page's stand there too (placed, below)
    const top = await page.$eval('.site-bar', b => [b.classList.contains('on-dark'), getComputedStyle(b).backgroundColor, Math.round(b.querySelector('.site-top').getBoundingClientRect().height), getComputedStyle(b.querySelector('.site-menu')).backgroundColor])
    check(top.join() === 'true,rgba(0, 0, 0, 0),60,rgba(0, 0, 0, 0)', `its header on the dark, one line (${top.join(' ')})`)
    home = await page.evaluate(placed)
    // set in Geist, the header's own face; its code in Geist Mono
    const type = await page.evaluate(async () => { await document.fonts.ready; const face = q => getComputedStyle(document.querySelector(q)).fontFamily.split(',')[0].replace(/"/g, ''); return { faces: ['body', 'h1', '.lead', '.lab h3', '.site-bar nav a'].map(face), code: face('#start .first code'), loaded: document.fonts.check('16px Geist') && document.fonts.check('15px "Geist Mono"') } })
    check(type.faces.every(f => f === 'Geist') && type.code === 'Geist Mono' && type.loaded, `the home in Geist, its code in Geist Mono (${[...new Set(type.faces)].join(', ')}; ${type.code})`)
    // a link's stripe: a row of ticks under its label, one in each 8 px of it from its left edge, the site's one step
    // (bar.css --pulse, half a cell of the dots: the owner, 20 Nov, "each pulse is either fixed number of px (ideally
    // aligned with the dotgrid)"), whatever the label's width. Pointed
    // at, each tick as wide as a sine makes it, from a hairline to all but its room; half of the sine across the label,
    // so the row is heavy at one end and light at the other, and the weight runs left to right, the ticks staying where
    // they are, the same wherever in the link the pointer is
    const link = page.locator('.site-bar nav a[href="/package/"]'), width = await link.evaluate(a => a.getBoundingClientRect().width)
    const ticks = (at = link) => at.evaluate(a => { const b = a.getBoundingClientRect(); return [...a.querySelectorAll('.ticks i')].map(i => { const r = i.getBoundingClientRect(); return { x: Math.round((r.x + r.width / 2 - b.x) * 10) / 10, w: r.width } }) })
    // (a row: where it lies by its link; `hidden`, how far it is from in whole, the mean of what each tick still lacks
    // of its sine's width, in %; `clip`, anything slid over it)
    const row = (at = link) => at.evaluate(a => { const t = a.querySelector('.ticks'), r = t.getBoundingClientRect(), b = a.getBoundingClientRect(), come = [...t.children].map(i => { const c = parseFloat(getComputedStyle(i).scale); return Number.isNaN(c) ? 1 : c }); return { left: r.left - b.left, right: b.right - r.right, tall: r.height, drop: r.bottom - b.bottom, hidden: 100 * (1 - come.reduce((sum, c) => sum + c, 0) / come.length), clip: getComputedStyle(t).clipPath, running: getComputedStyle(t.firstChild).animationPlayState === 'running' } })
    // (the row sampled every 150 ms through more than a turn of its 1.8 s)
    const watch = async (at = link, n = 14) => { const seen = []; for (let k = 0; k < n; k++) seen.push(await ticks(at)), await page.waitForTimeout(150); return seen }
    const lb = await link.boundingBox(), my = lb.y + lb.height / 2
    await page.mouse.move(lb.x + 4, my), await page.waitForTimeout(700)
    const under = await row(), seen = await watch(), n = seen[0].length, room = 8, of = i => seen.map(r => r[i].w)
    check(n === Math.floor(width / 8) && seen[0].every((t, i) => Math.abs(t.x - (8 * i + 4)) < .15) && Math.abs(under.left) < .5 && Math.abs(under.right) < .5 && under.hidden === 0 && under.clip === 'none', `a stripe under the label, a tick each 8 px of it from its left, in whole, nothing slid over it: ${n} ticks over ${width.toFixed(1)} px`)
    check(seen[0].every((_, i) => Math.min(...of(i)) < room * .25 && Math.max(...of(i)) > room * .8 && Math.max(...of(i)) <= room + .01), `each tick from a hairline to all but its room (${of(0).map(w => w.toFixed(1)).join(' ')})`)
    check(seen.every(r => Math.max(...r.map(t => t.w)) - Math.min(...r.map(t => t.w)) > room * .3), 'the row heavy at one end, light at the other, all the while')
    // the heaviest tick's place, sample to sample: on to the right, but where it leaves the row's end and the next comes in
    const crest = seen.map(r => r.indexOf(r.reduce((m, t) => t.w > m.w ? t : m))), steps = crest.slice(1).map((c, k) => c - crest[k]).filter((d, k) => crest[k] > 0 && crest[k] < n - 1 && crest[k + 1] > 0)
    check(steps.length >= 3 && steps.every(d => d >= 0) && steps.some(d => d > 0), `the weight runs left to right (the heaviest: ${crest.join(' ')})`)
    check(seen.every(r => r.every((t, i) => t.x === seen[0][i].x)), 'and none of the ticks moves')
    await link.evaluate(a => a.querySelector('.ticks').dataset.kept = '1')
    await page.mouse.move(lb.x + lb.width - 4, my), await page.waitForTimeout(200)
    check(await link.evaluate(a => a.querySelector('.ticks').dataset.kept === '1') && (await row()).running, 'the pointer at the link\'s other end: the same row, running on')
    // let go, the sine holds as it was and the pulses thin to nothing from the left on, the right one last, so the row
    // goes off to its right (the owner, 20 Nov: "links disappear to the left - we need to make them disappear to the
    // right as well"); the row
    // is then taken out (each frame it is held in: how far in each tick is, and where its sine stands)
    await page.evaluate(() => { window.went = []; const a = document.querySelector('.site-bar nav a[href="/package/"]'), frame = () => { const t = a.querySelector('.ticks'); if (!t) return; if (getComputedStyle(t.firstChild).animationPlayState === 'paused') went.push([...t.children].map(i => [parseFloat(getComputedStyle(i).scale), i.getAnimations().find(m => m.animationName === 'stripe')?.currentTime])); requestAnimationFrame(frame) }; requestAnimationFrame(frame) })
    await page.mouse.move(0, 600), await page.waitForTimeout(900)
    const went = await page.evaluate(() => went)
    const thins = went.every((f, k) => !k || f.every(([c], i) => c <= went[k - 1][i][0] + .001)), held = went.every(f => f.every(([, at], i) => at != null && at === went[0][i][1])), fromRight = went.every(f => f.at(-1)[0] >= f[0][0] - .001) && went.some(f => f.at(-1)[0] > f[0][0] + .2)
    check(went.length > 3 && thins && held && fromRight && await link.evaluate(a => !a.querySelector('.ticks')) && await page.evaluate(() => !document.getAnimations().some(m => m.animationName === 'stripe' && !m.effect?.target?.closest('.site-load'))), `let go, the sine holds and its pulses thin to nothing, the left ones first, off to the right (${went.length} frames${thins ? '' : '; one grew'}${held ? '' : '; the sine ran on'}${fromRight ? '' : '; not from the left'}), then the row is taken out, no tick of it kept`)
    // let go and pointed at again before it has gone back (its going slowed, to be caught on its way): the row it had
    // stays, back in whole and running, and is not taken out. (A tick turned round comes back in the time of the part
    // of it that had gone, CSS Transitions 1 §3.1, after its own wait along the row: waited a turn of both and a little)
    await page.mouse.move(lb.x + 4, my), await page.waitForTimeout(700)
    await link.evaluate(a => { a.querySelector('.ticks').dataset.kept = '2'; document.documentElement.style.setProperty('--dur-short', '1s') })
    await page.mouse.move(0, 600), await page.waitForTimeout(400)
    const midway = await row()
    await page.mouse.move(lb.x + 4, my), await page.waitForTimeout(2300)
    const again = await link.evaluate(a => a.querySelector('.ticks')?.dataset.kept === '2') && await row()
    check(midway.hidden > 0 && midway.hidden < 100 && again && again.hidden === 0 && again.running, `let go and pointed at again on its way back (${Math.round(midway.hidden)} % gone): the same row, whole again and running`)
    await page.evaluate(() => document.documentElement.style.removeProperty('--dur-short'))
    await page.mouse.move(0, 600), await page.waitForTimeout(700)
    // reached by the keys, the same
    await link.focus(), await page.keyboard.press('Shift+Tab'), await page.keyboard.press('Tab'), await page.waitForTimeout(700)
    const keyed = await row(), run = [await ticks(), await page.waitForTimeout(300).then(() => ticks())]
    check(keyed.hidden === 0 && keyed.running && run[0].some((t, i) => Math.abs(t.w - run[1][i].w) > .3), 'reached by the keys, it runs the same')
    await page.keyboard.press('Escape'), await link.evaluate(a => a.blur())
    // a link pointed at the first time: its stripe comes in by its pulses alone, growing from its left on, as one made
    // before does (each frame: how far in each tick is)
    const fresh = page.locator('.site-bar nav a[href="/util/"]'), fb = await fresh.boundingBox()
    await page.evaluate(() => { window.grown = []; const tick = () => { const t = document.querySelector('.site-bar nav a[href="/util/"] .ticks'); if (t) grown.push([...t.children].map(i => parseFloat(getComputedStyle(i).scale))); if (grown.length < 60) requestAnimationFrame(tick) }; requestAnimationFrame(tick) })
    await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2), await page.waitForTimeout(1300)
    const grown = await page.evaluate(() => grown), share = f => f.reduce((sum, c) => sum + c, 0) / f.length
    check(grown.length > 5 && share(grown[0]) < .4 && share(grown.at(-1)) === 1 && grown.every((f, k) => !k || share(f) >= share(grown[k - 1]) - .001) && grown.every(f => f[0] >= f.at(-1) - .001) && grown.some(f => f[0] > f.at(-1) + .2), `pointed at the first time, its stripe comes in by its pulses, growing from its left on (in: ${grown.slice(0, 6).map(f => Math.round(100 * share(f))).join(' ')} … ${Math.round(100 * share(grown.at(-1) ?? [0]))} %)`)
    // the menu's stripe 4 px tall; and no other link of the home has one
    check(under.tall === 4 && Math.abs(under.drop - 3) < .5, `the menu's stripe 4 px tall, 3 px under its link's row (${under.drop.toFixed(1)})`)
    check(await page.$$eval('.ticked', ls => ls.every(l => l.closest('.site-bar nav, #over .shelf h3'))), 'no stripe under a link of the home but the menu\'s')
    await link.evaluate(a => a.style.fontSize = '24px'), await page.mouse.move(0, 600), await link.hover()
    const wider = await link.evaluate(a => [a.querySelectorAll('.ticks').length, a.querySelectorAll('.ticks i').length, a.getBoundingClientRect().width])
    check(wider[0] === 1 && wider[1] === Math.floor(wider[2] / 8), `its label grown to ${wider[2].toFixed(1)} px, its row made again to fit: ${wider[1]} ticks`)
    await link.evaluate(a => a.style.fontSize = '')
    await page.mouse.move(0, 600)
    // the name: the mark and the word, nothing after it
    const brand = await page.$eval('.site-top .site-brand', br => ({ text: br.textContent.trim(), parts: [...br.children].map(c => c.className).join(' '), shown: getComputedStyle(br.querySelector('.word')).visibility, room: br.querySelector('.word').getBoundingClientRect().width > 0, to: [br.getAttribute('href'), br.getAttribute('aria-label')].join() }))
    check(brand.text === 'audio' && brand.parts === 'logo word' && brand.shown === 'hidden' && brand.room && brand.to === '/,audiojs home', `the name: the mark and the word alone; on the home the mark in sight alone, the word out of sight and its room kept, so nothing of the header moves from page to page; the way home, named audiojs home (${JSON.stringify(brand)})`)
    await page.click('#start .demo[data-use="js"] .run > .install')
    check(await page.evaluate(() => navigator.clipboard.readText()) === 'npm i audio', 'npm i audio copies')
    // the tools, every one of the index once, in its shelf's order: each a device, a link to its page in the tools'
    // index, its picture as wide as it, its name under the picture (the tool is its link: its li holds the room after
    // it too, for the pointer to move the row there)
    // (the index, /util/, is this part on a page of its own now, scripts/section-pages.mjs: the tools there are, by the
    // sitemap, which scripts/util-pages.mjs writes from the pages it renders)
    const index = await (await fetch(base + '/util/')).text(), sitemap = await (await fetch(base + '/sitemap.xml')).text(), shelved = (sitemap.match(/\/util\/[\w-]+\/<\/loc>/g) ?? []).length
    const tiles = await page.$$eval('#tools .tiles > li', ls => ls.map(l => { const a = l.querySelector('a'), fig = a.querySelector('svg.pic'), at = fig.getBoundingClientRect(), on = a.getBoundingClientRect(), name = a.querySelector('.t-name'), nm = name.getBoundingClientRect()
      return { slug: a.getAttribute('href').split('/')[2], name: name.textContent, view: fig.getAttribute('viewBox'), parts: fig.querySelectorAll('*').length, wide: Math.abs(at.width - on.width) <= 1 && at.top - on.top < 1, under: nm.top >= at.bottom - .5 && nm.top < on.bottom && Math.abs(nm.left - on.left) < 1 && parseFloat(getComputedStyle(name).fontSize) >= 11 } }))
    check(tiles.length === shelved && shelved >= 8 && new Set(tiles.map(t => t.slug)).size === tiles.length && tiles.every(t => sitemap.includes(`/util/${t.slug}/</loc>`) && index.includes(`<a href="/util/${t.slug}/"`) && t.name && t.wide && t.under), `all ${tiles.length} tools once, each a device to its page in the index, its picture as wide as it, its name under the picture`)
    // (the pictures: home/pictures/panel.js draws them, a tool's by its slug; named on the block, its stylesheet in
    // the head, each as it draws it, one box for all; no two alike; what is written in one its numbers, and its words
    // the ones listed for it here, no other: a label, a value in the tool's own terms, a unit, a format's name, a
    // note's name)
    const set = await page.$eval('.utils', u => u.dataset.pics), linked = await page.$$eval(`link[href="/home/pictures/${set}.css"]`, ls => ls.map(l => [l.getAttribute('href'), !!l.sheet?.cssRules.length]).join())
    const { default: written } = await import(`../home/pictures/${set}.js`), drawn = m => (m.match(/<[a-z]/g) ?? []).length
    const WORDS = {
      'convert-audio': 'WAV MP3 kbps', 'extract-audio': 'MP4 MP3 kbps', 'video-audio': 'AAC MP4', 'midi-to-mp3': 'MID MP3 kbps', 'audio-to-midi': 'MID',
      'loudness': 'PODCAST LUFS', 'lossless-check': 'CUTOFF kHz LOSSY', 'key-bpm': 'A C D E minor major sure B F G', 'bpm': 'TEMPO BPM STEADY', 'tuner': 'A4 Hz cents A', 'spectrogram': 'LINEAR STFT',
      'measure': 'SWEEP s RESPONSE', 'latency': 'ROUND TRIP ms', 'transcribe': '', 'denoise': 'omlsa noise under speech', 'dewow': 'PARTIALS SPEED', 'pitch-tempo': 'PITCH st TEMPO',
      'desilence': 'PAUSES s', 'vocal-remover': 'KARAOKE', 'stem-splitter': 'SCNet vocals drums bass other', 'prosody': 'A3 G♯3 A♯3 G3 Hz F3 C3 C4 G4', 'metronome': 'BPM', 'recorder': '', 'tone-generator': 'A4 C♯5 E5 Hz dBFS'
    }
    const NUM = /^[+−-]?[\d.,:]+[k%¢]?$/, SIGN = /^[\/&%¢]$/
    const texts = slug => [...written.pictures[slug].svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m => m[1].replace(/&lt;/g, '<').replace(/&amp;/g, '&'))
    const readouts = Object.keys(written.pictures).flatMap(texts)
    const worded = Object.keys(written.pictures).flatMap(slug => texts(slug).flatMap(r => r.split(/[\s→–<>=]+/)).filter(w => w && !NUM.test(w) && !SIGN.test(w) && !(WORDS[slug] ?? '').split(' ').includes(w)).map(w => `${slug}: ${w}`))
    const foreign = Object.values(written.pictures).filter(p => /<(tspan|foreignObject|image|linearGradient|radialGradient)\b/.test(p.svg)).length
    // (the head's group to its own closing tag: a sign drawn in it, the loudness check's cross and check before its
    // label, is a group of its own that closes before the label)
    const head = svg => { const from = svg.indexOf('<g class="chrome">'); if (from < 0) return ''; let depth = 0; for (const m of svg.slice(from).matchAll(/<(\/?)g\b[^>]*>/g)) { depth += m[1] ? -1 : 1; if (!depth) return svg.slice(from, from + m.index) } return '' }
    const unlabelled = Object.entries(written.pictures).filter(([, p]) => !/<text\b/.test(head(p.svg))).map(([slug]) => slug)
    // (every wave, path.wv: its loudest bar one of the three sizes, WAVE's, and each bar as far over its line as under it)
    const sizes3 = Object.values((await import(`../home/pictures/${set}.js`)).WAVE ?? {}), waves = Object.entries(written.pictures).flatMap(([slug, p]) => [...p.svg.matchAll(/<path class="wv[^"]*" d="([^"]*)"/g)].map(([, d]) => {
      const bars = [...d.matchAll(/M([\d.]+) ([\d.]+)V([\d.]+)/g)].map(([, , a, b]) => [+a, +b]), mid = (bars[0][0] + bars[0][1]) / 2
      return { slug, peak: Math.max(...bars.map(([a, b]) => (b - a) / 2)), even: bars.every(([a, b]) => Math.abs((a + b) / 2 - mid) < .02) }
    }))
    const offWaves = waves.filter(w => !w.even || !sizes3.some(v => Math.abs(w.peak - v) < .02)).map(w => `${w.slug} ${w.peak.toFixed(1)}${w.even ? '' : ', off its line'}`)
    check(sizes3.length === 3 && waves.length >= 20 && !offWaves.length, `one wave in all ${waves.length}: its loudest bar ${sizes3.join(', ')} units each way, alone, in two lanes, in four; every bar as far over its line as under it${offWaves.length ? `; not ${offWaves.join(', ')}` : ''}`)
    const alike = tiles.length - new Set(Object.values(written.pictures).map(p => p.svg)).size, sizes = [...new Set(tiles.map(t => t.view))]
    check(written.name === set && linked === `/home/pictures/${set}.css,true` && tiles.map(t => t.slug).sort().join() === Object.keys(written.pictures).sort().join() && tiles.every(t => t.view === written.pictures[t.slug].viewBox && t.parts === drawn(written.pictures[t.slug].svg)) && sizes.length === 1 && !alike && readouts.length >= 23 && !worded.length && !foreign && !unlabelled.length, `the pictures "${set}", its stylesheet loaded, each as it draws it, one box for all (${sizes.join(' | ')}), ${alike || 'no'} two alike; ${readouts.length} readouts, ${worded.length ? `words not listed for their device: ${worded.join(', ')}` : 'every word one listed for its device'}; every device a label at its head${unlabelled.length ? `, but ${unlabelled.join(', ')}` : ''}; no gradient`)
    // a picture's classes its own, the tools' and the modules': none of them one the page styles where it stands bare
    // (each beside a plain element out of the block, every property the same)
    const bare = await page.evaluate(async names => {
      const classes = new Set()
      for (const n of names) for (const { svg } of Object.values((await import(`/home/pictures/${n}.js`)).default.pictures)) for (const [, c] of svg.matchAll(/class="([^"]+)"/g)) c.split(/\s+/).forEach(k => k && classes.add(k))
      const host = document.body.appendChild(document.createElement('div'))
      host.innerHTML = `<svg><g id="plain"><rect/></g>${[...classes].map(c => `<g class="${c}"><rect/></g>`).join('')}</svg>`
      const plain = getComputedStyle(host.querySelector('#plain')), keys = [...plain]
      const hit = [...classes].filter(c => { const cs = getComputedStyle(host.querySelector(`g.${CSS.escape(c)}`)); return keys.some(k => cs[k] !== plain[k]) })
      host.remove()
      return { count: classes.size, hit }
    }, [set, 'modules'])
    check(bare.count > 10 && !bare.hit.length, `the pictures' ${bare.count} classes their own (the tools', the modules'), none styled by the page bare${bare.hit.length ? `: ${bare.hit.join(', ')}` : ''}`)
    // the tools at rest stand still: no device moves till it is pointed at; pointed at, each of them does what its tool
    // does (home/pictures/panel.css, Motion) and goes on doing it as long as it is pointed at, a motion in it with no
    // end (so still moving 3 s on, and after), and stands again when the pointer leaves (with motion reduced, none:
    // below)
    const moving = (slug = '') => page.evaluate(slug => document.getAnimations().filter(m => m.animationName && m.effect?.target?.closest?.('.utils') && (!slug || m.effect.target.closest('a')?.getAttribute('href') === `/util/${slug}/`)).map(m => m.effect.getComputedTiming().endTime === Infinity), slug)
    await page.mouse.move(0, 600)
    const still = (await moving()).length, unmoved = [], ending = []
    for (const a of await page.locator('#tools .tiles a').all()) {
      const slug = (await a.getAttribute('href')).split('/')[2]
      await a.hover(), await page.waitForTimeout(60)
      const now = await moving(slug)
      if (!now.length) unmoved.push(slug); else if (!now.includes(true)) ending.push(slug)
    }
    await page.mouse.move(0, 600), await page.waitForTimeout(100)
    const after = (await moving()).length
    check(still === 0 && !unmoved.length && !ending.length && after === 0, `the tools stand still at rest (${still} moving); pointed at, every device moves and goes on moving${unmoved.length ? `, but ${unmoved.join(', ')} not at all` : ''}${ending.length ? `, but ${ending.join(', ')} to an end` : ''}; let go, all still again (${after})`)
    // and how each goes once pointed at (home/pictures/panel.css, Motion): it begins at once at its own beginning, plays,
    // and cuts back to its beginning, or moves back where the owner asked; what it says true at each moment to what its
    // figure shows then. A pass that works as the sound runs, as written, a stream: its caret still at the middle, what
    // runs moving on to the right smoothly at one pace, 24 units a second (a quarter of its period in a quarter of its
    // round), a wave's bars standing still under its outline; one that takes the whole sound, a swipe as written (.swept),
    // its caret at the field's left edge at once, passing, held at the right edge, its strips still; every one a swipe
    // on the tools' key (?tools=swipe, below)
    const go = async slug => { await page.locator(`#tools .tiles a[href="/util/${slug}/"]`).hover(); await page.waitForTimeout(30); return page.locator(`#tools .tiles a[href="/util/${slug}/"] svg.pic`) }
    const paused = async (slug, f) => (await go(slug)).evaluate(f)
    // (in the page: a device's motions paused, set to a time; what is in sight, neither faded nor hidden; what its
    // readouts say then; a group's transform; how far a written group is written, in %)
    await page.evaluate(() => { window.motion = svg => {
      const all = svg.closest('a').getAnimations({ subtree: true }).filter(a => a.animationName), cs = e => getComputedStyle(e)
      all.forEach(a => a.pause())
      const seen = e => +cs(e).opacity > .5 && cs(e).visibility !== 'hidden'
      return { all, seen, at: t => all.forEach(a => a.currentTime = t), said: sel => [...svg.querySelectorAll(sel)].filter(seen).map(e => e.textContent).join(), mx: sel => new DOMMatrix(cs(typeof sel === 'string' ? svg.querySelector(sel) : sel).transform), wrote: e => { const m = cs(e).clipPath.match(/inset\((\S+)(?: (\S+))?/); return m ? 100 - parseFloat(m[2] ?? m[1]) : 100 } }
    } })
    const STREAMS = ['convert-audio', 'extract-audio', 'video-audio', 'midi-to-mp3', 'audio-to-midi'], SWEPT = ['denoise', 'dewow', 'vocal-remover', 'stem-splitter'], CARETS = [...STREAMS, ...SWEPT], passes = []
    // (a swipe: the caret at the field's left edge at once, in sight throughout, passing, held at the right edge, what
    // runs still; no fade)
    await page.evaluate(() => { window.swipe = svg => {
      const head = svg.querySelector('.playhead'), all = svg.closest('a').getAnimations({ subtree: true }).filter(a => a.animationName), half = parseFloat(getComputedStyle(head).getPropertyValue('--half')), x = t => { all.forEach(a => a.currentTime = t); return new DOMMatrix(getComputedStyle(head).transform).e }
      all.forEach(a => a.pause())
      const start = x(0), mid = x(3600 * .3), held = x(3600 * .9), faded = all.some(a => a.effect.getKeyframes().some(k => k.opacity !== undefined))
      return [Math.abs(start + half) > .5 && `at ${start.toFixed(1)} at once`, !(mid > -half && mid < half) && 'not passing', Math.abs(held - half) > .5 && 'not held at the right edge', faded && 'a fade', ![...svg.querySelectorAll('.flow')].every(f => !f.getAnimations().length) && 'strips moving'].filter(Boolean).join(', ')
    } })
    for (const slug of SWEPT) passes.push([slug, await paused(slug, svg => (svg.querySelector('.swept') ? '' : 'not swept, ') + swipe(svg))])
    for (const slug of STREAMS) passes.push([slug, await paused(slug, svg => {
      const { at } = motion(svg), flows = [...svg.querySelectorAll('.flow')], off = []
      if (svg.querySelector('.playhead').getAnimations().length) off.push('the caret moves')
      if (flows.length < 2) off.push(`${flows.length} strips`)
      if (svg.querySelector('.flow :is(path.wv, path.dotted)')) off.push('bars in what runs')
      for (const f of flows) {
        const P = parseFloat(getComputedStyle(f).getPropertyValue('--P')), T = parseFloat(getComputedStyle(f).getPropertyValue('--T')) * 1000, x = t => { at(t); return new DOMMatrix(getComputedStyle(f).transform).e }, [a, q, h] = [x(0), x(T / 4), x(T / 2)]
        // (a noise's specks, .by, by whole dots: on the bars' pitch, within one step of the even pace)
        const by = f.matches('.by'), on = v => !by || Math.abs(v / 2 - Math.round(v / 2)) < .01, tol = by ? 2 : .05
        if (Math.abs(a) > .01 || Math.abs(q - P / 4) > tol || Math.abs(h - P / 2) > tol || !on(q) || !on(h)) off.push(`a strip at ${a.toFixed(2)}, ${q.toFixed(2)} a quarter round on, ${h.toFixed(2)} half (its period ${P})`)
      }
      return off.join(', ')
    })])
    // (the tuner: at the head's left the note it tunes to, still; its cents the needle's, each 0.1 s, in the page's own
    // form; the needle swinging, never stepping)
    const tuner = await paused('tuner', svg => {
      const { at, said, mx } = motion(svg), unit = (108 - 14 - 12) / 50, off = [], show = c => `A4 440 Hz,${c > 0 ? '+' : ''}${c.toFixed(0)} cents`
      const reading = () => [...svg.querySelectorAll('.chrome > text, .chrome .says > text')].filter(e => +getComputedStyle(e).opacity > .5 && getComputedStyle(e).visibility !== 'hidden').map(e => e.textContent).join()
      for (const t of [55, 430, 905, 1340, 1745]) { at(Math.floor(t / 100) * 100); const c = 3 + mx('.waver').e / unit; at(t); const s = reading(); if (s !== show(c)) off.push(`${t} ms ${s}, the needle at ${c.toFixed(2)}`) }
      const a = svg.querySelector('.waver').getAnimations()[0]
      return { off: off.join('; '), swings: !!a && a.effect.getKeyframes().every(k => !/step/.test(k.easing)) && a.effect.getComputedTiming().easing !== 'step-end' }
    })
    // (the key finder's rows, A B C D E F G: the longest under each reading, C, E, D, then A again; a reading lit on the
    // wheel and in its row at one instant, every 100 ms of the round)
    const key = await paused('key-bpm', svg => {
      const { at } = motion(svg), rows = [...svg.querySelectorAll('.try')], turns = [...svg.querySelectorAll('.turn')], by = {}
      for (const e of turns) (by[getComputedStyle(e).getPropertyValue('--k').trim()] ??= []).push(e)
      let apart = 0
      for (let t = 0; t < 5600; t += 100) { at(t); for (const es of Object.values(by)) { const os = es.map(e => +getComputedStyle(e).opacity); if (Math.max(...os) - Math.min(...os) > .02) apart++ } }
      // (and under each reading the wheel re-lit, the brightest wedge its key's note, and the head naming it and how sure)
      const shades = [...svg.querySelectorAll('.shade')], WHEEL = 'C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' '), heads = [], wheel = []
      for (const t of [1200, 2600, 4000, 5400]) { at(t); const os = shades.map(e => +getComputedStyle(e).opacity); wheel.push(WHEEL[os.indexOf(Math.max(...os))]); heads.push([...svg.querySelectorAll('.chrome .says > text')].filter(e => +getComputedStyle(e).opacity > .5 && getComputedStyle(e).visibility !== 'hidden').map(e => e.textContent).join(' ')) }
      const named = heads.join(' | ') === 'C major 98% sure | E minor 96% sure | D minor 96% sure | A minor 98% sure', lit = wheel.join('') === 'CEDA'
      return [1200, 2600, 4000, 5400].map(t => { at(t); const ws = rows.map(r => r.getBoundingClientRect().width); return 'ABCDEFG'[ws.indexOf(Math.max(...ws))] }).join('') + (apart ? `, ${apart} moments a row lit apart from the wheel` : '') + (lit ? '' : `, the wheel brightest at ${wheel.join(' ')}`) + (named ? '' : `, its head ${heads.join(' | ')}`)
    })
    // (the metronome: counting, its beat lit in the cyan to the next, so one, and one alone, lit at every moment)
    const count = await paused('metronome', svg => {
      const { at, said } = motion(svg), beats = [...svg.querySelectorAll('.beat path')], grows = beats.some(b => b.getAnimations().some(a => a.effect.getKeyframes().some(k => k.transform)))
      at(0); const hot = getComputedStyle(beats[0]).stroke, lit = []
      for (let t = 0; t < 2000; t += 50) { at(t); lit.push(beats.filter(b => getComputedStyle(b).stroke === hot).length) }
      return [250, 750, 1250, 1750].map(t => { at(t); return said('.chrome .says > text') }).join(' | ') + (grows ? ', a beat growing' : '') + (lit.every(k => k === 1) ? '' : `, lit ${[...new Set(lit)].join(' or ')} at once`)
    })
    // (the tempo changer: from the tune as it was, its pitch raised alone, then its tempo drawn together alone, held,
    // then both moved back together, each readout changing on its way; the owner's way back as a move)
    const apart = await paused('pitch-tempo', svg => {
      const { at, said, mx } = motion(svg), s = +getComputedStyle(svg.querySelector('.tight')).getPropertyValue('--s'), dy = parseFloat(getComputedStyle(svg.querySelector('.rise')).getPropertyValue('--dy')), T = 4800
      const st = t => { at(t); return { y: mx('.rise').f, k: mx('.tight').a, said: said('.chrome .says > text') } }, near = (a, b) => Math.abs(a - b) < .02, mid = (v, a, b) => v > Math.min(a, b) + .01 && v < Math.max(a, b) - .01
      const [was, rising, up, drawing, done, back, end] = [0, .07, .25, .36, .7, .83, .97].map(p => st(T * p))
      return s > 1 && near(was.y, dy) && near(was.k, s) && was.said === 'PITCH 0 st,TEMPO 100 %' && mid(rising.y, 0, dy) && near(rising.k, s) && near(up.y, 0) && near(up.k, s) && up.said === 'PITCH +3 st,TEMPO 100 %' && near(drawing.y, 0) && mid(drawing.k, 1, s) && near(done.y, 0) && near(done.k, 1) && done.said === 'PITCH +3 st,TEMPO 125 %' && mid(back.y, 0, dy) && mid(back.k, 1, s) && near(end.y, dy) && near(end.k, s) && end.said === 'PITCH 0 st,TEMPO 100 %'
    })
    // (the tone: its sine and its readout, gliding to C♯5, held, to E5, held, back to A4, held, each note held alike)
    const together = await paused('tone-generator', svg => {
      const { at, said, mx } = motion(svg), held = { '1.000': 0, '0.794': 0, '0.667': 0 }
      for (let t = 5; t < 3600; t += 10) { at(t); const k = mx('.glide').a.toFixed(3); if (k in held) held[k] += 10 }
      const alike = Math.max(...Object.values(held)) - Math.min(...Object.values(held)) <= 30
      return [.03, .25, .5, .72, .9].map(p => { at(3600 * p); const k = mx('.glide').a; return `${(k > .668 && k < .793) || (k > .7945 && k < .9995) ? 'between' : k.toFixed(3)} ${said('.chrome .says > text')}` }).join(' | ') + (alike ? '' : `, held unlike (${Object.values(held).join(', ')} ms)`)
    })
    // (the meter and normaliser: the gain applied at once, the take's wave growing 10^(gain/20) times to its size, the
    // meter's bar rising from the take's level to the target, the head's reading the bar's level each 0.1 s, and after
    // the spec's name its verdict as a sign, a cross as measured, a check once the reading is within −17 to −15)
    const measured = await paused('loudness', svg => {
      const { at, said, mx } = motion(svg), L = -23.4, TARGET = -16, T = 3600, gain = TARGET - L, lufs = k => -40 + k * (L + 40), off = [], shown = []
      const seen = e => +getComputedStyle(e).opacity > .5 && getComputedStyle(e).visibility !== 'hidden', sign = () => [...new Set([...svg.querySelectorAll('.chrome :is(.fails, .meets)')].filter(seen).map(e => e.classList.contains('meets') ? 'check' : 'cross'))].join()
      const state = t => { at(t); return { wave: mx('.gain').d, level: lufs(mx('.level').d), head: sign() } }
      const readout = () => [...new Set([...svg.querySelectorAll('.chrome .says > text')].filter(seen).map(e => e.textContent))].join()
      // (the reading the bar's level at its 0.1 s, to its tenth: within half a tenth and the engines' easing apart)
      for (let k = 0; k < 15; k++) { at(k * 100); const want = lufs(mx('.level').d); at(k * 100 + 50); const got = readout(); shown.push(got); if (Math.abs(+got.replace('−', '-').replace(' LUFS', '') - want) > .06) off.push(`${k * 100 + 50} ms ${got}, the bar at ${want.toFixed(2)} LUFS`) }
      const [first, after] = [state(0), state(.6 * T)]
      let turned = true
      // (a value said for longer than half the loop is said by two copies, one after the other: the same words)
      for (let k = 0; k < 36; k++) { at(k * 100 + 37); const r = +readout().replace('−', '-').replace(' LUFS', ''); if (sign() !== (r >= -17 && r <= -15 ? 'check' : 'cross')) turned = false }
      const sized = turned && Math.abs(first.wave - 10 ** (-gain / 20)) < .002 && Math.abs(first.level - L) < .05 && first.head === 'cross' && Math.abs(after.wave - 1) < .002 && Math.abs(after.level - TARGET) < .05 && after.head === 'check' && readout() === '−16.0 LUFS'
      return { said: [...new Set(shown)].join(' '), off: off.join('; '), sized }
    })
    const ticking = await paused('recorder', svg => { const { at, said, mx } = motion(svg); at(1000); const x = mx('.take').e; return [500, 1500, 2500, 3500].map(t => { at(t); return said('.chrome .says > text') }).join() + (Math.abs(x + 14) > .05 ? `, the take at ${x.toFixed(2)} 1 s in` : '') })
    // (written as the tool reads: the latency's heard chirp up to the caret, its delay marked only once the heard chirp
    // has begun; the measure's response as far as the sweep has reached, 20 × 1000^(t/3) Hz at t s on its log axis; the
    // words' boxes up to the caret)
    const heard = await paused('latency', svg => {
      const { at, said, mx, wrote } = motion(svg), write = svg.querySelector('.write'), scan = svg.querySelector('.scan'), grows = svg.querySelector('.grows'), late = 3000 * 34 / 150
      const drawn = t => { at(t); return wrote(grows) }, value = t => { at(t); return said('.chrome .says > text') }
      at(1500); const together = Math.abs(wrote(write) - mx(scan).e / parseFloat(getComputedStyle(scan).getPropertyValue('--span')) * 100) < .5
      const growing = drawn(late + 200)
      return drawn(late - 40) === 0 && growing > 5 && growing < 95 && drawn(1100) === 100 && value(1040) === '' && value(1120) === '34.0 ms' && value(3960) === '34.0 ms' && together
    })
    const swept = await paused('measure', svg => { const { at, wrote } = motion(svg), write = svg.querySelector('.write'), b = write.querySelector('.span').getBBox(), fx = f => 114 + 88 * Math.log(f / 30) / Math.log(20000 / 30); return [750, 1500, 2250].every(t => { at(t); return Math.abs(b.x + b.width * wrote(write) / 100 - fx(20 * 1000 ** (t / 3000))) < .3 }) })
    const read = await paused('transcribe', svg => { const { at, mx, wrote } = motion(svg), write = svg.querySelector('.write'), scan = svg.querySelector('.scan'); return [600, 1500, 2400].every(t => { at(t); const c = mx(scan).e / parseFloat(getComputedStyle(scan).getPropertyValue('--span')) * 100; return Math.abs(wrote(write) - c) < .5 && Math.abs(c - t / 30) < .5 }) })
    // (the silence remover: its pauses closed, held, and opened again to their whole length as a move, the owner's)
    const opened = await paused('desilence', svg => { const { at, mx } = motion(svg), p = [...svg.querySelectorAll('.piece')].at(-1), dx = parseFloat(getComputedStyle(p).getPropertyValue('--dx')), x = t => { at(t); return mx(p).e }; return Math.abs(x(3600 * .4) - dx) < .05 && x(3600 * .72) < -.5 && x(3600 * .72) > dx + .5 && Math.abs(x(3600 * .95)) < .05 })
    // (the prosody's syllable dragged without a stop, its readouts naming the semitone it is nearest at each moment)
    const dragged = await paused('prosody', svg => {
      const { at, said, mx } = motion(svg), rh = (122 - 32 - 2) / 26, NAME = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], off = [], ys = []
      for (let t = 25; t < 4800; t += 100) {
        at(t); const y = mx('.drag').f, v = 57 - y / rh, m = Math.round(v), name = NAME[m % 12] + (Math.floor(m / 12) - 1), s = said('.chrome .says > text'); ys.push(y)
        if (Math.abs(v - Math.floor(v) - .5) > .02 && !(s.startsWith(name + ' ') && s.endsWith('→ ' + name))) off.push(`${t} ms ${s} at ${v.toFixed(2)}`)
      }
      return { off: off.join('; '), still: ys.filter((y, i) => i > 1 && Math.max(y, ys[i - 1], ys[i - 2]) - Math.min(y, ys[i - 1], ys[i - 2]) < .01).length }
    })
    await page.mouse.move(0, 600)
    const stray = passes.filter(([, off]) => off)
    check(!stray.length && !tuner.off && tuner.swings && key === 'CEDA' && count === '1 / 4 | 2 / 4 | 3 / 4 | 4 / 4' && apart && together === 'between A4 440 Hz | 0.794 C♯5 554.4 Hz | 0.667 E5 659.3 Hz | between E5 659.3 Hz | 1.000 A4 440 Hz' && !measured.off && measured.sized && opened && ticking === '0:07,0:08,0:09,0:10' && heard && swept && read && !dragged.off && !dragged.still, `pointed at, each at once from its beginning, true to its figure: a pass a stream, its caret still, what runs moving on smoothly at 24 units a second over still bars, or swept, its caret passing over still strips (${STREAMS.length} and ${SWEPT.length} devices${stray.length ? `, but ${stray.map(([s, o]) => `${s} ${o}`).join('; ')}` : ''}); the tuner's note still, its cents the needle's each 0.1 s${tuner.off ? ` (but ${tuner.off})` : ''}; the key finder's likeliest row, its brightest wheel note and its head under each reading, its row lit with the wheel (${key}); the metronome counting by colour alone, one beat lit always (${count}); the tempo changer's pitch then its tempo from the tune as it was, then both back together (${apart}); the tone's glides, each note held alike, and its readout (${together}); the normaliser's take grown by its gain, its meter's bar risen to the target, the head's reading the bar's level each 0.1 s and the podcast spec's verdict on it as a sign, a cross, then a check (${measured.said}${measured.off ? `; but ${measured.off}` : ''}${measured.sized ? '' : ', the gain not applied as computed'}); the pauses closed and opened again (${opened}); the recorder counting, its take running on smoothly (${ticking}); the latency's heard chirp written with its caret, its delay drawn once it has begun and its value said once drawn (${heard}); the response drawn as far as the sweep has reached (${swept}); the words' boxes with the caret (${read}); the syllable dragged on without a stop (${dragged.still} stops), its readouts the semitone it is nearest${dragged.off ? ` (but ${dragged.off})` : ''}`)
    // the caret devices' other motion, a swipe, on the tools' key (?tools=swipe): the caret at the field's left edge at
    // once, in sight throughout, then passing over still strips to the right edge, the result written behind it
    {
      const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library&tools=swipe', { width: 1440, height: 900 })
      await other.waitForFunction(() => document.querySelector('#tools')?.dataset.variant === 'swipe', null, { timeout: 5000 }).catch(() => {})
      const swiped = []
      await other.evaluate(() => { window.swipe = svg => {
        const head = svg.querySelector('.playhead'), all = svg.closest('a').getAnimations({ subtree: true }).filter(a => a.animationName), half = parseFloat(getComputedStyle(head).getPropertyValue('--half')), x = t => { all.forEach(a => a.currentTime = t); return new DOMMatrix(getComputedStyle(head).transform).e }
        all.forEach(a => a.pause())
        const start = x(0), mid = x(3600 * .3), held = x(3600 * .9), faded = all.some(a => a.effect.getKeyframes().some(k => k.opacity !== undefined))
        return [Math.abs(start + half) > .5 && `at ${start.toFixed(1)} at once`, !(mid > -half && mid < half) && 'not passing', Math.abs(held - half) > .5 && 'not held at the right edge', faded && 'a fade', ![...svg.querySelectorAll('.flow')].every(f => !f.getAnimations().length) && 'strips moving'].filter(Boolean).join(', ')
      } })
      for (const slug of CARETS) { await other.locator(`#tools .tiles a[href="/util/${slug}/"]`).hover(); await other.waitForTimeout(30); swiped.push(await other.locator(`#tools .tiles a[href="/util/${slug}/"] svg.pic`).evaluate(svg => swipe(svg))) }
      const amiss = swiped.map((w, i) => w && `${CARETS[i]} ${w}`).filter(Boolean)
      check(!amiss.length, `as a swipe (?tools=swipe): the caret at the field's left edge at once, no fade, passing over still strips and held at the right edge (${swiped.length} devices${amiss.length ? `, but ${amiss.join('; ')}` : ''})`)
      await context.close()
    }
    // every device's first moments and its loop, off its pixels at 2x (each frame a screenshot of the device, every
    // motion of it set to the frame's time) and off its motions: something in it moves at once (its frame at 0.1 s not
    // its frame as it is pointed at), and what moves then is the motion itself, no fade before it (a shape moved, cut,
    // written or coloured, not only faded in or out); and none goes back to where it began: no motion's last move is its
    // first played backwards, none runs to and fro. At 2x pixels: at 1x Chromium draws a group a transform moves as a
    // layer of its own, soft while it moves. A pixel has changed where a channel of it is more than 40 off every pixel
    // within one of its place in the first frame: a layer drawn at another sub-pixel phase moves an edge by less than a
    // pixel, a step of motion by more. Two kinds of device stand apart by the owner's word: the metronome, its first beat
    // the one lit at rest, moves at its second, half a second in ("there's always must be one blue item"); the silence
    // remover and the tempo changer move back to where they began ("animate back to full width", "move both scale/shift
    // together")
    const LATER = { metronome: 600 }, BACK = ['desilence', 'pitch-tempo']
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }), sharp = await context.newPage()
      await sharp.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library'), await sharp.evaluate(() => document.fonts.ready)
      const pixels = async b64 => sharp.evaluate(async src => { const img = new Image(); img.src = 'data:image/png;base64,' + src; await img.decode(); const k = new OffscreenCanvas(img.width, img.height).getContext('2d'); k.drawImage(img, 0, 0); return { w: img.width, px: [...k.getImageData(0, 0, img.width, img.height).data].filter((_, i) => i % 4 !== 3) } }, b64)
      const firsts = []
      for (const a of await sharp.locator('#tools .tiles a').all()) {
        const slug = (await a.getAttribute('href')).split('/')[2], pic = a.locator('svg.pic')
        await a.scrollIntoViewIfNeeded(), await a.hover(), await sharp.waitForTimeout(20)
        const at = async t => { await a.evaluate((e, t) => e.getAnimations({ subtree: true }).filter(m => m.animationName).forEach(m => { m.pause(); m.currentTime = t }), t); return pixels((await pic.screenshot()).toString('base64')) }
        const [first, then] = [await at(0), await at(LATER[slug] ?? 100)], { w, px: was } = first, h = was.length / 3 / w, lo = new Uint8Array(was.length).fill(255), hi = new Uint8Array(was.length)
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= w || v >= h) continue
          for (let c = 0; c < 3; c++) { const i = (y * w + x) * 3 + c, o = was[(v * w + u) * 3 + c]; if (o < lo[i]) lo[i] = o; if (o > hi[i]) hi[i] = o }
        }
        let moved = 0
        for (let i = 0; i < then.px.length; i += 3) if ([0, 1, 2].some(c => then.px[i + c] < lo[i + c] - 40 || then.px[i + c] > hi[i + c] + 40)) moved++
        const how = await a.evaluate((e, later) => {
          const all = e.getAnimations({ subtree: true }).filter(m => m.animationName), SKIP = ['offset', 'computedOffset', 'easing', 'composite', 'opacity', 'visibility']
          const props = m => [...new Set(m.effect.getKeyframes().flatMap(k => Object.keys(k)))].filter(k => !SKIP.includes(k)), css = k => k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())
          const state = t => { all.forEach(m => { m.pause(); m.currentTime = t }); return all.map(m => props(m).map(k => getComputedStyle(m.effect.target).getPropertyValue(css(k))).join('|')).join('#') }
          const proper = state(0) !== state(later)
          // (a motion's moves: its keyframes' values of what moves a shape, where one differs from the one before; the device
          // moves back where every one of its shapes' motions ends by playing its first move backwards: one row of the
          // key finder's that rises for a reading and falls for the next is the reading, the others reading on)
          const shaped = all.filter(m => ['transform', 'clipPath'].some(p => m.effect.getKeyframes().some(f => f[p] !== undefined)))
          const backwards = m => { const ks = m.effect.getKeyframes(), k = ['transform', 'clipPath'].find(p => ks.some(f => f[p] !== undefined)); if (/alternate/.test(m.effect.getTiming().direction)) return true; const vs = ks.map(f => f[k]).filter(v => v !== undefined), moves = vs.slice(1).map((v, i) => [vs[i], v]).filter(([a, b]) => a !== b); return moves.length > 1 && moves.at(-1)[0] === moves[0][1] && moves.at(-1)[1] === moves[0][0] }
          const back = shaped.length && shaped.every(backwards) ? shaped.map(m => m.animationName) : []
          return { proper, back: [...new Set(back)].join(' ') }
        }, LATER[slug] ?? 100)
        firsts.push({ slug, moves: moved > 0, ...how, back: BACK.includes(slug) ? '' : how.back })
      }
      await context.close()
      const amiss = firsts.filter(f => !f.moves || !f.proper || f.back)
      check(firsts.length === 24 && !amiss.length, `pointed at, each device at once from its own beginning: something moved by 0.1 s, the motion itself and no fade before it, and none moving back to where it began (${firsts.length} devices${amiss.length ? `; but ${amiss.map(f => `${f.slug}${f.moves ? '' : ' still at 0.1 s'}${f.proper ? '' : ' only fading at first'}${f.back ? ` moving back (${f.back})` : ''}`).join(', ')}` : ''})`)
    }
    // the one colour, cyan: on the sheet its deeper tone (a lamp, a picture's mark), on the dark the lab's; red only
    // where a thing records or fails
    const inks = await page.evaluate(() => { const of = v => { const i = document.createElement('i'); i.style.color = v; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c }, root = getComputedStyle(document.documentElement)
      return { hot: of('var(--hot)'), leaf: of('var(--leaf-hot)'), warn: of('var(--warn)'), record: of('var(--color-screen-record)'), lamp: getComputedStyle(document.querySelector('#compare .names .own > *'), '::after').backgroundColor } })
    check(inks.hot === 'rgb(92, 186, 204)' && inks.leaf === 'rgb(26, 136, 158)' && inks.lamp === inks.leaf && inks.warn === inks.record && inks.warn !== inks.hot, `the one colour cyan (${inks.hot} on the dark; ${inks.leaf} on the sheet); what fails or records the record's red (${inks.warn})`)
    // the playground the window's whole width: from its very left edge (the page's left bar is not kept beside it)
    // to its right one, or to the scrollbar where that has a width of its own; the sheet between the two bars, the
    // left as wide as the scrollbar; and what lies on the sheet on the opening's edges, left and right, the
    // playground's own words on them too (its two insets differ by the bar)
    const span = await page.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), de = document.documentElement, px = v => Math.round(v * 10) / 10; return { bar: px(innerWidth - de.getBoundingClientRect().right), edge: px(document.body.getBoundingClientRect().left), widget: [px(r('audio-repl').left), px(innerWidth - r('audio-repl').right)], sheet: [px(r('.sheet').left), px(innerWidth - r('.sheet').right)], left: [r('.site-brand').left, r('.compare .chart .ax').left + parseFloat(getComputedStyle(document.querySelector('.compare .chart .ax')).paddingLeft), r('.compare').left, r('.foot .card').left].map(px), right: [innerWidth - r('.site-gh').right, innerWidth - r('.compare').right].map(px), chart: r('.compare .chart').left <= r('.sheet').left + .5 && r('.compare .chart').right >= r('.sheet').right - .5 } })
    const words = await page.frameLocator('audio-repl iframe').locator('.status').evaluate(e => { const b = e.getBoundingClientRect(), cs = getComputedStyle(e); return [b.left + parseFloat(cs.paddingLeft), innerWidth - b.right + parseFloat(cs.paddingRight)] })
    check(span.widget.join() === [0, span.bar].join() && span.sheet.join() === [span.edge, span.bar].join() && span.edge === span.bar && !await page.evaluate(() => document.documentElement.classList.contains('barred') || /barred/.test(document.head.innerHTML)), `the playground from the window's very left edge to the scrollbar at its right (${span.widget}); the sheet from the bar of the dark at the page's left to the scrollbar, the two as wide (${span.edge}, ${span.bar} px), no border at its sides: ${span.sheet}`)
    check(span.left.every(x => Math.abs(x - span.left[0]) < 1) && span.right.every(x => Math.abs(x - span.right[0]) < 1) && span.chart && Math.abs(words[0] - span.left[0]) <= 1.5 && Math.abs(words[1] + span.bar - span.right[0]) <= 1.5, `the opening, the sheet's content, the comparison's first words and the foot on one line at the left (${span.left}), the opening and the content at the right (${span.right}); the playground's words on them (${words.map(Math.round)}); the comparison's chart over the margins, from the sheet's left edge to its right`)
    // (how far apart two colours are, as WCAG measures it: 1 to 21)
    const contrast = (a, b) => page.evaluate(([a, b]) => { const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
      const lum = c => { g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); const [r, gr, bl] = g.getImageData(0, 0, 1, 1).data; return .2126 * f(r) + .7152 * f(gr) + .0722 * f(bl) }
      const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + .05) / (y + .05)).toFixed(2) }, [a, b])
    {
      // The blocks' variants, to choose from (home/variants.js, a review's tool): each block that names more than one
      // has a key at its right edge, a button a variant, the one written lit and named: the title (poster, mark,
      // logo), usage's form, the modules' icons (tile, on a dark square; bare), the tools' caret devices' motion (stream,
      // swipe) (the tools' form is chosen, the sheet, and the modules', shelves of rows). Every variant named has its stylesheet, and
      // every stylesheet of home/variants/ is a variant's a block names
      const picks = await page.$$eval('[data-variants]', ps => ps.map(p => { const key = /^H[1-6]$/.test(p.tagName) ? p.nextElementSibling?.matches('.pick') && p.nextElementSibling : p.querySelector(':scope > .pick'), w = document.querySelector('#slogan'), edge = w.getBoundingClientRect().right - parseFloat(getComputedStyle(w).paddingRight); return { key: p.id, shown: p.checkVisibility(), heading: /^H[1-6]$/.test(p.tagName), inside: !!p.querySelector('.pick'), words: !!p.querySelector(':scope > template[data-variant]'), names: p.dataset.variants.split(' '), keys: [...key?.querySelectorAll('button') ?? []].map(b => [b.textContent, b.value, b.ariaPressed].join(':')).join(), name: key?.querySelector('.pick-name')?.textContent, at: Math.round(innerWidth - (key?.getBoundingClientRect().right ?? 0)), content: Math.round(Math.abs((key?.getBoundingClientRect().right ?? 0) - edge)) } }))
      const keyed = picks.filter(p => p.shown)
      check(picks.map(p => p.key).join() === 'code,uses,modules,tools,lab,faq' && keyed.map(p => p.key).join() === 'code,modules,tools,lab,faq' && keyed.every(p => p.keys === p.names.map((n, i) => `${i + 1}:${n}:${i === 0}`).join() && p.name === p.names[0] && !p.inside === p.heading) && keyed.every(p => p.heading ? p.content <= 1 : p.at === span.bar), `each block's variants on a key at the window's right edge, a button each, the one written lit (the title's words a row under the header, after the heading, not in it, ending on the content's right edge): ${picks.map(p => `${p.key} ${p.names.join(' ')}`).join('; ')}`)
      // the title, one (the owner, 17 Nov: "I think it must be v1, but we need to lowcase audio, and likely the slogan
      // have to be 2 lines, and maybe this whole logo + slogan - lifted. Maybe logo can be smaller a bit, to align with
      // the size of font better - ideally it must be size of bp"): no key; the logo itself, the mark drawn live and the
      // word audio, lowercase, tracked as the header's name; the mark as tall as the face runs from its ascenders' tops to
      // its descenders' feet (measured here off a b and a p drawn at the title's size and weight), its top on the
      // ascenders' line, as far before the word as the header's name's is for its height (.39 of it), its top on the
      // header's line, the menu's; the header's own mark out of sight; the sentence in two lines, the note's last line on
      // its last line; the opening the window's height, the playground at its least or over it (460 px)
      { const t = await page.evaluate(() => { const c = getComputedStyle, h1 = document.querySelector('#title'), x = h1.querySelector(':scope > .t'), r = e => e.getBoundingClientRect(), size = parseFloat(c(x).fontSize), mark = document.querySelector('.title-mark'), brand = document.querySelector('.site-top .site-brand')
          const g = document.createElement('canvas').getContext('2d'); g.font = `${c(x).fontWeight} ${size}px ${c(x).fontFamily}`; const asc = g.measureText('b').actualBoundingBoxAscent, desc = g.measureText('p').actualBoundingBoxDescent
          const base = e => { const i = Object.assign(document.createElement('i'), { style: 'display:inline-block;width:0;height:0' }); e.prepend(i); const y = r(i).bottom; i.remove(); return y }
          const last = e => { const i = Object.assign(document.createElement('i'), { style: 'display:inline-block;width:0;height:0' }); ([...e.querySelectorAll('span')].at(-1) ?? e).append(i); const y = r(i).bottom; i.remove(); return y }
          const lead = document.querySelector('.lead'), words = [...lead.querySelectorAll('a')], bl = base(x)
          return { text: h1.textContent, key: !!document.querySelector('#title + .pick, #title template, #title[data-variants]'), logo: x.classList.contains('logo') && c(x).letterSpacing === `${-.05 * size}px`, tall: +(r(mark).height - (asc + desc)).toFixed(1), top: +(r(mark).top - (bl - asc)).toFixed(1), gap: +((r(x).left - r(mark).right) / r(mark).height).toFixed(3), line: +(r(mark).top - r(document.querySelector('.site-bar nav a')).top).toFixed(1), air: [parseFloat(c(document.querySelector('#slogan')).marginTop), parseFloat(c(document.querySelector('.hero .scope')).marginTop), Math.min(48, Math.max(24, .04 * innerHeight))],
            drawn: !mark.querySelector('canvas').hidden, hidden: c(brand).visibility === 'hidden', lines: new Set(words.map(a => Math.round(r(a).top))).size, note: +(last(lead) - last(document.querySelector('.hero .more'))).toFixed(1), fills: Math.abs(r(document.querySelector('.hero')).bottom + scrollY - innerHeight) < 1, scope: Math.round(r(document.querySelector('.hero .scope')).height), sizes: [Math.round(asc * 10) / 10, Math.round(desc * 10) / 10, size] } })
        // (nothing of the opening is to be selected: the owner, 18 Nov, "Remove text select from audio/hero in general -
        // there's nothing to select": everything selected, the page's words under it are, the opening's are not)
        await page.keyboard.press('ControlOrMeta+A')
        const picked = await page.evaluate(() => { const s = String(getSelection()); getSelection().removeAllRanges(); return [/Decode, edit/.test(s), /Open audio layer/.test(s), /Roadmap|Comparison|Acknowledgements/.test(s)].join() })
        check(picked === 'false,false,true', `nothing of the opening selected with all the page (its sentence, its note, the page under it: ${picked})`)
        const named = await page.getByRole('heading', { level: 1, name: 'audio', exact: true }).count()
        check(t.text === 'audio' && !t.key && t.logo && Math.abs(t.tall) < 1 && Math.abs(t.top) < 1.5 && Math.abs(t.gap - .393) < .02 && Math.abs(t.line - t.air[0]) < 1 && Math.abs(t.air[1] - t.air[2]) < .1 && Math.abs(t.air[0] - (t.air[2] - 24)) < .1 && t.drawn && t.hidden && t.lines === 2 && Math.abs(t.note) < 1 && t.fills && t.scope >= 460 && named === 1,
          `the title, one, the logo: audio, lowercase, no key (${t.key}); its mark as tall as the face's b over p at ${t.sizes[2]} px (${t.sizes[0]} + ${t.sizes[1]} px; ${t.tall} px off), its top on the ascenders' line (${t.top} px off), under the header's line by the opening's air less a step (${t.line} px; the air ${t.air[2].toFixed(1)} px, the room over the editor), ${t.gap} of its height before the word; the header's mark out of sight; the sentence in ${t.lines} lines, the note's last line on its last (${t.note} px off); the opening the window's height, the playground ${t.scope} px; the heading named audio`) }
      await page.waitForFunction(() => document.querySelector('audio-repl iframe')?.contentDocument?.querySelector('.chain-add'), null, { timeout: 30000 }).catch(() => {})
      // (a ground, light or dark, is no layout and has no stylesheet: home/variants.js GROUNDS)
      const filed = picks.filter(p => !p.words).flatMap(p => p.names.slice(1).filter(n => !['light', 'dark'].includes(n)).map(n => `/home/variants/${p.key}-${n}.css`))
      const lost = (await Promise.all(filed.map(async f => [(await fetch(base + f)).status, f]))).filter(([status]) => status !== 200)
      const kept = readdirSync(new URL('../home/variants/', import.meta.url)).map(f => `/home/variants/${f}`), loose = kept.filter(f => !filed.includes(f))
      check(filed.length && !lost.length && !loose.length, `every variant's files there, ${filed.length} (${filed.join(', ')})${lost.length ? `; not ${lost.map(l => l[1]).join(', ')}` : ''}; none no block names${loose.length ? `: ${loose.join(', ')}` : ''}`)
      // usage, the sheet's first part, in its one form, its ways across as tabs (the owner, 17 Nov): no head and no key
      // of its own (the code's key stays); its name kept for a screen reader and the page's outline alone (.vh); its
      // tabs on a band of the page's dark from the sheet's very top, as wide as the sheet, its foot on a dot row, a rule
      // of the dark's own along its top; the
      // command the library's first, before its import, a black panel of the code's, a terminal's, narrower than the
      // import's and from its left edge, the mono, whole in it, pressed to copy (said so a moment, then itself again);
      // each way's references beside or under what it shows
      const ink = v => page.evaluate(v => { const p = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(p); const k = getComputedStyle(p).color; p.remove(); return k }, v)
      const dark = await ink('var(--dark)')
      const usage = () => page.evaluate(() => { scrollTo(0, 0); const r = e => e.getBoundingClientRect(), c = getComputedStyle, q = s => document.querySelector(s), s = q('#start'), sheet = q('.sheet'), h2 = s.querySelector('h2'), uses = s.querySelector('.uses'), tabs = s.querySelector('.tabs'), lib = s.querySelector('.demo[data-use="js"]'), cmd = lib.querySelector('.run > .install'), first = lib.querySelector('pre.first'), seen = e => e.checkVisibility({ visibilityProperty: true }) && r(e).width > 1, band = c(uses, '::before')
        // (the band's box: the row's, reached over the sheet's dot of room at its top and over the margins at its sides)
        const box = { top: r(uses).top + parseFloat(band.marginTop), left: r(uses).left + parseFloat(band.marginLeft), right: r(uses).right - parseFloat(band.marginRight), bottom: r(tabs).bottom }
        return { head: !s.querySelector('.head, #install, .get, .bars, .divide') && !s.dataset.variants && !s.querySelector(':scope > .pick') && !document.querySelector('.foot .closing'), h2: [h2.matches('.vh'), Math.round(r(h2).width), Math.round(r(h2).height)].join(),
          band: [band.backgroundColor, Math.round(box.top - r(sheet).top), Math.round(box.left - r(sheet).left), Math.round(r(sheet).right - box.right), +((box.bottom - r(sheet).top) % 16).toFixed(2)].join(),
          // (along its top a rule of the dark's own, the sheet's width, on the row's first pixel, over the tabs)
          rule: (k => [k.height, k.backgroundColor === (i => { document.body.append(i); const v = c(i).color; i.remove(); return v })(Object.assign(document.createElement('i'), { style: 'color: var(--dark-rule)' })), Math.round(r(uses).top + parseFloat(k.marginTop) - r(sheet).top), Math.round(r(uses).left + parseFloat(k.marginLeft) - r(sheet).left), Math.round(r(sheet).right - r(uses).right + parseFloat(k.marginRight)), +k.zIndex > 0].join())(c(uses, '::after')),
          cmd: seen(cmd) && lib.querySelector('.run').firstElementChild === cmd && r(cmd).bottom <= r(first).top && [cmd.textContent.replace(/\s+/g, ' ').trim(), c(cmd).backgroundColor === c(first).backgroundColor, /Geist Mono/.test(c(cmd).fontFamily), r(cmd).width < r(first).width && Math.abs(r(cmd).left - r(first).left) < .5, cmd.scrollWidth <= cmd.clientWidth].join(), refs: s.querySelectorAll('.demo > .shelf > ul.refs').length } })
      const bare = await usage(), named = [await page.getByRole('region', { name: 'Usage' }).count(), await page.getByRole('heading', { level: 2, name: 'Usage' }).count()].join()
      await page.evaluate(() => navigator.clipboard.writeText(''))
      const press = page.locator('#start .demo[data-use="js"] .run > .install'), wide = await press.evaluate(b => b.offsetWidth)
      await press.click()
      const pressed = [await page.evaluate(() => navigator.clipboard.readText()), (await press.textContent()).trim(), await press.evaluate(b => b.offsetWidth) === wide].join()
      await page.waitForTimeout(1600)
      const after = (await press.textContent()).replace(/\s+/g, ' ').trim()
      check(bare.head && bare.h2.startsWith('true,') && named === '1,1' && bare.band === `${dark},0,0,0,0` && bare.rule === '1px,true,0,0,0,true', `usage in its one form: no head, no key of its own, no stripe nor closing banner; its name for a screen reader and the outline (${bare.h2}; region and heading ${named}); its tabs on a band of the page's dark from the sheet's top, as wide as the sheet, its foot on a dot row (${bare.band}), a rule of the dark's own along its top, the sheet's width (${bare.rule})`)
      check(bare.cmd === '$ npm i audio,true,true,true,true' && pressed === 'npm i audio,Copied,true' && after === '$ npm i audio' && bare.refs === 6, `the command the library's first, a black panel of the code's, narrower than its least use's and from its left edge, whole (${bare.cmd}); pressed, copied (${pressed}), then itself again; each way's references (${bare.refs})`)
    }
    // every part's head a band of the page's dark from the sheet's left edge to its right, its name, its line and
    // its tag in the dark's inks; no head on the sheet (none an h3's); the bands eight: the modules', the tools', the
    // articles', the FAQ's, about's, the roadmap's (a part of its own: the owner, 18 Nov), in the wild's and the
    // comparison's; usage has none
    {
      const bands = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, sheet = r(document.querySelector('.sheet')), of = v => { const p = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(p); const k = c(p).color; p.remove(); return k }
        // what stands first under a head, and whether a rule is drawn over it (its own, or that of what it begins with)
        const seen = e => r(e).height > 0, after = h => { let e = h.nextElementSibling; while (e && !seen(e)) e = e.nextElementSibling; return e }
        const under = e => { for (let i = 0, top = r(e).top; e && i < 3 && Math.abs(r(e).top - top) < 1; i++, e = [...e.children].find(seen)) if (parseFloat(ruled(e).width) && ruled(e).color !== 'rgba(0, 0, 0, 0)') return true; return false }
        const heads = [...document.querySelectorAll('.sheet > .part:not([hidden]) > .wrap > .head')].map(h => { const b = c(h, '::before'), name = h.querySelector(':scope > h2, :scope > h3'), line = h.querySelector(':scope > p'), tag = h.querySelector('.tag'); return { part: h.closest('.part').id, level: name.tagName, band: b.content !== 'none' && b.backgroundColor, across: b.content !== 'none' && r(h).left + parseFloat(b.left) <= sheet.left && r(h).right - parseFloat(b.right) >= sheet.right, ink: c(name).color, line: line && c(line).color, tag: tag && [c(tag).backgroundColor, c(tag).color].join(), gap: Math.round(r(after(h)).top - r(h).bottom), ruled: under(after(h)) } })
        return { heads, dark: of('var(--dark)'), ink: of('var(--on-dark)'), soft: of('var(--on-dark-2)'), sheetInk: of('var(--on-leaf)') } })
      const own = bands.heads.filter(h => h.level === 'H2'), inner = bands.heads.filter(h => h.level === 'H3')
      check(own.map(h => h.part).join() === 'modules,tools,about,lab,faq,road,wild,compare' && !inner.length && own.every(h => h.band === bands.dark && h.across && h.ink === bands.ink && (!h.line || h.line === bands.soft || h.line === bands.ink) && (!h.tag || h.tag === `${bands.ink},${bands.dark}`)) && inner.every(h => !h.band && h.ink === bands.sheetInk), `every part's head a band of the page's dark across the sheet, its words in the dark's inks: ${own.map(h => h.part).join(', ')}; no head on the sheet (${inner.length})`)
      // nothing is ruled under a band, the band being the rule; the modules' and the tools' shelves, about's features and the comparison's chart (the owner, 18 Nov), rows with
      // room of their own at their top, stand straight under it, the rest two cells under it (--space-xl, the
      // lattice's): the articles and the FAQ as one (the owner, 17 Nov)
      const rows = 'modules,tools,about,compare'.split(',')
      check(own.every(h => !h.ruled && h.gap === (rows.includes(h.part) ? 0 : 32)), `no rule under a band${own.some(h => h.ruled) ? ` (but ${own.filter(h => h.ruled).map(h => h.part).join(', ')})` : ''}; what begins in rows straight under it, the rest 32 px under: ${own.map(h => `${h.part} ${h.gap}`).join(', ')}`)
    }
    // between two parts a step of room, 64 px, every part on the sheet, under the articles too (the way to all of them
    // under their list gone into their pager: the owner, 18 Nov); under the FAQ two cells, as its top has (the owner,
    // 17 Nov); the modules, shelves as the tools are, a step under them as under the tools; the roadmap a step under
    // about, in the wild a step under the roadmap
    {
      const laid = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), parts = [...document.querySelectorAll('.sheet > .part:not([hidden])')]
        return parts.slice(1).map((p, i) => `${p.id} ${Math.round(r(p).top - r(parts[i]).bottom)}`).join(', ') })
      check(laid === 'modules 64, tools 64, numbers 64, about 64, lab 64, faq 64, road 32, wild 64, compare 64', `between two parts a step of room, under the articles too, half under the FAQ (${laid})`)
    }
    // the ways to take part, in the roadmap's part under its stages (what was a part of its own, Community), no name
    // over them, in one form (the owner, 18 Nov: "Cells v3 looks best, should become v2 in mobiles, but - separate
    // border like in cols v1"): three small cells across, a rule of its own over each, a 24 px sign at each one's
    // left, beside it its name, a label's, under it a line on it and where it leads, from one left edge past the sign;
    // nothing filled, no outline, no cast; under the hand the sign, the name and the address in the cyan; no key of
    // forms. On a phone as the rows were: one under another, a rule over each, no sign, its name, a block's, its line
    // and where it leads under it, from the cell's own left edge
    {
      const laid = at => at.$eval('#road .join', e => { const r = x => x.getBoundingClientRect(), c = getComputedStyle, doors = [...e.querySelectorAll(':scope > .doors .door')], wrap = e.parentElement
        return { part: !document.querySelector('#community, #about .join, #about .road') && wrap.matches('#road > .ahead.wrap'), named: !!e.querySelector(':scope > :is(h2, h3, h4, p)'), under: r(e).top >= r(wrap.querySelector('.road')).bottom, tops: new Set(doors.map(d => Math.round(r(d).top))).size, lefts: new Set(doors.map(d => Math.round(r(d).left))).size, ruled: doors.map(d => ruled(d).width).join(), row: ruled(e).width, signs: doors.map(d => Math.round(r(d.querySelector('.sign')).width)).join(), at: doors.map(d => d.querySelector('.at').textContent).join(),
          edge: doors.every(d => { const xs = [d.querySelector('h3 a'), d.querySelector('p'), d.querySelector('.at')].map(x => r(x).left); return xs.every(x => Math.abs(x - xs[0]) < 2) }), past: doors.map(d => Math.round(r(d.querySelector('h3 a')).left - r(d).left)).join(), name: [...new Set(doors.map(d => c(d.querySelector('h3')).fontSize))].join(), order: doors.every(d => r(d.querySelector('h3')).bottom <= r(d.querySelector('p')).top + 1 && r(d.querySelector('p')).bottom <= r(d.querySelector('.at')).top + 1), look: [...new Set(doors.map(d => [c(d).backgroundColor, c(d).boxShadow, c(d).borderRadius].join()))].join('|'), key: !!document.querySelector('#road[data-variants], #road .pick, link[href*="/variants/road-"]') } })
      const ways = await laid(page)
      const door = page.locator('#road .join .door').first(), inks = () => door.evaluate(d => ['h3 a', '.at', '.sign'].map(q => getComputedStyle(d.querySelector(q)).color).join('|'))
      await door.scrollIntoViewIfNeeded()
      const calm = await inks()
      await door.hover(), await page.waitForTimeout(400)
      const lit = await inks(), hot = await page.evaluate(() => { const p = Object.assign(document.createElement('i'), { style: 'color: var(--leaf-hot)' }); document.body.append(p); const v = getComputedStyle(p).color; p.remove(); return v })
      await page.mouse.move(0, 0)
      check(ways.part && !ways.named && ways.under && ways.tops === 1 && ways.lefts === 3 && ways.ruled === '1px,1px,1px' && ways.row === '0px' && ways.signs === '24,24,24' && ways.past.split(',').every(x => +x >= 30) && ways.name === '18px' && ways.at === 'github.com/audiojs,github.com/sponsors/audiojs,x.com/audio_js' && ways.edge && ways.order && ways.look === 'rgba(0, 0, 0, 0),none,0px' && !ways.key && lit === [hot, hot, hot].join('|') && !calm.includes(hot), `the ways to take part in the roadmap's part, under its stages, no name over them, as cells: three across, a rule of its own over each (${ways.ruled}), none over the row; a ${ways.signs.split(',')[0]} px sign at each one's left, its name a label's (${ways.name}), a line on it and where it leads from one left edge past the sign (${ways.past} px in; ${ways.at}); nothing filled, no outline, no cast; under the hand the sign, the name and the address in the cyan; no key of forms`)
      const { page: phone, context: held } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width: 390, height: 844 })
      await phone.evaluate(() => document.fonts.ready)
      const small = await laid(phone)
      await held.close()
      check(small.tops === 3 && small.lefts === 1 && small.ruled === '1px,1px,1px' && small.signs === '0,0,0' && small.past.split(',').every(x => Math.abs(+x) <= 2) && parseFloat(small.name) >= 24 && small.edge && small.order, `on a phone the ways as rows: one under another (${small.tops} lines), a rule over each, no sign, its name a block's (${small.name}), its line and where it leads under it, from the cell's own left edge (${small.past} px)`)
    }
    // what the opening says there is, there is: a VST creator is on the road (Plugins, next), not in its line of what
    // audiojs does (decode and encode, convert, measure, process, synthesize, play, and more: each a link)
    const lead = await page.$$eval('.lead a', as => as.map(a => a.textContent)), stages = await page.$$eval('.road li', ls => ls.map(l => [l.dataset.state, l.querySelector('h3')?.textContent, /VST/.test(l.textContent)]))
    check(lead.join() === 'Decoding,analysis,editing,playback,processing,synthesis,restoration,more' && stages.some(([state, name, vst]) => state === 'next' && name === 'Plugins' && vst), `VST on the road, under Plugins, next; the opening's ${lead.length} links name what ships (${lead.join(', ')})`)
    // the opening's words: one sentence, each word of what audiojs does a link, no mark in it, no line broken by hand
    const said = await page.$eval('.lead', l => ({ breaks: l.querySelectorAll('br').length, ends: (l.textContent.match(/\.(\s|$)/g) || []).length, marks: l.querySelectorAll('svg, img').length, words: l.textContent.trim().split(/\s+/).length }))
    check(!said.breaks && said.ends === 1 && !said.marks && said.words <= 12, `the opening's words one sentence of ${said.words} words, no mark in it`)
    // under the opening the sheet: no stripe across between them; the playground's frame down to the opening's foot,
    // no room of the opening's own under it (the frame's own room holds its time midway: below). Nothing stands at
    // the sheet's edges: no notch, a part named by its
    // head alone (usage by its name, out of sight, for a screen reader)
    const foot = await page.evaluate(() => { scrollTo(0, 0); const r = e => e.getBoundingClientRect(), hero = document.querySelector('.hero'), sheet = document.querySelector('.sheet'); return { across: !!hero.querySelector('.stripe'), band: (k => k.content === 'none' || k.backgroundImage.startsWith('radial-gradient') ? 'none' : k.content)(getComputedStyle(sheet, '::before')), room: Math.round(r(hero).bottom - r(document.querySelector('audio-repl')).bottom), notches: document.querySelectorAll('.notch').length, named: [...sheet.querySelectorAll(':scope > .part:not([hidden])')].every(p => p.querySelector('.head h2, :scope > .wrap > h2.vh')?.textContent.trim()) } })
    check(!foot.across && foot.band === 'none' && foot.room === 0 && !foot.notches && foot.named, `no stripe across the opening's foot, ${foot.room} px of room under the playground; no notch at the sheet's edge (${foot.notches}), every part named by its head, usage by its name alone, for a screen reader`)
    // why: what audiojs is for, then its features and the numbers, in that part, the sheet's last; then its blocks
    // (the roadmap, the acknowledgements); what it is compared with a part of its own before it
    const features = await page.$eval('#about', v => ({ first: v.querySelector('.head .aim').getBoundingClientRect().bottom <= v.querySelector('.features').getBoundingClientRect().top && !v.querySelector('#compare, #faq') && v.querySelector(':scope > .wrap').lastElementChild?.matches('.features') && !v.querySelector('.ahead, .road, .join, .numbers') && v.previousElementSibling?.id === 'numbers' && document.querySelector('#road').nextElementSibling?.id === 'wild' && document.querySelector('#wild').nextElementSibling?.id === 'compare' && !document.querySelector('#features'), numbers: [new Set([...document.querySelectorAll('#numbers li')].map(l => Math.round(l.getBoundingClientRect().top))).size, document.querySelectorAll('#numbers li').length, document.querySelector('#numbers').getBoundingClientRect().bottom <= v.getBoundingClientRect().top, document.querySelectorAll('.numbers').length].join(), numbered: !!v.querySelector('.no'), cells: [...v.querySelectorAll('.features ol > li')].map(li => [!!li.querySelector('svg.sign'), li.querySelector('h3.t-name').textContent, li.querySelectorAll('p a[href]').length > 0, Math.round(li.getBoundingClientRect().left), getComputedStyle(li.querySelector('p')).fontFamily.split(',')[0].replace(/"/g, '')]), ruled: [...v.querySelectorAll('.features ol > li')].map(li => `${parseFloat(ruled(li, 'left').width)}${parseFloat(ruled(li, 'bottom').width)}`).join() + ' ' + parseFloat(getComputedStyle(v.querySelector('.features ol')).borderTopWidth) + parseFloat(getComputedStyle(document.querySelector('#numbers ul')).borderBottomWidth), crosses: [...v.querySelectorAll('.features ol > li')].map(li => ['::before', '::after'].filter(ps => { const k = getComputedStyle(li, ps); return k.content !== 'none' && !(k.height === '2px' && k.borderBottomWidth === '1px') && !(k.width === '2px' && k.borderRightWidth === '1px') }).length).join(''), lines: [...v.querySelectorAll('.features ol > li > div > p:first-of-type')].map(p => Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight))), runs: [...v.querySelectorAll('.marks > img')].map(i => i.alt + (i.title && i.complete && i.naturalWidth ? '' : ' (no mark)')).join(), part: [...v.querySelectorAll('.part-of img')].map(i => i.alt + (i.title && i.complete && i.naturalWidth ? '' : ' (no mark)')).join(), variants: 'variants' in v.dataset }))
    check(features.first && !features.numbered && features.cells.length === 6 && features.cells.every(c => c[0] && c[1] && c[2] && c[4] === 'Geist') && new Set(features.cells.map(c => c[3])).size === 3 && features.lines.every(n => n <= 3) && !features.variants && features.ruled === '01,11,11,01,11,11 00' && features.crosses === '000000' && features.numbers === '2,7,true,1', `the features in about, under what audiojs is for, about's last; the numbers a part of their own before it (the owner, 21 Nov: "after menu should follow stats, then about features, then faq"), the roadmap, in the wild and the comparison the sheet's last three; in one form, three across, in the page's own face, no numbers on them, what backs each in ${Math.max(...features.lines)} lines at most, ruled as a table under the head's band: a hairline under each row, one between two cells, none under the numbers (${features.ruled}): ${features.cells.map(c => c[1]).join(', ')}; the numbers two lines, seven, four to a line, over about (${features.numbers})`)
    // (under about's numbers no room of their own (the owner, 18 Nov: "About - remove bottom padding"), about's last;
    // then a part's room and the next part's band, the band its rule)
    const closed = await page.$eval('#about', v => { const r = e => e.getBoundingClientRect(), ul = v.querySelector('.features ol'), band = v.nextElementSibling.querySelector(':scope > .wrap > .head'); return { room: Math.round(r(band).top - r(ul).bottom), own: parseFloat(getComputedStyle(ul).paddingBottom) + parseFloat(getComputedStyle(ul.parentElement).paddingBottom), end: Math.round(r(v).bottom - r(ul).bottom), part: parseFloat(getComputedStyle(v.nextElementSibling).marginTop) } })
    check(closed.own === 0 && closed.end === 0 && closed.part === 64 && closed.room === closed.own + closed.part, `about's features with no room of their own under them (${closed.own} px), about's last; the band of the part after it a part's room under (${closed.part} px; ${closed.room} from the features)`)
    check(features.runs === 'Browsers,Node,Deno,Bun' && features.part === 'LLRT,workerd,Porffor,JZ', `in the cross-runtime one, the marks alone, each named by its title: where it is tested, ${features.runs}; a part of it, ${features.part}`)
    // the opening's words, a bill's, in one form (its variants chosen: the title's layout, the owner's note): the
    // title; under it the sentence of what audiojs does; at the page's right a technical note of what audiojs is,
    // three lines in one face, smaller than the sentence, set from the right; the title being the logo, as written,
    // its last line on the sentence's last line (their last baselines one; with the poster title its first line's
    // capitals stand at the height of the title's, the title check holds that); the note's words that can be checked each the way to where: open, the licence; fast, the timings;
    // modular, the modules; no WAA, what is asked first of it
    {
      const words = await page.$eval('#slogan', w => { const one = s => w.querySelectorAll(s).length === 1 && w.querySelector(s).textContent.replace(/\s+/g, ' ').trim()
        // (where an element's first line stands: the foot of a box of no size set at its start)
        const base = s => { const p = Object.assign(document.createElement('i'), { style: 'display:inline-block;width:0;height:0' }); w.querySelector(s).prepend(p); const y = p.getBoundingClientRect().bottom; p.remove(); return y }
        const last = s => { const p = Object.assign(document.createElement('i'), { style: 'display:inline-block;width:0;height:0' }); ([...w.querySelector(s).querySelectorAll('span')].at(-1) ?? w.querySelector(s)).append(p); const y = p.getBoundingClientRect().bottom; p.remove(); return y }
        const r = s => w.querySelector(s).getBoundingClientRect(), edge = w.getBoundingClientRect().right - parseFloat(getComputedStyle(w).paddingRight), note = w.querySelector('.more'), c = getComputedStyle(note)
        return { title: one('h1#title'), more: one('.more'), lines: Math.round(r('.more').height / parseFloat(c.lineHeight)), links: [...new Set([...note.querySelectorAll('a')].map(a => `${getComputedStyle(a).color === c.color} ${getComputedStyle(a).fontWeight} ${getComputedStyle(a).textDecorationLine}`))].join('; '), white: c.color === getComputedStyle(w.querySelector('h1')).color && c.fontWeight === '400', faces: new Set([note, ...note.querySelectorAll('*')].map(e => { const f = getComputedStyle(e); return [f.fontFamily, f.fontSize].join() })).size, to: [...note.querySelectorAll('a')].map(a => `${a.textContent} ${a.getAttribute('href')}`),
          line: w.querySelector('#title > .t.logo') ? Math.abs(last('.lead') - last('.more')) : Math.abs((base('h1') - .71 * parseFloat(getComputedStyle(w.querySelector('#title > .t') ?? w.querySelector('h1')).fontSize)) - (base('.more') - .71 * parseFloat(c.fontSize))), right: Math.abs(r('.more').right - edge) < 1 && c.textAlign === 'right' && r('.more').left > r('h1').right && r('.more').left > r('.lead').right, under: r('.lead').top >= r('h1').bottom - 1, sizes: [parseFloat(getComputedStyle(w.querySelector('.lead')).fontSize), parseFloat(c.fontSize), parseFloat(getComputedStyle(w.querySelector('h1')).fontSize)],
          chosen: !('variants' in w.dataset) && !('variants' in w.closest('#hero').dataset) && !document.querySelector('#slogan template:not(#title > template), #slogan .pick:not(#title + .pick)') } })
      const perf = await (await fetch(base + '/comparison/')).text()
      check(words.title === 'audio' && words.more === 'Open audio layer for JavaScript. Fast, portable, modular DSP. No Web Audio, no FFmpeg.' && words.lines === 3 && words.faces === 1 && words.white && words.links === 'true 600 none' && words.line < 2 && words.right && words.under && words.sizes[0] >= 22 && words.sizes[1] >= 15 && words.sizes[1] < words.sizes[0] && words.sizes[2] > 1.5 * words.sizes[0] && words.chosen, `the opening's words, one form (its key and its two other forms gone, the owner, 17 Nov): ${words.title}; under it the sentence, ${Math.round(words.sizes[0])} px; at the right the note, ${words.lines} lines in one face (${Math.round(words.sizes[1])} px), in the title's ink, its links the heavier weight in the same ink, set from the right, its last line on the sentence's last line, the title being the logo (${words.line.toFixed(1)} px off): ${words.more}`)
      check(words.to.join() === 'Open https://github.com/audiojs/audio/blob/HEAD/license.md,JavaScript /about/#runtimes,Fast /comparison/#performance,portable /about/#runtimes,modular /package/,No Web Audio #faq-web-audio,no FFmpeg #faq-ffmpeg' && perf.includes('id="performance"') && await page.evaluate(() => !!document.querySelector('#runtimes .t-name')?.textContent.includes('Cross-runtime')), `the note's words that can be checked, each the way to where: ${words.to.join(', ')}`)
    }
    // what audiojs does, each word of the sentence: pointed at, a line or two of what is there, over the word, its tip
    // pointing down at it (popoff's hover card set as a tooltip, in the design system's tooltip look, at the note's
    // size): main facts with their links, written in the page (index.html .does; the owner, 19 Nov: "Tooltips are too
    // heavy there now, must be simpler ... a 1-2 line phrase with links"), every figure in them the catalogue's
    // (modules/catalog.json), every link to a page there is. It stays while the pointer is on it and goes when it
    // leaves both
    {
      const facts = await (await fetch(base + '/package/catalog.json')).json(), count = Object.fromEntries(facts.categories.map(c => [c.tag, c.n]))
      const tips = await page.$$eval('#slogan .lead a', as => as.map(a => { const t = document.getElementById(a.getAttribute('interestfor')), p = t?.querySelector(':scope > p'); return { word: a.textContent, tip: !!t?.matches('#slogan > .does[popover][role="tooltip"]'), only: t?.children.length === 1 && !t.querySelector('table, button'), says: p?.textContent ?? '', hrefs: [...p?.querySelectorAll('a') ?? []].map(k => k.getAttribute('href')), n: [...p?.querySelectorAll('b[data-n]') ?? []].map(b => `${b.dataset.n} ${b.textContent}`) } }))
      const want = [`decoders ${facts.units.find(u => u.id === 'decode').kin.filter(k => /^\/package\/decode-/.test(k.href)).length}`, `analysis ${count.analysis}`, `effects ${count.effects}`, `synthesis ${count.synthesis}`, `repair ${count.repair}`]
      check(tips.map(t => t.word).join() === 'Decoding,analysis,editing,playback,processing,synthesis,restoration,more' && tips.every(t => t.tip && t.only && t.says.length > 30 && t.says.length <= 110 && t.hrefs.length >= 2) && tips.flatMap(t => t.n).sort().join() === want.sort().join(), `a line for each word of what audiojs does, in the order of a sound's life (${tips.map(t => t.word).join(', ')}): main facts with their links, no table and no key, 110 letters at the most (${tips.map(t => t.says.length).join(', ')}), its figures the catalogue's (${tips.flatMap(t => t.n).join(', ')})`)
      const gone = (await Promise.all([...new Set(tips.flatMap(t => t.hrefs).filter(h => h.startsWith('/')))].map(async h => [(await fetch(base + h.split(/[?#]/)[0])).status, h]))).filter(([status]) => status !== 200)
      check(!gone.length, `every link of the lines to a page there is${gone.length ? `: not ${gone.map(g => g[1]).join(', ')}` : ''}`)
      const word = page.locator('#slogan .lead a[interestfor="does-analysis"]')
      await word.hover()
      await page.waitForFunction(() => document.querySelector('#does-analysis').matches(':popover-open'), null, { timeout: 5000 }).catch(() => {})
      await page.waitForFunction(() => document.querySelector('#does-analysis').dataset.side, null, { timeout: 2000 }).catch(() => {})
      const shown = await page.evaluate(() => { const t = document.querySelector('#does-analysis'), a = document.querySelector('#slogan .lead a[interestfor="does-analysis"]'), r = t.getBoundingClientRect(), b = a.getBoundingClientRect(), c = getComputedStyle(t), note = getComputedStyle(document.querySelector('.hero .more')), probe = Object.assign(document.createElement('i'), { style: 'background: var(--popoff-bg)' }); document.body.append(probe); const ground = getComputedStyle(probe).backgroundColor; probe.remove()
        return { open: t.matches(':popover-open'), side: t.dataset.side, over: Math.round(b.top - r.bottom), across: r.left < b.right && r.right > b.left, look: c.backgroundColor === ground && ground !== 'rgba(0, 0, 0, 0)', font: c.fontSize, note: note.fontSize, lines: Math.round(t.querySelector('p').getBoundingClientRect().height / parseFloat(c.lineHeight)), wide: Math.round(r.width), in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 } })
      await page.locator('#does-analysis a').first().hover()
      await page.waitForTimeout(500)
      const kept = await page.$eval('#does-analysis', t => t.matches(':popover-open'))
      await page.mouse.move(900, 520)
      await page.waitForFunction(() => !document.querySelector('#does-analysis').matches(':popover-open'), null, { timeout: 5000 }).catch(() => {})
      const left = await page.$eval('#does-analysis', t => !t.matches(':popover-open'))
      check(shown.open && shown.side === 'top' && shown.over >= 0 && shown.over <= 12 && shown.across && shown.look && shown.font === shown.note && shown.lines <= 2 && shown.wide <= 460 && shown.in && kept && left, `a word pointed at: its line ${shown.over} px over it (${shown.side}), in the design system's tooltip look at the note's size (${shown.font}), ${shown.lines} lines, ${shown.wide} px wide, inside the window; it stays while the pointer is on it and goes when it leaves both (${kept}, ${left})`)
      // (the foot, black: its three columns on the page's first three of four, no name there, no field of pulses and no
      // command in it)
      const foot = await page.$eval('.foot', f => { const r = e => e.getBoundingClientRect(), cards = [...f.querySelectorAll('.card')], w = f.querySelector('.wrap'), c = getComputedStyle(w), left = r(w).left + parseFloat(c.paddingLeft), gap = parseFloat(getComputedStyle(f.querySelector('.cards')).columnGap), col = (r(w).width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - 3 * gap) / 4
        return { cards: cards.map(k => [getComputedStyle(k).backgroundColor, getComputedStyle(k).position].join()).join('|'), at: cards.map((k, i) => Math.round(r(k).left - (left + i * (col + gap)))).join(), ground: getComputedStyle(f).backgroundColor, bare: ![...f.querySelectorAll('.field, .stripe, .plug, .install, .site-brand')].some(e => e.getClientRects().length), credit: /xeno-canto|blackbird/i.test(f.querySelector('.cards').textContent) } })
      check(foot.cards === Array(2).fill('rgba(0, 0, 0, 0),static').join('|') && foot.at === '0,0' && foot.ground === 'rgb(29, 29, 29)' && foot.bare && !foot.credit, `the foot, black: its two columns on the page's first two (no credit of the sound's there: the playground's own line on it has it), no name there, no field of pulses and no command in sight as written`)
      // (under its columns, from their left edge: the licence, MIT, the way to audio's; and ॐ, the sign of the dedication
      // the work is offered under, the way to krishnized/license, named for a reader and in its title)
      const rights = await page.$eval('.foot .rights', p => { const r = e => e.getBoundingClientRect(), as = [...p.querySelectorAll('a')], cards = [...document.querySelectorAll('.foot .card')]; return { says: p.textContent.replace(/\s+/g, ' ').trim(), to: as.map(a => `${a.textContent} ${a.getAttribute('href')}`).join(', '), om: [as[2]?.lang, !!as[2]?.getAttribute('aria-label'), !!as[2]?.title].join(), foot: Math.abs(r(p).bottom - Math.max(...cards.map(c => r(c).bottom))) < 4, right: Math.abs(r(p).right - (r(p.parentElement).right)) < 1, past: r(p).left >= Math.max(...cards.map(c => r(c).right)) } })
      check(rights.says === 'by dyMITॐ' && rights.to === 'dy https://github.com/dy, MIT https://github.com/audiojs/audio/blob/HEAD/license.md, ॐ https://github.com/krishnized/license' && rights.om === 'sa,true,true' && rights.foot && rights.right && rights.past, `at the foot's bottom right, in the page's last column on the columns' last line: who it is by, the licence and the sign (${rights.to})`)
      await page.evaluate(() => scrollTo(0, 0))
    }
    // a way down the page is scrolled to, not jumped to: the note's link to the runtimes, the page seen on its way there
    // (between where it was and where it ends), saying so meanwhile (html.glide) and not once there; a script's own
    // scroll at once
    {
      await page.evaluate(() => scrollTo(0, 0))
      await page.evaluate(() => { window.glided = []; const tick = () => { glided.push([scrollY, document.documentElement.classList.contains('glide')]); if (glided.length < 150) requestAnimationFrame(tick) }; requestAnimationFrame(tick) })
      await page.click('#slogan .more a[href="#faq-ffmpeg"]')
      await page.waitForFunction(() => window.glided.length >= 150, null, { timeout: 6000 }).catch(() => {})
      await page.waitForFunction(() => !document.documentElement.classList.contains('glide'), null, { timeout: 6000 }).catch(() => {})
      const glided = await page.evaluate(() => glided), there = await page.evaluate(() => [Math.round(document.querySelector('#faq-ffmpeg').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#faq-ffmpeg')).scrollMarginTop)), document.documentElement.classList.contains('glide')])
      const ys = glided.map(g => g[0]), on = ys.filter(y => y > 0 && y < ys.at(-1) - 1)
      const now = await page.evaluate(() => { scrollTo(0, 400); return scrollY })
      check(on.length >= 3 && glided.some(g => g[1]) && Math.abs(there[0]) <= 2 && !there[1] && now === 400, `a way down the page scrolled to: ${on.length} frames on its way to the runtimes, the page saying so meanwhile, there at its end (${there[0]} px), not saying so then; a script's own scroll at once (${now})`)
      await page.evaluate(() => scrollTo(0, 0))
    }
    // the tools on the sheet's dots, the part not filled, their head a band as every part's; under it a shelf a row, a
    // rule between two (none under the band), its words on the head's left edge. Each tool a device, one size for all:
    // a black panel (the page's dark, no dot on it), a tag's corners, a device's cast, its layers one for all (usage's
    // code, not a device, is flat: the owner, 18 Nov); in it each
    // figure's own grid, in its plot area only (no line of it reaching the device's margin), a hairline of one strength,
    // none under a large value; a piano roll's stripes under the notes; on it its figure in lines of two weights
    // besides the hairline (a read line, a subject's line), one wave in all (a bar 1 unit wide at every odd unit, each
    // wave one tone), the divider white at the device's middle wherever there is one (the recorder's head there, red),
    // the cyan on one thing at most (a shape, or the group it stands in: the tuner's needle), the red on the recorder
    // alone; its readouts real text, 8 px at the least at this width, all in sight here: in Geist Mono, its large
    // values in Geist, one size each; the head's on one line, all of it in the one grey, nothing under the figure.
    // Under the hand a tool's name takes the sheet's cyan; the keys reach every device, in the shelves' order, a ring
    // round each as it is reached
    {
      const tone = v => page.evaluate(v => { const p = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(p); const k = getComputedStyle(p).color; p.remove(); return k }, v)
      const [dark, sheetInk] = [await tone('var(--dark)'), await tone('var(--on-leaf)')]
      const laid = await page.$eval('#tools', s => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, head = s.querySelector('.head'), rows = [...s.querySelectorAll('.shelves > .shelf')], pics = [...s.querySelectorAll('.tiles .pic')], pic = pics[0]
        const stroked = pics.flatMap(p => [...p.querySelectorAll('path')].filter(e => c(e).stroke !== 'none' && c(e).vectorEffect !== 'non-scaling-stroke'))
        const texts = pics.flatMap(p => [...p.querySelectorAll('text')].map(t => ({ big: t.matches('.big'), face: c(t).fontFamily, tabular: /tabular-nums/.test(c(t).fontVariantNumeric), size: c(t).fontSize, px: parseFloat(c(t).fontSize) * r(p).width / p.viewBox.baseVal.width, seen: r(t).width > 0 && t.checkVisibility() })))
        const bars = pics.flatMap(p => [...p.querySelectorAll('path.wv')]), odd = bars.every(e => [...e.getAttribute('d').matchAll(/M([\d.]+) /g)].every(m => +m[1] % 2 === 1) && e.classList.length <= 2)
        const gds = pics.flatMap(p => [...p.querySelectorAll('path.gd')].map(e => ({ e, p }))), inner = ({ e, p }) => { const b = e.getBBox(), w = p.viewBox.baseVal.width, h = p.viewBox.baseVal.height; return b.x >= 9.9 && b.x + b.width <= w - 9.9 && b.y >= 9.9 && b.y + b.height <= h - 9.9 }
        // (the grid plain, each line one class and one strength, no fading ends; where a caret stands, a wave's lines
        // down stop short of its ends; a MIDI roll's notes inside the grid, a phrase about its middle within an octave and
        // a half: the owner's "less stretched")
        const short = pics.filter(p => p.querySelector('.playhead')).every(p => { const k = p.querySelector('.playhead path').getBBox(); return [...p.querySelectorAll('path.gd')].every(e => [...e.getAttribute('d').matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].every(([, x0, y0, x1, y1]) => x0 !== x1 || (Math.min(+y0, +y1) >= k.y + 4 && Math.max(+y0, +y1) <= k.y + k.height - 4))) })
        const rolled = ['midi-to-mp3', 'audio-to-midi'].every(k => { const p = s.querySelector(`a[href="/util/${k}/"] .pic`), ys = [...p.querySelectorAll('path.gd')].flatMap(e => [...e.getAttribute('d').matchAll(/M[\d.]+ ([\d.]+)L[\d.]+ ([\d.]+)/g)].flatMap(([, a, b]) => [+a, +b])), top = Math.min(...ys), foot = Math.max(...ys), notes = [...p.querySelectorAll('path:not([class])')].filter(e => !e.closest('.chrome')).map(e => e.getBBox()); const hi = Math.min(...notes.map(b => b.y)), lo = Math.max(...notes.map(b => b.y + b.height)), rh = (foot - top) / 25; return notes.length && hi >= top && lo <= foot && lo - hi <= 20 * rh && Math.abs((hi + lo) / 2 - (top + foot) / 2) <= rh })
        const grid = new Set(gds.map(({ p }) => p)).size >= 15 && gds.every(g => inner(g) && c(g.e).strokeWidth === '1px' && c(g.e).vectorEffect === 'non-scaling-stroke' && g.e.classList.length === 1) && new Set(gds.map(({ e }) => c(e).stroke)).size === 1 && short && rolled && pics.every(p => c(p).backgroundImage === 'none') && ['key-bpm', 'tuner'].every(k => !s.querySelector(`a[href="/util/${k}/"] .pic path.gd`))
        const rolls = ['audio-to-midi', 'midi-to-mp3', 'pitch-tempo', 'prosody'].every(k => s.querySelector(`a[href="/util/${k}/"] .pic path.st`)), bare = !s.querySelector('.tiles .pic .keys')
        const mid = p => p.viewBox.baseVal.width / 2, dividers = pics.flatMap(p => [...p.querySelectorAll('path.fn')].filter(e => /^M[\d.]+ [\d.]+V[\d.]+$/.test(e.getAttribute('d')) && Math.abs(+e.getAttribute('d').match(/^M([\d.]+)/)[1] - mid(p)) < .01 && e.getBBox().height > 60))
        const ys = pics.flatMap(p => [...p.querySelectorAll('.chrome text')].map(t => +t.getAttribute('y'))), heads = new Set(ys.filter(y => y < 68)), foots = new Set(ys.filter(y => y >= 68))
        return { sheet: !s.classList.contains('on-dark') && c(s, '::before').content === 'none' && c(s.querySelector('.utils')).backgroundImage === 'none' && c(s.querySelector('.utils')).backgroundColor === 'rgba(0, 0, 0, 0)', grid, rolls, bare, dividers: dividers.filter(e => !e.matches('.rec')).length, divided: dividers.every(e => e.matches('.rec') ? e.closest('a').getAttribute('href') === '/util/recorder/' : !e.matches('.g')), foots: foots.size, wave: bars.length >= 20 && odd && new Set(bars.map(e => c(e).strokeWidth)).size === 1, heads: heads.size, face: [...new Set(pics.map(p => c(p).backgroundColor))].join(), round: [...new Set(pics.map(p => c(p).borderTopLeftRadius))].join(), cast: (seen => pics.every(p => seen(c(p).boxShadow) === seen(c(pics[0]).boxShadow) && seen(c(p).boxShadow).split(/,(?![^(]*\))/).length >= 5))(v => v.split(/,(?![^(]*\))/).map(x => x.trim()).filter(x => !/rgba\(\d+, \d+, \d+, 0\)/.test(x)).join(', ')),
          size: new Set(pics.map(p => `${Math.round(r(p).width)}×${Math.round(r(p).height)}`)).size, wide: Math.round(r(pic).width), weights: [...new Set(stroked.map(e => parseFloat(c(e).strokeWidth)))].sort((a, b) => a - b).join(),
          // (a head's two sides apart, every value a readout steps through, its words measured in their face)
          apart: pics.filter(p => { const ts = [...p.querySelectorAll('.chrome text')], l = ts.filter(t => t.getAttribute('text-anchor') !== 'end').map(t => t.getBBox()), r = ts.filter(t => t.getAttribute('text-anchor') === 'end').map(t => t.getBBox()); return l.length && r.length && Math.max(...l.map(b => b.x + b.width)) > Math.min(...r.map(b => b.x)) - 6 }).map(p => p.closest('a').getAttribute('href').split('/')[2]),
          read: { grey: pics.every(p => [...p.querySelectorAll('.chrome text')].every(t => t.matches('.g'))), n: texts.length, mono: texts.every(t => /Geist/.test(t.face) && !/Mono/.test(t.face)) && texts.filter(t => !t.big).every(t => t.tabular), sizes: new Set(texts.map(t => `${t.big}:${t.size}`)).size, bigs: texts.filter(t => t.big).length, least: Math.min(...texts.map(t => t.px)), seen: texts.filter(t => t.seen).length },
          hot: Math.max(...pics.map(p => new Set([...p.querySelectorAll('.hot')].map(e => e.closest('g') ?? e)).size)), red: pics.filter(p => p.querySelector('.rec')).map(p => p.closest('a').getAttribute('href').split('/')[2]).join(),
          name: c(s.querySelector('.tiles .t-name')).color, rows: rows.length, ruled: rows.map(w => +(parseFloat(ruled(w).width) >= 1)).join(''), words: rows.every(w => Math.abs(r(w.querySelector('.words h3')).left - r(head).left) < 1.5),
          under: r(s.querySelector('.shelves')).top >= r(head).bottom - 1, old: !s.querySelector('.rows, .row, .tile, .t-line, [style*="--sx"]') && s.dataset.variants === 'stream swipe' } })
      check(laid.sheet && laid.grid && laid.rolls && laid.bare && laid.dividers >= 8 && laid.divided && laid.face === dark && laid.round === '4px' && laid.cast && laid.size === 1 && laid.wave && laid.weights === '1,1.5' && laid.hot <= 1 && laid.red === 'recorder' && laid.name === sheetInk && laid.rows === 4 && laid.ruled === '0111' && laid.words && laid.under && laid.old, `the tools on the sheet's dots, each a device of one size (${laid.wide} px wide here), black (${laid.face}), no dot on it, each figure's own grid, plain, a wave's short of its caret's ends, the MIDI notes a phrase about the grid's middle, the note rolls striped, nothing under the figure, a tag's corners, the cast of usage's code panels, one wave in all, ${laid.dividers} dividers white at the middle, its lines ${laid.weights} units besides the hairline, the cyan on ${laid.hot} thing at most, the red on ${laid.red || 'none'}, its name in the sheet's ink; a shelf a row, its words on the head's left edge, a rule between two (${laid.ruled}); none of the old forms`)
      check(!laid.apart.length && laid.read.n >= 40 && laid.read.mono && laid.read.sizes === 2 && laid.read.bigs >= 2 && laid.read.grey && laid.read.least >= 8 && laid.read.seen === laid.read.n && laid.heads === 1 && laid.foots === 0, `the devices' ${laid.read.n} readouts and their ${laid.read.bigs} large values in Geist, the page's sans, a readout's figures tabular, a size each, ${laid.read.least.toFixed(1)} px at the least at 1440 px, all in sight, a head's two sides 6 units apart at the least${laid.apart.length ? ` (but ${laid.apart.join(', ')})` : ''}, the head's on one line in every device, all of it in the one grey, no line under a figure`)
      const tool = page.locator('#tools .tiles a').nth(1), ink = () => tool.evaluate(a => getComputedStyle(a.querySelector('.t-name')).color)
      const calm = await ink()
      await tool.hover(), await page.waitForTimeout(400)
      const lit = await ink(), hot = await tone('var(--leaf-hot)')
      await page.mouse.move(0, 0)
      check(lit === hot && calm !== hot, `a tool under the hand: its name in the sheet's cyan (${lit})`)
      // (the keys: from the way to all of them on, through the part as it is laid, a shelf's words then its tiles; each
      // tile in the shelves' order, a ring round each)
      await page.locator('#tools .head .all').focus()
      const reached = []
      for (let i = 0; i < tiles.length + 40 && reached.length < tiles.length; i++) {
        await page.keyboard.press('Tab')
        const at = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return !a.closest('#tools') ? 'out' : a.closest('.tiles') ? [a.getAttribute('href').split('/')[2], cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1].join() : null })
        if (at === 'out') break
        if (at) reached.push(at)
      }
      check(reached.map(k => k.split(',')[0]).join() === tiles.map(t => t.slug).join() && reached.every(k => k.endsWith(',true')), `the keys reach every device in the shelves' order, a ring round each: ${reached.length} of ${tiles.length}`)
      await page.evaluate(() => document.activeElement.blur())
    }
    // what the tools are, a line in their head beside the part's name, as every part's is: the owner's words, no
    // count in it (the number changes)
    const lede = await page.$eval('#tools', t => { const r = e => e.getBoundingClientRect(), p = t.querySelector('.head > p'); return { says: p.textContent.replace(/\s+/g, ' ').trim(), counted: p.querySelectorAll('[data-utils]').length, beside: r(p).left >= r(t.querySelector('h2')).right && r(p).bottom <= r(t.querySelector('.tiles')).top, only: t.querySelectorAll('.head > p, .lede').length } })
    check(lede.says === 'Audio utilities that run in your browser, nothing uploaded. Built with audio packages.' && !lede.counted && lede.beside && lede.only === 1, `the tools' line in their head, beside their name, over the sheet: ${lede.says}`)
    // their shelves, each its name the way to its place in the index, its count; their tools all of them, each on one
    const shelves = await page.$$eval('#tools .shelves h3', hs => hs.map(h => [h.querySelector('a').getAttribute('href'), +h.querySelector('small').firstChild.textContent]))
    const onShelves = await page.$$eval('#tools .tiles > li', ls => ls.reduce((o, l) => ((o[l.dataset.shelf] ??= []).push(l.querySelector('a').getAttribute('href')), o), {}))
    check(shelves.map(([href]) => href.split('#')[1]).join() === 'convert,analyze,edit,make' && shelves.every(([href, k]) => index.includes(`id="${href.split('#')[1]}"`) && onShelves[href.split('#')[1]]?.length === k) && shelves.reduce((n, [, k]) => n + k, 0) === shelved, `their shelves, each to its place in the index, its count its tiles': ${shelves.map(([, k]) => k).join(' + ')} utilities`)
    // (under a shelf what is asked of it most, in a search's words: a few, lowercase, each the way to a tool of that
    // shelf, a page there is)
    const asks = await page.$$eval('#tools .shelf', ss => ss.map(s => ({ shelf: s.querySelector('h3 a').getAttribute('href').split('#')[1], asks: [...s.querySelectorAll('.asks a')].map(a => [a.textContent, a.getAttribute('href')]), seen: !!s.querySelector('.asks')?.getClientRects().length, under: s.querySelector('.asks').getBoundingClientRect().top >= s.querySelector('h3').getBoundingClientRect().bottom - 1, small: parseFloat(getComputedStyle(s.querySelector('.asks')).fontSize) })))
    check(asks.length === 4 && asks.every(s => s.seen && s.under && s.small >= 11 && s.asks.length >= 3 && s.asks.length <= 5 && s.asks.every(([ask, href]) => ask === ask.toLowerCase() && ask.length <= 24 && onShelves[s.shelf].includes(href))) && asks[0].asks[0].join() === 'mp3 to wav,/util/convert-audio/', `under each shelf what is asked of it most, in a search's words, each the way to a tool of that shelf: ${asks.map(s => `${s.shelf}: ${s.asks.map(a => a[0]).join(', ')}`).join('; ')}`)
    const counted = await page.$$eval('[data-utils]', bs => bs.map(b => +b.textContent)), all = await page.$eval('.utils .all', a => a.getAttribute('href'))
    check(all === '/util/' && counted.length >= 3 && counted.every(n => n === shelved) && shelved > 8, `all ${counted[0]} utilities a link away, as many as the index shelves (${shelved})`)
    // the page's words stand in the scale's sizes and weights and in no other (bar.css: eight sizes, the design
    // system's five and the three it has none for; 400 and 600): every word in sight, but a picture's (drawn to its
    // own units: a device's readouts are the drawing's, held to their own rules above), the logo's and the
    // playground's own; a card's code is the one size between two of the scale, and the title's poster line, as written,
    // the one over it (as large as its column lets its words stand on one line: home/index.css), a block's name's at the least
    {
      const type = await page.evaluate(() => { const sizes = new Map, weights = new Set, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), tenth = v => Math.round(parseFloat(v) * 10) / 10
        for (let n; (n = walk.nextNode());) { const e = n.parentElement; if (!n.textContent.trim() || !e.checkVisibility() || e.closest('svg, audio-repl, .site-brand, script, style, template, .vh, .uses .cases pre, #title .t.poster')) continue; const c = getComputedStyle(e), size = tenth(c.fontSize); if (!sizes.has(size)) sizes.set(size, e.className || e.tagName.toLowerCase()); weights.add(c.fontWeight) }
        const of = v => { const p = Object.assign(document.createElement('i'), { style: `font-size: ${v}` }); document.body.append(p); const k = tenth(getComputedStyle(p).fontSize); p.remove(); return k }
        return { sizes: [...sizes].sort((a, b) => a[0] - b[0]), scale: ['xs', 'sm', 'md', 'lg', 'xl', '2xl', 'heading', 'title'].map(k => of(`var(--text-${k})`)), weights: [...weights].sort(), code: [...document.querySelectorAll('.uses .cases pre')].filter(p => p.checkVisibility()).map(p => tenth(getComputedStyle(p).fontSize)), poster: [...document.querySelectorAll('#title .t.poster')].map(t => tenth(getComputedStyle(t).fontSize)) } })
      const off = type.sizes.filter(([size]) => !type.scale.includes(size))
      check(type.scale.join() === '11,13,16,18,22,32,43.2,64' && !off.length && type.sizes.length >= 7 && type.weights.join() === '400,600' && type.code.every(c => c >= type.scale[0] && c <= type.scale[1]) && type.poster.every(t => t >= type.scale[5]), `the page's words in ${type.sizes.length} sizes, all of the scale's (${type.scale.join(', ')} px here)${off.length ? `: not ${off.map(([size, at]) => `${size} px (${at})`).join(', ')}` : ''}; two weights (${type.weights.join(', ')}); a card's code ${[...new Set(type.code)].join(', ')} px, between its two smallest; the title's poster line ${type.poster.join(', ')} px, a block's name's at the least`)
    }
    // usage (start): the ways audiojs is used. No head, its name for a screen reader (above). The six ways a row of tabs,
    // each its name and a line on it, the one chosen the sheet's light, the others the dark, no lamp; under them the way
    // chosen (the first as the page opens; a press or the arrows choose another: radios), its parts rows as the tools'
    // and the modules' categories are: a title in the page's first column (the owner's to settle), what it is on the
    // other three: its least use on a black panel, what is audiojs's in the cyan; a few words on the way; its main uses,
    // a card a column, each a line over its code on a black panel; its links. What audio adds to its packages is said in
    // the library's few words
    const start = await page.$eval('#start', s => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, labels = [...s.querySelectorAll('.tabs label')], demos = [...s.querySelectorAll('.demos .demo')]
      return { name: s.querySelector('h2').textContent.trim(), ways: labels.map(l => l.querySelector('h3').textContent).join(), face: (size => labels.every(l => { const h = c(l.querySelector('h3')); return /Geist/.test(h.fontFamily) && !/Mono/.test(h.fontFamily) && h.fontWeight === '600' && h.fontSize === size && l.querySelector('h3 .slash')?.textContent === '/' && +c(l.querySelector('h3 .slash')).opacity === .5 }))((p => { const i = Object.assign(document.createElement('i'), { style: 'font-size: var(--text-xl)' }); s.append(i); const k = c(i).fontSize; i.remove(); return k })()), ruled: labels.map(l => { const a = c(l, '::after'), t = r(l); return +(a.backgroundColor === c(s.closest('.sheet')).backgroundColor && Math.abs(t.height / 16 - Math.round(t.height / 16)) < .01) }).join(''), lines: labels.every(l => { const w = l.querySelector('p').textContent.trim(); return /^[A-Z][^.]*[^.]$/.test(w) && w.split(/\s+/).length >= 2 && w.split(/\s+/).length <= 4 }), lamp: labels.map(l => +(c(l.querySelector('h3'), '::after').content !== 'none')).join(''), shown: demos.map(d => +!!d.getClientRects().length).join(''), says: demos.map(d => d.querySelector('pre.first').dataset.says).join(), first: demos.map(d => d.querySelector('pre.first').textContent.trim().split('\n').length).join(''), say: demos.every(d => d.querySelector('.say').textContent.trim().length > 40), cases: demos.map(d => d.querySelectorAll('.cases > li').length), told: demos.every(d => [...d.querySelectorAll('.cases > li')].every(li => li.querySelector(':scope > p').textContent.trim().length > 15 && li.querySelector(':scope > pre > code').textContent.trim())),
        refs: demos.map(d => [...d.querySelectorAll(':scope > .shelf > ul.refs > li > a.out')].map(a => [a.textContent.trim(), a.getAttribute('href'), !!a.querySelector('svg use[href="#i-out"]')])), ended: demos.every(d => d.lastElementChild.querySelector(':scope > ul.refs') && !d.querySelector('a.out:not(.refs a)')), dark: [...demos[0].querySelectorAll('pre')].map(p => c(p).backgroundColor).join('|'), under: r(labels[0]).bottom <= r(demos[0]).top,
        // (each way's parts rows, its title in the page's first column, what it is from the second: the least use and its command the three after, its words the second and third, its cards a column each, its links a row; a rule between two rows, none under the band)
        titles: demos.map(d => [...d.querySelectorAll(':scope > .shelf > .words h4')].map(h => h.textContent).join('+')).join(),
        rows: (k => { const b = r(s.querySelector('.begin')), col = parseFloat(c(document.body).getPropertyValue('--column')), gap = parseFloat(c(document.body).getPropertyValue('--gap')), at = e => Math.round(r(e).left - b.left), shelves = [...k.querySelectorAll(':scope > .shelf')], two = Math.round(col + gap)
          return shelves.map(x => +(ruled(x).width === '1px')).join('') === '0111' && shelves.every(x => at(x.querySelector('.words')) === 0) && [k.querySelector('.run'), k.querySelector('.say'), k.querySelector('.cases'), k.querySelector('.refs')].every(e => at(e) === two) && Math.abs(r(k.querySelector('.run')).right - b.right) < 1 && r(k.querySelector('.say')).right <= b.left + 3 * col + 2 * gap + 1 && [...k.querySelectorAll('.cases > li')].slice(0, 3).map(li => at(li)).join() === [1, 2, 3].map(i => Math.round(i * (col + gap))).join() })(demos[0]), sides: (cs => { const rows = Object.values(Object.groupBy(cs, li => Math.round(r(li).top))); return cs.every(li => r(li.querySelector('p')).bottom <= r(li.querySelector('pre')).top && c(li).borderTopWidth === '0px' && li.querySelector('pre').scrollWidth <= li.querySelector('pre').clientWidth) && rows.every(w => new Set(w.map(li => Math.round(r(li.querySelector('pre')).top))).size === 1 && new Set(w.map(li => Math.round(r(li.querySelector('pre')).bottom))).size === 1) && `${new Set(cs.map(li => Math.round(r(li).left))).size}×${rows.length}` })([...demos[0].querySelectorAll('.cases > li')]),
        imported: demos[0].querySelector('pre.first').textContent.split('\n')[0], polyfill: demos[0].querySelector('.cases > li:last-child pre').textContent.split('\n')[0], row: new Set(labels.map(l => Math.round(r(l).top))).size === 1 && labels.every((l, i) => !i || Math.abs(r(l).left - r(labels[i - 1]).right) < .5), in: r(demos[0]).right <= r(s.querySelector('.begin')).right + 1,
        adds: demos[0].querySelector('.say').textContent, block: !!s.querySelector('.adds'),
        named: demos[2].querySelector('.say').textContent, pkgs: [...demos[2].querySelectorAll('pre > code')].map(k => [...k.textContent.matchAll(/'((?:@audio\/)?[\w-]+)(?:\/polyfill)?'/g)].map(m => m[1])).flat().join() } })
    // (each way ends with its references, beside what it shows: the few a reader of it needs next, each with the page's
    // out-arrow, each answering, its anchor in the page it leads to: the site's here, GitHub's there, npm's by its
    // registry, npmjs.com answering a script with its bot wall; an address of another site asked once more a second
    // later where it answers otherwise: its rate limits are not the link's)
    const answers = await Promise.all(start.refs.flat().map(async ([said, href]) => { const url = new URL(href, base), npm = /^https:\/\/www\.npmjs\.com\/package\/(.+)$/.exec(url.href), ask = () => fetch(npm ? `https://registry.npmjs.org/${npm[1]}` : url.href.split('#')[0], { headers: { 'user-agent': 'Mozilla/5.0' } }).catch(() => null), first = await ask(), r = first?.ok || url.origin === new URL(base).origin ? first : await new Promise(go => setTimeout(go, 1000)).then(ask), text = r?.ok ? await r.text() : ''; return [said, href, r?.status, !url.hash || text.includes(`id="${url.hash.slice(1)}"`)] }))
    const startLost = answers.filter(a => a[2] !== 200 || !a[3])
    check(start.name === 'Usage' && start.ways === '/audio,/cli,/modules,/repl,/mcp,/app' && start.face && start.ruled === '100000' && start.lines && start.lamp === '000000' && start.shown === '100000' && start.says === 'js,sh,js,editor,mcp,sh' && start.first === '212111' && start.imported === "import audio from 'audio'" && start.polyfill === "import 'audio/polyfill'" && start.say && start.cases.join() === '4,3,3,1,3,1' && start.told && start.dark === Array(5).fill('rgb(29, 29, 29)').join('|') && start.under && start.rows && start.titles === 'Install+How it works+Examples+Links,Run+How it works+Examples+Links,Import+Names+Examples+Links,Edit+How it works+Example+Links,Connect+What it does+Examples+Links,Build+What it is+Example+Links' && start.sides === '3×2' && start.row && start.in && !startLost.length, `start: its ways a row of tabs, each named as a path, in the page's face, at the heavier weight, its slash half as strong, at the group's size, its line three or four words, no full stop (${start.ways}), whole cells, the one chosen the sheet's own ground, the others not (${start.ruled}), no lamp; under them the way chosen, its parts rows, a title in the page's first column (${start.titles.split(',')[0].replaceAll('+', ', ')}), a rule between two, none under the band; what each is from the second on the page's columns (${start.rows}): its least use on a black panel, the library's its import over it, a few words on it, its main uses (${start.cases.join(', ')}: the library's the three edits and the polyfill), a card a column, the library's ${start.sides}, each a line over its code, the panels of a row on one line top and foot, no line of code past its panel`)
    check(start.ended && start.refs.map(r => r.length).join() === '5,3,5,3,3,1' && start.refs.flat().every(r => r[2]) && !startLost.length, `each way ends with its links, a row (${start.refs.map(r => r.length).join(', ')}), each with the out-arrow, each answering, its anchor there: ${answers.map(a => `${a[0]} ${a[2]}${a[1].includes('#') ? ' #' : ''}`).join(', ')}${startLost.length ? `; not ${startLost.map(a => a[1]).join(', ')}` : ''}`)
    check(/\bpaging\b.*\bstreaming\b.*\bnon-destructive\b/.test(start.adds) && !start.block, `what audio adds to its packages said in the library's few words, no block of it`)
    // (the packages: how they are named, a family under @audio, its parts each a package, a library by its own name; the
    // code theirs: the @audio packages and the library of audiojs it names)
    check(/@audio\b/.test(start.named) && /@audio\/[\w-]+-[\w-]+/.test(start.named) && /\bweb-audio-api\b/.test(start.named) && start.pkgs.split(',').every(n => /^(@audio\/[\w-]+|web-audio-api)$/.test(n)) && start.pkgs.includes('@audio/decode'), `the packages named and found: ${start.pkgs}`)
    // (each way's marks a row under its line, from the words' left edge, 16 px each and a small step between (a trial,
    // the owner, 18 Nov: "I think icons in tabs can be under description - can we try?"; before it, the same day, a
    // row on the name's line at the tab's right end, the workshop's now: .work/home/usage/tabs-inline.css) (the
    // owner, 17 Nov: "make square layout for the icons", then "Keep them small, favicons size or less, these are
    // secondary icons"; 18 Nov: "better display icons inline if place allows", and at a tab's least width it does for
    // every way); each its file of home/ways/ (whose and where from, home/ways/README.md), a mask in the tab's quiet
    // ink, the dark's on the dark tabs, the sheet's on the chosen one, named for a screen reader, its tooltip two lines:
    // its name, what it stands for, reached two pixels round it; the tabs as tall as their two lines of words and their
    // room, whole cells)
    { const marks = await page.$eval('#start .tabs', t => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); t.append(i); const k = c(i).color; i.remove(); return k }
        return { soft: ink('var(--on-dark-3)'), sheet: ink('var(--on-leaf-3)'), tabs: [...t.querySelectorAll('label')].map(l => { const w = l.querySelector(':scope > .with'), h = l.querySelector('h3'), ms = [...w.children]
          return { files: ms.map(m => (c(m, '::after').maskImage || c(m, '::after').webkitMaskImage).match(/\/home\/ways\/([\w-]+)\.svg/)?.[1]).join('+'), named: ms.every(m => m.getAttribute('role') === 'img' && m.ariaLabel && m.title.split('\n')[0] === m.ariaLabel && m.title.split('\n').length === 2) && !w.ariaHidden,
            size: ms.every(m => Math.round(r(m).width) === 16 && Math.round(r(m).height) === 16 && c(m, '::before').inset === '-2px'), end: Math.abs(r(w).left - r(l.querySelector('p')).left) < 1 && Math.abs(r(w).top - r(l.querySelector('p')).bottom - 8) < 1 && ms.every(m => r(m).right <= r(w).right + .5),
            row: new Set(ms.map(m => Math.round(r(m).top))).size === 1 && Math.round(r(w).width) === 16 * ms.length + 4 * (ms.length - 1), ink: ms.every(m => c(m, '::after').backgroundColor === c(w).color) && c(w).color, tall: r(l).height } }) } })
      const files = marks.tabs.map(m => m.files).join(), tall = new Set(marks.tabs.map(m => m.tall)), lost = (await Promise.all([...new Set(files.split(/[+,]/))].map(async f => [f, (await fetch(`${base}/home/ways/${f}.svg`)).status]))).filter(([, st]) => st !== 200)
      check(files === 'node+deno+bun+browser,macos+linux+github-actions,npm+wasm+clap,browser+embed+macos,claude+openai+gemini+more,macos+node' && marks.tabs.every(m => m.named && m.size && m.end && m.row) && marks.tabs[0].ink === marks.sheet && marks.tabs.slice(1).every(m => m.ink === marks.soft) && tall.size === 1 && [...tall][0] % 16 === 0 && !lost.length, `each way's marks a row under its line, a step under it, from the words' left edge, 16 px each, 4 px between (${files}), each named, its tooltip its name and what it stands for, a mask in the tab's quiet ink (the dark's ${marks.soft}, the chosen tab's the sheet's ${marks.sheet}); every file there${lost.length ? ` but ${lost.map(l => l.join(' ')).join(', ')}` : ''}; every tab ${[...tall].join('/')} px, whole cells`) }
    // usage's code marked by lighthigh (home/index.js; the CSS Custom Highlight API, nothing wrapped round a word),
    // three inks and no more: what is audiojs's in the cyan (audio's name called, imported or run, a module of audiojs
    // and what is imported from one where it is called, the methods, audio's Audio and the polyfill's AudioContext, the
    // editor's element, the edit words of a command and of the editor's chain), what recedes in the dark's third ink (a
    // prompt, what a command prints, the punctuation), the rest the panel's own; no hand mark left in the code (b, i);
    // every black panel of the page a tag's corners
    await page.waitForFunction(() => CSS.highlights?.size > 0, null, { timeout: 20000 }).catch(() => {})
    const marked = await page.evaluate(() => {
      // (a highlight's colour as it is drawn on the code it paints: its var() read off the panel)
      const panel = v => { const p = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.querySelector('#start pre > code').append(p); const k = getComputedStyle(p).color; p.remove(); return k }
      const color = new Map(); for (const s of document.adoptedStyleSheets) for (const r of s.cssRules) { const m = /::highlight\(([\w-]+)\)/.exec(r.selectorText ?? ''); if (m) color.set(m[1], panel(r.style.color)) }
      const by = {}; for (const [name, h] of CSS.highlights ?? []) for (const r of h) { const code = r.startContainer.parentElement?.closest('#start pre > code'); if (!code) continue; const pre = code.parentElement, k = `${pre.closest('.demo').dataset.use}${pre.classList.contains('first') ? ' first' : ''}`; ((by[k] ??= {})[color.get(name)] ??= []).push(r.toString()) }
      const of = v => { const p = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(p); const k = getComputedStyle(p).color; p.remove(); return k }
      return { by, inks: [...new Set([...color.values()])], hot: of('var(--hot)'), quiet: of('var(--ink-3)'), hand: document.querySelectorAll('#start pre :is(b, i)').length,
        corners: [...document.querySelectorAll('#start pre, .eco .floater, #tools .tiles .pic')].map(e => getComputedStyle(e).borderTopLeftRadius).filter((v, i, a) => a.indexOf(v) === i).join() }
    })
    const lit = k => (marked.by[k]?.[marked.hot] ?? []).join(' '), quiet = k => marked.by[k]?.[marked.quiet] ?? []
    check(marked.inks.length === 2 && marked.inks.includes(marked.hot) && marked.inks.includes(marked.quiet) && !marked.hand && lit('js first') === "audio 'audio' audio trim normalize save" && lit('sh first') === 'audio trim normalize save' && lit('html first') === 'trim normalize' && lit('mcp first') === 'audio' && lit('pkg first') === "decode '@audio/decode' decode" && lit('app first') === '' && /^decode '@audio\/decode' lufs '@audio\/loudness' decode lufs wsola '@audio\/stretch-wsola' wsola 'web-audio-api\/polyfill' AudioContext resume createOscillator connect start$/.test(lit('pkg')) && /'audio\/polyfill'.*\bAudio\b.*\bplay\b/.test(lit('js')) && /\bhighpass play\b.*\bsave\b/.test(lit('sh')) && /^audio-repl\b/.test(lit('html')) && quiet('sh').includes('$') && quiet('sh').some(t => t.startsWith('✓ Loudness')) && quiet('js').includes('(') && marked.corners === '4px', `usage's code marked by lighthigh, the cyan and one grey over the panel's own (${marked.inks.join(', ')}); no hand mark left (${marked.hand}); the cyan on what is audiojs's: ${lit('js first')} | ${lit('pkg first')} | ${lit('sh first')} | ${lit('html first')} | ${lit('mcp first')}; ${lit('pkg')}; prompts, output and punctuation grey; the black panels' corners ${marked.corners}`)
    // (usage's code panels dark and flat, the form chosen (the owner, 17 Nov: "The code sections must be dark"; 18 Nov:
    // "make them flat, it's not device"): no cast, no edge along their top, no ring. On their own key (#code, ?code=…) a
    // trial, their lines numbered: plain as written, numbers (home/variants/code-numbers.css). In both, its text, what
    // is audiojs's and what recedes 4.5 to 1 at the least, as the page draws them; every code panel of usage on the
    // page's dark, opaque, flat; its label and the command's prompt the third ink; nothing outside usage changed, the
    // modules' floater dark and cast. The numbers on the second alone: a file's code of two lines or more (a script,
    // the page that embeds the editor) a gutter before its code, its numbers one to a line on the code's own lines, in
    // the third ink, 4.5 to 1 at the least, right-aligned; a terminal's panel none, nor a line of one; with no script none)
    const weigh = () => { const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
      const lum = k => { g.clearRect(0, 0, 1, 1); g.fillStyle = k; g.fillRect(0, 0, 1, 1); const [r, gr, bl, a] = g.getImageData(0, 0, 1, 1).data; return [.2126 * f(r) + .7152 * f(gr) + .0722 * f(bl), a] }
      window.lum = lum; window.ratio = (a, b) => { const [x, y] = [lum(a)[0], lum(b)[0]].sort((m, n) => n - m); return +((x + .05) / (y + .05)).toFixed(2) } }
    for (const form of ['plain', 'numbers']) {
      const { page: other, context } = await open(form === 'plain' ? '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library' : `/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library&code=${form}`, { width: 1440, height: 900 })
      if (form !== 'plain') await other.waitForFunction(f => document.querySelector('#code')?.dataset.variant === f && [...document.styleSheets].some(s => s.href?.endsWith(`/home/variants/code-${f}.css`) && s.cssRules.length), form, { timeout: 10000 }).catch(() => {})
      await other.evaluate(() => document.fonts.ready), await other.evaluate(weigh)
      const seen = await other.evaluate(() => {
        const c = getComputedStyle, r = e => e.getBoundingClientRect(), first = document.querySelector('#code .demo[data-use="js"] pre.first'), cmd = document.querySelector('#code .run > .install'), ground = c(first).backgroundColor, panels = [...document.querySelectorAll('#code :is(pre, .run > .install)')], floater = document.querySelector('.eco .floater')
        const at = (e, v) => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); e.append(i); const k = c(i).color; i.remove(); return k }
        const hot = at(first, 'var(--code-hot)'), quiet = at(first, 'var(--code-quiet)')
        // (each way's code: whether it is a file's of two lines or more, the numbers it is given, how far its code
        // stands in from the panel's room, the gutter's lines against the code's, its ink and its side)
        const file = p => !['sh', 'mcp', 'app', 'editor'].includes(p.dataset.says ?? p.closest('.demo').dataset.use), rows = []
        for (const way of ['js', 'sh', 'pkg', 'html', 'mcp', 'app']) {
          document.getElementById(`use-${way}`).click()
          for (const p of document.querySelectorAll(`#code .demo[data-use="${way}"] pre`)) { const k = p.querySelector(':scope > code'), n = k.textContent.split('\n').length, b = c(p, '::before')
            rows.push({ want: file(p) && n > 1 ? [...Array(n)].map((_, i) => i + 1).join('\n') : null, lines: p.dataset.lines ?? null, shift: +(r(k).left - r(p).left - parseFloat(c(p).paddingLeft)).toFixed(1), on: b.content !== 'none' && b.lineHeight === c(k).lineHeight && b.fontSize === c(k).fontSize && b.fontFamily === c(k).fontFamily, ink: b.color === quiet && b.textAlign === 'right', gutter: ratio(b.color, ground), past: p.scrollWidth - p.clientWidth }) }
        }
        document.getElementById('use-js').click()
        return { ground: ground === at(document.body, 'var(--dark)'), one: panels.every(p => c(p).backgroundColor === ground), opaque: lum(ground)[1] === 255,
          inks: [ratio(c(first).color, ground), ratio(hot, ground), ratio(quiet, ground)], label: c(first, '::after').content === 'none' && c(cmd.querySelector('.prompt')).color === quiet,
          flat: panels.every(p => c(p).boxShadow === 'none'), outside: c(floater).backgroundColor === at(document.body, 'var(--dark)') && c(floater).boxShadow !== 'none', rows } })
      const { rows } = seen, given = rows.filter(w => w.want)
      check(seen.ground && seen.one && seen.opaque && seen.inks.every(k => k >= 4.5) && seen.label && seen.flat && seen.outside, `usage's code dark and flat${form === 'plain' ? '' : ` (?code=${form})`}: every panel on the page's dark, opaque, no cast, no edge, no ring; its text ${seen.inks[0]}, what is audiojs's ${seen.inks[1]}, what recedes ${seen.inks[2]} to 1 on it; nothing on a panel says what it speaks, its prompt the third ink; the modules' floater dark and cast still`)
      // (a file's code given its numbers in both forms, by the script; shown in the numbers' form alone)
      const ok = rows.every(w => w.lines === w.want) && given.length === 10 && (form === 'plain' ? rows.every(w => w.shift === 0) : given.every(w => w.on && w.ink && w.gutter >= 4.5 && w.shift >= 16) && rows.filter(w => !w.want).every(w => w.shift === 0))
      check(ok, form === 'plain' ? `as written no line numbered: every code from its panel's room (${rows.filter(w => w.shift).length} shifted); the ${given.length} files' panels of two lines or more given their numbers for the trial` : `numbered (?code=numbers): the ${given.length} files' panels of two lines or more a gutter of their numbers on the code's own lines, the third ink (${given[0]?.gutter} to 1), right-aligned, the code ${Math.min(...given.map(w => w.shift))} to ${Math.max(...given.map(w => w.shift))} px in; ${rows.length - given.length} panels, terminals' and one-liners, none${rows.some(w => w.past > 0) ? `; cut by the gutter: ${rows.filter(w => w.past > 0).length} panels, by ${Math.max(...rows.map(w => w.past))} px at the most` : ''}`)
      if (form === 'plain') {
        // (the command under the hand and reached by the keys: nothing blue (the owner, 18 Nov: "don't make it blue,
        // looks weird"), its ground the panel's, the pointer a copy's, its prompt and its words a step brighter; the
        // keys' ring in the sheet's ink, 3 to 1 at the least on the sheet)
        const cmd = other.locator('#code .run > .install')
        const read = () => cmd.evaluate(b => { const c = getComputedStyle, at = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(i); const k = c(i).color; i.remove(); return k }, p = b.querySelector('.prompt')
          return { ground: c(b).backgroundColor === at('var(--dark)'), hot: [c(b).backgroundColor, c(b).color, c(p).color].includes(at('var(--hot)')), words: lum(c(b).color)[0], prompt: lum(c(p).color)[0], cursor: c(b).cursor, ring: c(b).outlineStyle !== 'none' && c(b).outlineColor === at('var(--on-leaf)') && ratio(c(b).outlineColor, at('var(--leaf)')) >= 3 } })
        await cmd.scrollIntoViewIfNeeded(), await other.mouse.move(0, 0), await other.waitForTimeout(200)
        const rest = await read()
        await cmd.hover(), await other.waitForTimeout(300)
        const hand = await read()
        await other.mouse.move(0, 0), await other.focus('#use-js'), await other.keyboard.press('Tab'), await other.waitForTimeout(300)
        const keys = { ...await read(), on: await cmd.evaluate(b => b === document.activeElement) }
        check(rest.ground && !rest.hot && hand.ground && !hand.hot && hand.cursor === 'copy' && hand.prompt > rest.prompt && hand.words > rest.words && keys.on && keys.ground && !keys.hot && keys.ring && keys.prompt > rest.prompt, `the command under the hand nothing blue: its ground the panel's, the pointer ${hand.cursor}, its prompt and words a step brighter (${rest.prompt.toFixed(2)} to ${hand.prompt.toFixed(2)}, ${rest.words.toFixed(2)} to ${hand.words.toFixed(2)}); by the keys the same, its ring in the sheet's ink`)
      }
      await context.close()
    }
    // (a terminal's panel, the command and the CLI's, the agents' and the app's first line, as wide as its longest line
    // and its room on whole cells, from the column's left edge, never past it, its line whole; a script's and the
    // editor's chain the column's width (the owner, 18 Nov: "Better limit code section width for terminal to be
    // smaller"). What it speaks in its top right corner, 8 px in from its top and its right, over its first line and
    // clear of it, so no line runs under it, the longest, 70 letters, too; on a phone none)
    for (const width of [1440, 1920, 390]) {
      const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height: 900 })
      await other.evaluate(() => document.fonts.ready)
      const laid = await other.evaluate(() => { const c = getComputedStyle, r = e => e.getBoundingClientRect(), out = []
        for (const way of ['js', 'sh', 'pkg', 'html', 'mcp', 'app']) {
          document.getElementById(`use-${way}`).click()
          for (const p of document.querySelectorAll(`#code .demo[data-use="${way}"] .run > *`)) { const run = p.parentElement, i = Object.assign(document.createElement('i'), { style: 'position: absolute; width: 1ch' }); p.append(i); const ch = r(i).width; i.remove()
            const a = c(p, '::after'), k = p.querySelector(':scope > code'), text = (k ?? p).textContent.split('\n'), top = k ? r(k).top - r(p).top : parseFloat(c(p).paddingTop)
            out.push({ way, el: p.localName, term: p.matches('.install, [data-says="sh"], [data-says="mcp"]'), w: +r(p).width.toFixed(2), run: +r(run).width.toFixed(2), left: +(r(p).left - r(run).left).toFixed(2), need: Math.max(...text.map(l => l.length)) * ch + 2 * parseFloat(c(p).paddingLeft), whole: p.scrollWidth <= p.clientWidth || r(p).width >= r(run).width - .5,
              label: a.content === 'none' ? null : { top: parseFloat(a.top), right: parseFloat(a.right), bottom: parseFloat(a.top) + parseFloat(a.height), clear: top - (parseFloat(a.top) + parseFloat(a.height)), longest: Math.max(...text.map(l => l.length)) } }) }
        }
        return out })
      await context.close()
      const terms = laid.filter(p => p.term), scripts = laid.filter(p => !p.term), cells = p => Math.abs(p.w - Math.min(p.run, Math.ceil((p.need - .01) / 16) * 16)) < .5
      check(terms.length === 4 && terms.every(p => cells(p) && Math.abs(p.left) < .5 && p.whole && p.w <= p.run && (width < 720 || p.w < p.run)) && scripts.every(p => Math.abs(p.w - p.run) < .5 && Math.abs(p.left) < .5), `at ${width} px a terminal's panel as wide as its line and its room on whole cells, from the column's left edge: ${terms.map(p => `${p.way} ${p.w}`).join(', ')} of ${terms[0]?.run} px${width < 720 ? ', the CLI\'s the column\'s, its line scrolled in it' : ''}; a script's and the chain the column's (${scripts.map(p => `${p.way} ${p.w}`).join(', ')})`)
      const named = laid.filter(p => p.label)
      // (the owner, 18 Nov: "js/sh is not necessary, it should be visually indicated and I think it's already clear")
      check(!named.length, `at ${width} px no panel says what it speaks (${named.length} labels)`)
    }
    {
      // (with no script: the code as written, no numbers, a terminal's panel as wide as its line)
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false }), other = await context.newPage()
      await other.route(base + '/*', async route => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()).replace(/( data-block="(?:usage|modules|utils|articles|about|roadmap|wild|comparison)") hidden/g, '$1') }) })
      await other.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library&code=numbers'), await other.evaluate(() => document.fonts.ready).catch(() => {})
      const bare = await other.$eval('#code', u => { const r = e => e.getBoundingClientRect(), cmd = u.querySelector('.run > .install'), first = u.querySelector('.demo[data-use="js"] pre.first')
        return { lines: u.querySelectorAll('[data-lines]').length, chars: [...u.querySelectorAll('.run > *')].filter(p => p.style.getPropertyValue('--chars')).length, gutter: [...u.querySelectorAll('pre')].filter(p => getComputedStyle(p, '::before').content !== 'none').length, narrow: r(cmd).width < r(first).width && cmd.scrollWidth <= cmd.clientWidth } })
      await context.close()
      check(!bare.lines && !bare.chars && !bare.gutter && bare.narrow, `with no script the code as written: no numbers (${bare.lines} given, ${bare.gutter} shown), the command's panel as wide as its line, whole`)
    }
    // (usage's tabs at four widths: the six ways a row of tabs on the band, the same radios; each its path, under it the
    // one line the page has on it, and at its right end the square of its marks, no drawing; the tabs one row, square,
    // each ground from the band's top, whole cells, the first tab's words on the content's left edge, the last ending on
    // its right edge where the six stand whole; the row's top and height on dot rows and whole cells. The one chosen the
    // sheet's own ground and inks, its marks the sheet's quiet ink; the others the dark, their marks the dark's; a
    // hairline of the dark's own between two of them, none beside the one chosen. Under the pointer a tab is the deeper
    // cyan with the lit ink, 4.5 to 1 at the least, and so at the focus. A press on another, then an arrow key, choose
    // and show what each shows under the row: its parts rows, a title in the page's first column and what it is from the
    // second where the page's columns hold a card, else a title over it. At 1440 and 1920 the row whole; at 1024 and 390
    // scrolled sideways, the page no wider than the window, the way chosen brought into sight)
    for (const [width, height, phone] of [[1440, 900], [1920, 1080], [1024, 768], [390, 844, true]]) {
      const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { isMobile: true, hasTouch: true } : {}) }), other = await context.newPage()
      await other.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
      await other.evaluate(() => document.fonts.ready)
      const lay = () => other.evaluate(width => {
        const r = e => e.getBoundingClientRect(), c = getComputedStyle, cell = parseFloat(c(document.body).getPropertyValue('--dot'))
        const at = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.querySelector('#start').append(i); const k = c(i).color; i.remove(); return k }
        const wrap = r(document.querySelector('#start > .wrap')), sheet = r(document.querySelector('.sheet')), row = document.querySelector('#start .tabs'), labs = [...row.querySelectorAll('label')], cols = labs.map(r)
        const off = v => { const k = v / cell; return Math.abs(k - Math.round(k)) * cell }, scrolled = c(row).overflowX !== 'visible' && row.scrollWidth > row.clientWidth + 1, sx = row.scrollLeft
        const shown = labs.findIndex(l => l.previousElementSibling.checked), marks = l => [...l.querySelectorAll('.mark')]
        const ground = l => c(l, '::after').backgroundColor, words = l => r(l).left + parseFloat(c(l).paddingLeft)
        const d = document.querySelector(`#start .demo[data-use="${labs[shown].htmlFor.slice(4)}"]`), shelves = [...d.querySelectorAll(':scope > .shelf')], wide = r(document.querySelector('#start .uses')).width >= 1248
        const col = parseFloat(c(document.body).getPropertyValue('--column')), gap = parseFloat(c(document.body).getPropertyValue('--gap'))
        return { scrolled, over: document.documentElement.scrollWidth - innerWidth,
          names: labs.map(l => l.querySelector('h3').textContent).join(), lines: labs.every(l => l.querySelectorAll('p').length === 1 && l.querySelector('p').offsetHeight > 0),
          cells: cols.map(k => +(k.width / cell).toFixed(2)).join(' '), one: new Set(cols.map(k => Math.round(k.top))).size === 1 && new Set(cols.map(k => Math.round(k.height))).size === 1 && labs.every(l => Math.abs(r(l).top + parseFloat(c(l, '::after').top) - sheet.top) < .5 && c(l, '::after').borderTopLeftRadius === '0px'),
          edges: cols.every(k => off(k.width) < .5) && Math.abs(words(labs[0]) + sx - wrap.left) < .5 && (scrolled || Math.abs(cols[5].right - wrap.right) < .5),
          rows: off(cols[0].top - sheet.top) < .5 && off(cols[0].height) < .5,
          rules: labs.slice(1).every((l, i) => { const b = c(l, '::before'), near = i + 1 === shown || i === shown; return near ? b.display === 'none' : b.display !== 'none' && b.width === '1px' && b.backgroundColor === at('var(--dark-rule)') }),
          bare: !row.querySelector('.art, .pic'), 
          // (its marks in a row under its line, a step under it, from the words' left edge, 16 px each (a trial); its
          // line the scale's smallest step under the name, at a label's leading: the owner, 18 Nov)
          under: labs.every(l => { const w = l.querySelector('.with'), ms = marks(l), p = l.querySelector('p'); return new Set(ms.map(m => Math.round(r(m).top))).size === 1 && ms.every(m => Math.round(r(m).width) === 16 && Math.round(r(m).height) === 16) && Math.abs(r(w).left - r(p).left) < .5 && Math.abs(r(w).top - r(p).bottom - 8) < .5 }),
          tight: labs.every(l => { const p = l.querySelector('p'); return Math.abs(r(p).top - r(l.querySelector('h3')).bottom - 4) < .5 && Math.abs(parseFloat(c(p).lineHeight) / parseFloat(c(p).fontSize) - 1.25) < .01 }),
          chosen: shown, lit: ground(labs[shown]) === at('var(--leaf)') && c(labs[shown].querySelector('h3')).color === at('var(--on-leaf)') && c(labs[shown].querySelector('h3'), '::after').content === 'none' && marks(labs[shown]).every(m => c(m, '::after').backgroundColor === at('var(--on-leaf-3)')),
          quiet: labs.every((l, i) => i === shown || ground(l) === at('var(--dark)') && marks(l).every(m => c(m, '::after').backgroundColor === at('var(--on-dark-3)'))),
          // (what it shows rows: where the page's columns hold a card, its title in the first, what it is from the second; narrower its title over it)
          seen: c(d).display === 'block' && r(d).top >= cols[0].bottom && shelves.length === 4 && shelves.every(x => { const w = x.querySelector('.words'), k = w.nextElementSibling; return Math.abs(r(w).left - wrap.left) < .5 && (wide ? Math.round(r(k).left - wrap.left) === Math.round(col + gap) : r(k).top >= r(w).bottom - .5 && Math.abs(r(k).left - wrap.left) < .5) }),
          inSight: scrolled ? cols[shown].left >= r(row).left - .5 && cols[shown].right <= r(row).right + .5 : true,
          // (where the row scrolls, its box from the sheet's top, so no tab's ground is cut by it)
          uncut: !scrolled || Math.abs(r(row).top - sheet.top) < .5 }
      }, width)
      // (read once nothing of the row is still changing colour: as the page opens a tab's inks can be a transition's
      // few ms from their own, and read then the chosen tab was "not lit" in one run of several)
      await other.waitForFunction(() => !document.querySelector('#start .tabs').getAnimations({ subtree: true }).some(a => a.playState === 'running'), null, { timeout: 3000 }).catch(() => {})
      const first = await lay()
      // (a way chosen in a row scrolled sideways is scrolled to, smoothly: read once its column is in sight and still)
      const settled = () => other.waitForFunction(() => { const row = document.querySelector('#start .tabs'), tab = row.querySelector('input:checked + label'), a = row.getBoundingClientRect(), b = tab.getBoundingClientRect(), x = row.scrollLeft
        return b.left >= a.left - .5 && b.right <= a.right + .5 && new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(row.scrollLeft === x)))) }, null, { timeout: 5000 }).catch(() => {})
      await other.click('#start label[for="use-pkg"]'); await other.mouse.move(0, 0); await other.waitForTimeout(250); await settled()
      const pressed = await lay()
      await other.focus('#use-pkg'); await other.keyboard.press('ArrowRight'); await other.waitForTimeout(250); await settled()
      // (the focus on the tab the arrow chose: it is the cyan, as under the pointer; let go, the sheet's light again)
      const tab = sel => other.$eval(sel, l => { const c = getComputedStyle; return [c(l, '::after').backgroundColor, c(l.querySelector('h3')).color, c(l.querySelector('p')).color, c(l.querySelector('.mark'), '::after').backgroundColor] })
      const focused = await tab('#start label[for="use-html"]')
      await other.evaluate(() => document.activeElement.blur()), await other.waitForTimeout(200)
      const keyed = await lay()
      let pointed = null
      if (!phone) { await other.hover('#start label[for="use-mcp"]'), await other.waitForTimeout(300); pointed = await tab('#start label[for="use-mcp"]'); await other.mouse.move(0, 0) }
      const [pane, lit] = [await other.evaluate(() => { const i = Object.assign(document.createElement('i'), { style: 'color: var(--pane)' }); document.body.append(i); const k = getComputedStyle(i).color; i.remove(); return k }), await other.evaluate(() => { const i = Object.assign(document.createElement('i'), { style: 'color: var(--lit)' }); document.body.append(i); const k = getComputedStyle(i).color; i.remove(); return k })]
      const lights = [focused, ...(pointed ? [pointed] : [])]
      // (the contrast of each word on its ground, by WCAG 2's relative luminance, read off a canvas)
      const read = Math.min(...await other.evaluate(pairs => { const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
        const lum = k => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = k; g.fillRect(0, 0, 1, 1); const [r, gr, bl] = g.getImageData(0, 0, 1, 1).data; return .2126 * f(r) + .7152 * f(gr) + .0722 * f(bl) }
        return pairs.map(([a, b]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + .05) / (y + .05)).toFixed(2) }) }, lights.flatMap(t => [[t[1], t[0]], [t[2], t[0]]])))
      // (its marks quieter than its words there, 3 to 1 at the least: secondary)
      const quiet = Math.max(...await other.evaluate(pairs => { const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
        const lum = k => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = k; g.fillRect(0, 0, 1, 1); const [r, gr, bl] = g.getImageData(0, 0, 1, 1).data; return .2126 * f(r) + .7152 * f(gr) + .0722 * f(bl) }
        return pairs.map(([a, b]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + .05) / (y + .05)).toFixed(2) }) }, lights.map(t => [t[3], t[0]])))
      await context.close()
      const all = [first, pressed, keyed]
      // (which of its conditions does not hold, and at which of its three moments: said with the failure)
      const amiss = [...all.flatMap((m, i) => ['one', 'edges', 'rows', 'rules', 'lit', 'quiet', 'seen', 'inSight', 'uncut'].filter(k => !m[k]).concat(m.over > 0 ? ['over'] : []).map(k => `${['as it opens', 'pressed', 'keyed'][i]}: ${k}`)), ...['lines', 'bare', 'under', 'tight'].filter(k => !first[k]), ...(lights.every(t => t[0] === pane && t[1] === lit) ? [] : [`the lit tab ${lights.map(t => t.slice(0, 2).join(' on ')).join('; ')}`])]
      check(first.names === '/audio,/cli,/modules,/repl,/mcp,/app' && !amiss.length && [first.chosen, pressed.chosen, keyed.chosen].join() === '0,2,3' && first.scrolled === width < 1101 && read >= 4.5 && quiet < read && quiet >= 3,
        `${amiss.length ? `(not: ${amiss.join(', ')}) ` : ''}usage's tabs at ${width}: the six ways one row on the band, square, each from the band's top (${first.names}), each its line 4 px under the name at a label's leading and its marks in a row a step under that, no drawing, ${first.cells} cells wide, the first's words on the content's left edge${first.scrolled ? ', scrolled sideways, the page no wider than the window, the way chosen brought into sight' : ', the last ending on its right edge'}, the row on dot rows; the one chosen the sheet's light, its marks the sheet's quiet ink, the others the dark, theirs the dark's, a hairline between two, none beside it (/audio, a press on /modules, an arrow to /repl: ${[first.chosen, pressed.chosen, keyed.chosen].join(', ')}); ${pointed ? 'pointed at and ' : ''}at the focus the deeper cyan, its words the lit ink, ${read} to 1, its marks quieter, ${quiet}; what it shows under the row, its parts rows${width > 1100 ? ', a title in the first column, what it is from the second' : ', a title over each'}`)
    }
    // (the page's top edge, every page's (bar.css .site-load, bar.js; the owner, 17 Nov: "a white or dark progress pwm
    // bar ... when loaded - display top darker border", then "I meant same width as scrollbar and sidebar"): a bar of
    // the page's dark along its top as thick as the bar at its left and the scrollbar's track (--bar), from past the
    // left bar to the track, the header under it; where a scrollbar takes no room (Chromium's mobile emulation at a
    // desktop's width), a strip 4 px thin over the header, taking none. Along its very top, while the page loads or
    // works, a stripe (the owner, 20 Nov: "make it thinner, the size and style of the link underlines ... it loads
    // strangely in 3 parts - can we make it load in 1 part? ... Can we make it cover the border-left of the page, to
    // be full-width? Also when it fades out ... it must reduce pulse width gradually to make visual effect
    // \"disappearing to the right\""): the links' own ticks, 4 px tall, a tick each 8 px from the window's left edge to
    // the page's right side; loading slowly (the network throttled), on from nothing in one sweep, never back; loaded,
    // none lit, the plain dark bar, nothing under it moved; on the home the playground working, its ticks again, then
    // off to the right, the left ones first; its own figure (the progress event repl/embed.js sends), then none;
    // where motion is reduced no stripe)
    for (const [path, dark] of [['/', true], ['/util/loudness/', false]]) {
      // (the stripe: how many ticks are on, how many show at all and which is the first of those)
      const stripe = p => p.evaluate(() => { const r = document.querySelector('.site-load .ticks'); if (!r || !r.checkVisibility()) return null; const ws = [...r.children].map(i => i.getBoundingClientRect().width), b = r.getBoundingClientRect(); return { n: ws.length, on: r.querySelectorAll('i.on').length, lit: ws.filter(w => w > .05).length, first: ws.findIndex(w => w > .05), box: [b.left, b.right, b.top, b.height].map(v => Math.round(v)), step: ws.length > 1 ? r.children[1].getBoundingClientRect().left - r.children[0].getBoundingClientRect().left + (ws[1] - ws[0]) / 2 : 0, pitch: ws.length > 1 ? r.children[1].offsetLeft - r.children[0].offsetLeft : 0 } })
      const look = async (overlay = false) => {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, isMobile: overlay }), other = await context.newPage()
        await other.goto(base + path, { waitUntil: 'domcontentloaded' })
        const at = () => other.evaluate(() => { const s = document.querySelector('.site-load'), r = s.getBoundingClientRect(), first = document.querySelector('main, .site-page')?.getBoundingClientRect()
          const ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(i); const k = getComputedStyle(i).color; i.remove(); return k }
          return { bar: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar')) || 0, box: [r.left, r.right, r.top, r.height].map(v => Math.round(v)), left: Math.round(document.body.getBoundingClientRect().left), right: Math.round(document.querySelector('.sheet, .site-page').getBoundingClientRect().right), head: Math.round(document.querySelector('.site-top').getBoundingClientRect().top), laid: [document.querySelector('.site-top').getBoundingClientRect().top, first?.top].join(), plain: getComputedStyle(s).backgroundColor === ink('var(--dark)') } })
        const early = await at()
        // (loaded: the stripe made, and no tick of it showing)
        await other.waitForFunction(() => document.readyState === 'complete' && document.querySelector('.site-load .ticks') && !document.querySelector('.site-load .ticks i'), null, { timeout: 30000 }).catch(() => {})
        await other.waitForTimeout(400)
        const late = await at(), row = await stripe(other)
        let worked, went = [], figured, ended
        if (path === '/' && !overlay) {
          const fire = mode => other.evaluate(mode => document.querySelector('audio-repl').dispatchEvent(new CustomEvent('mark', { detail: { audio: 'mark', mode } })), mode)
          await fire('work'); await other.waitForTimeout(900)
          worked = await stripe(other)
          await fire('rest')
          for (let k = 0; k < 30; k++) { went.push(await stripe(other)); await other.waitForTimeout(60) }
          // (its own figures, the progress event repl/embed.js sends: a share, then done)
          const say = d => other.evaluate(d => document.querySelector('audio-repl').dispatchEvent(new CustomEvent('progress', { detail: d })), d)
          await say({ p: .4 }); await other.waitForTimeout(700)
          figured = await stripe(other)
          await say({ done: true }); await other.waitForTimeout(2200)
          ended = await stripe(other)
        }
        await context.close()
        return { early, late, row, worked, went, figured, ended }
      }
      const framed = await look(), thin = await look(true), { early, late, row } = framed
      // (throttled: Chromium's network at 1.6 Mb/s, 150 ms, the cache off; the stripe read every 100 ms from its first tick)
      const slow = await browser.newContext({ viewport: { width: 1440, height: 900 } }), sp = await slow.newPage(), cdp = await slow.newCDPSession(sp)
      await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e5, uploadThroughput: 9e4 })
      sp.goto(base + path, { waitUntil: 'commit', timeout: 120000 }).catch(() => {})
      const ticking = await sp.waitForFunction(() => document.querySelector('.site-load .ticks i.on'), null, { timeout: 60000, polling: 50 }).then(() => true, () => false)
      const sweep = []; let laid
      for (let k = 0; ticking && k < 25; k++) { const t = await stripe(sp).catch(() => null); if (t?.n) laid ??= t, sweep.push(t.on / t.n); await sp.waitForTimeout(100) }
      await slow.close()
      const still = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), rp = await still.newPage()
      await rp.goto(base + path, { waitUntil: 'load' }); await rp.waitForTimeout(600)
      const calm = await stripe(rp)
      await still.close()
      // (up to its fullest: once whole it goes, off to the right, and reads empty after)
      const upto = sweep.slice(0, sweep.indexOf(Math.max(...sweep)) + 1), one = upto.length > 5 && upto[0] < .6 && upto.every((v, k) => !k || v >= upto[k - 1] - 1e-6) && upto.at(-1) > upto[0]
      // (going: none comes back, and the first tick still showing stands further right each time, till none shows)
      const going = framed.went.filter(Boolean), firsts = going.filter(t => t.lit > 0).map(t => t.first), off = going.length > 5 && going.at(-1).lit === 0 && firsts.length > 2 && firsts.every((v, k) => !k || v >= firsts[k - 1]) && firsts.at(-1) > firsts[0]
      check(late.bar > 0 && late.plain && late.box.join() === [late.left, late.right, 0, late.bar].join() && late.head === late.bar && early.laid === late.laid
        && laid && laid.box.join() === [0, late.right, 0, 4].join() && laid.pitch === 8 && laid.n === Math.floor(late.right / 8) && row && row.n === 0
        && thin.late.bar === 0 && thin.late.box[3] === 4 && thin.late.head === 0 && thin.late.plain && ticking && one && calm === null
        && (path !== '/' || framed.worked?.on > 0 && framed.worked.lit > 0 && off && Math.abs(framed.figured.on / framed.figured.n - .4) < .02 && framed.ended.lit === 0),
        `the page's top edge on ${path} (${dark ? 'on the dark' : 'on the sheet'}): a bar of the dark ${late.box[3]} px thick, the scrollbar's track's and the left bar's width (${late.bar} px), from ${late.box[0]} to ${late.box[1]} px, the header under it (${late.head} px); with no scrollbar's room a strip ${thin.late.box[3]} px over the header (${thin.late.head} px); along its top a stripe ${laid?.box[3]} px tall from the window's left edge (${laid?.box[0]} to ${laid?.box[1]} px), ${laid?.n} ticks a step of ${laid?.pitch} px; loaded, no tick kept (${row?.n}), nothing under it moved (${early.laid} | ${late.laid}); throttled, on from nothing in one sweep (${sweep.slice(0, 8).map(v => Math.round(100 * v)).join(' ')} … ${Math.round(100 * (upto.at(-1) ?? 0))} %${one ? '' : ': not one sweep'}); ${path === '/' ? `the playground working, its ticks (${framed.worked?.on} on), then off to the right, the left ones first (the first showing: ${firsts.filter((v, k) => !k || v !== firsts[k - 1]).slice(0, 8).join(' ')}${off ? '' : ': not so'}); its own figure, 0.4 (${framed.figured?.on} of ${framed.figured?.n}), then none (${framed.ended?.lit}); ` : ''}where motion is reduced no stripe (${calm === null})`)
    }
    // (the frame's size, the owner's (18 Nov: "Ok border - on bigger screens (mbp 16) it can become 22, in smaller
    // screens (when less than 1728 for content) - it can become a scrollbar width"): in a window under 1728 px the
    // scrollbar's width, from 1728 px on 22 px (bar.css --edge, --edge-top), on its three sides: the left bar, the right
    // (the scrollbar's track and the band of the dark past it) and the top bar each that thick, the header under it;
    // the content, its columns and its gaps whole cells, the margins and the content the sheet between the bars; the
    // playground from the window's very left edge to the scrollbar, one frame, its words on the content's edges; the
    // page no wider than the window: at 1440 × 900, 1728 × 1117 and 1920 × 1080. Resized from 1700 to 1800 px and back,
    // the frame with it and the playground's words on the content's edges each time, its frame the one made first (it
    // works the frame's sides out in its own width). A tool's page and an article at 1728 × 1117 the same, nothing past
    // the window. Where the scrollbar takes no room (a phone's browser; Chromium's mobile emulation at a desktop's width,
    // 1920 px), no frame)
    {
      const bar = span.bar, want = width => width >= 1728 ? 22 : bar
      const ready = p => p.waitForFunction(() => { const repl = document.querySelector('audio-repl'); return 'ready' in (repl?.dataset ?? {}) && repl.querySelector('iframe')?.contentDocument?.querySelector('.status') }, null, { timeout: 40000 }).then(() => settled(p), () => {}).then(() => p.waitForTimeout(400))
      const frame = p => p.evaluate(() => {
        const r = q => document.querySelector(q)?.getBoundingClientRect(), de = document.documentElement, b = getComputedStyle(document.body), px = v => Math.round(v * 10) / 10, sheet = r('.sheet, .site-page')
        const f = document.querySelector('audio-repl iframe'), fr = f?.getBoundingClientRect(), st = f?.contentDocument?.querySelector('.status'), sb = st?.getBoundingClientRect(), sc = st && getComputedStyle(st)
        return { width: innerWidth, track: px(innerWidth - de.getBoundingClientRect().right), left: px(sheet.left), right: px(innerWidth - sheet.right), top: px(r('.site-load').height), head: px(r('.site-top').top),
          lengths: ['--content', '--column', '--gap', '--frame', '--frame-r'].map(n => parseFloat(b.getPropertyValue(n))), sheet: px(sheet.width), edges: [r('.site-brand').left, innerWidth - r('.site-gh').right].map(px), wide: de.scrollWidth - de.clientWidth,
          ...f && { repl: [px(r('audio-repl').left), px(innerWidth - r('audio-repl').right)], frames: document.querySelectorAll('audio-repl iframe').length, kept: f.dataset.kept ?? '', words: [sb.left + parseFloat(sc.paddingLeft), innerWidth - fr.right + fr.width - (sb.right - parseFloat(sc.paddingRight))].map(px) } }
      })
      const held = (got, side = want(got.width)) => got.left === side && got.right === side && got.track === bar && got.top === side && got.head === side && got.lengths.slice(0, 3).every(v => v > 0 && v % 16 === 0) && Math.abs(got.lengths[3] + got.lengths[0] + got.lengths[4] - got.sheet) < .5 && got.wide <= 0
        && (!got.repl || got.repl.join() === [0, bar].join() && got.frames === 1 && got.words.every((v, k) => Math.abs(v - got.edges[k]) <= 1.5))
      const said = got => `${got.width} px: the left ${got.left}, the right ${got.right} (the track ${got.track}), the top ${got.top}, the header at ${got.head}; the content ${got.lengths[0] / 16} cells, its columns ${got.lengths[1] / 16}, its gaps ${got.lengths[2] / 16}, its margins ${got.lengths[3]} and ${got.lengths[4]} px${got.repl ? `; the playground ${got.repl}, its words ${got.words} on the content's edges ${got.edges}` : ''}; ${got.wide} px past the window`
      const seen = []
      for (const [width, height] of [[1440, 900], [1728, 1117], [1920, 1080]]) {
        const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
        await ready(other), seen.push(await frame(other))
        await context.close()
      }
      check(seen.every(got => held(got)), `the frame the scrollbar's width under a 1728 px window and 22 px from it on, on three sides: ${seen.map(got => `${held(got) ? '' : 'NOT '}${said(got)}`).join('; ')}`)
      const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width: 1700, height: 1000 }), turns = []
      await ready(other), await other.evaluate(() => { document.querySelector('audio-repl iframe').dataset.kept = 'first' }), turns.push(await frame(other))
      for (const width of [1800, 1700]) await other.setViewportSize({ width, height: 1000 }), await other.waitForTimeout(1200), turns.push(await frame(other))
      await context.close()
      check(turns.every(got => held(got) && got.kept === 'first'), `resized from 1700 to 1800 px and back, the frame with it, the playground's frame the one made first and its words on the content's edges each time: ${turns.map(got => `${held(got) ? '' : 'NOT '}${said(got)}`).join('; ')}`)
      const under = []
      for (const path of ['/util/loudness/', '/lab/waveform/']) {
        const { page: other, context } = await open(path, { width: 1728, height: 1117 })
        await other.waitForLoadState('networkidle').catch(() => {}), under.push([path, await frame(other)])
        await context.close()
      }
      check(under.every(([, got]) => held(got)), `a page under the home at 1728 × 1117 framed the same: ${under.map(([path, got]) => `${held(got) ? '' : 'NOT '}${path} ${said(got)}`).join('; ')}`)
      const none = []
      for (const [width, height] of [[390, 844], [1920, 1080]]) {
        const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), pocket = await context.newPage()
        await pocket.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
        none.push(await pocket.evaluate(() => { const de = document.documentElement, i = Object.assign(document.createElement('i'), { style: 'position: absolute; width: var(--edge)' }); document.body.append(i); const edge = i.getBoundingClientRect().width; i.remove(); return { width: innerWidth, edge, left: document.body.getBoundingClientRect().left, right: innerWidth - document.querySelector('.sheet').getBoundingClientRect().right, strip: document.querySelector('.site-load').getBoundingClientRect().height, head: document.querySelector('.site-top').getBoundingClientRect().top, wide: de.scrollWidth - de.clientWidth } }))
        await context.close()
      }
      check(none.every(p => p.edge === 0 && p.left === 0 && p.right === 0 && p.strip === 4 && p.head === 0 && p.wide <= 0), `where the scrollbar takes no room no frame: ${none.map(p => `${p.width} px: ${p.edge} px, ${p.left} and ${p.right} at the sides, a strip ${p.strip} px over the header at ${p.head}, ${p.wide} px past the window`).join('; ')}`)
    }
    // (the time under the playground's picture midway between the waveform and the window's foot (the owner, 19 Nov:
    // "The current time is not aligned by the center of bottom area from waveform to the end of the screen - can we
    // center it?"): the frame's room under the picture reaches the opening's foot (ui foot), none of the opening's own
    // under it; from the grid's last line to the time's digits (both found in the picture's pixels) as far as from the
    // digits to the opening's foot, within 2 px, at 1440 × 900, 1728 × 1117 and 1920 × 1080; the digits the lowest run
    // of inked rows over the clock's width: a time of the row under the grid may stand over them, as 0:02 of a sound
    // of 20 s does)
    { const at = []
      for (const [width, height] of [[1440, 900], [1728, 1117], [1920, 1080]]) {
        const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
        await other.waitForFunction(() => 'ready' in (document.querySelector('audio-repl')?.dataset ?? {}), null, { timeout: 30000 }).catch(() => {}); await settled(other); await other.waitForTimeout(1200)
        const box = await other.evaluate(() => { const f = document.querySelector('audio-repl iframe'), fr = f.getBoundingClientRect(), d = f.contentDocument, pic = [...d.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0].getBoundingClientRect(), clock = d.querySelector('.clock').getBoundingClientRect()
          return { picFoot: pic.bottom + fr.top, clock: [clock.left + fr.left, clock.right + fr.left], foot: document.querySelector('.hero').getBoundingClientRect().bottom } })
        const y0 = Math.round(box.picFoot - 60), shot = await other.screenshot({ fullPage: true, clip: { x: 0, y: y0, width, height: Math.round(box.foot) - y0 } })
        const px = await other.evaluate(async ([b64, cx]) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width
          const lum = (x, y) => { const i = (y * W + x) * 4; return .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2] }
          let grid = -1, top = -1, foot = -1
          for (let y = 0; y < c.height; y++) { let n = 0; for (let x = 20; x < W - 40; x += 4) if (lum(x, y) > 45 && lum(x, y) < 140) n++; if (n > (W - 60) / 4 * .6) grid = y }
          for (let y = 0; y < c.height; y++) { let ink = false; for (let x = Math.round(cx[0]); x < Math.round(cx[1]); x++) if (lum(x, y) > 150) { ink = true; break } if (ink) { if (top < 0 || y - foot > 1) top = y; foot = y } }
          return [grid, top, foot + 1] }, [shot.toString('base64'), box.clock])
        at.push([px[1] - px[0], Math.round(box.foot) - y0 - px[2]])
        await context.close()
      }
      check(at.every(([near, far]) => near > 0 && Math.abs(far - near) <= 2), `the time midway between the waveform and the opening's foot: from the grid's last line to its digits, then from them to the opening's foot, ${at.map(([near, far]) => `${near} and ${far} px`).join(', ')} at 1440 × 900, 1728 × 1117 and 1920 × 1080`) }
    // (the mark while the playground is scrubbed: the header's and, where the title is the logo, the title's, are told no
    // zero axis (bar.js, home/index.js): the playground's sway draws one under the sound it hears, these a held sine, and
    // it read as a grey bar across them (the owner, 17 Nov). Each mark's sways caught as the page's own script gives them)
    {
      const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library&title=mark', { width: 1440, height: 900 })
      await other.waitForFunction(() => !document.querySelector('.site-top .site-brand canvas')?.hidden && !document.querySelector('.title-mark canvas')?.hidden, null, { timeout: 15000 }).catch(() => {})
      const axes = await other.evaluate(async () => {
        const { mark } = await import('/audio/logo/mark.js'), told = { head: [], title: [] }
        for (const [k, q] of [['head', '.site-top .site-brand'], ['title', '.title-mark']]) { const it = mark(document.querySelector(q)), set = it.set; it.set = c => { told[k].push(c.axis); return set.call(it, c) } }
        const repl = document.querySelector('audio-repl'), fire = detail => repl.dispatchEvent(new CustomEvent('mark', { detail: { audio: 'mark', ...detail } }))
        fire({ mode: 'scrub' }); for (let i = 0; i < 4; i++) fire({ turn: .25 }); fire({ mode: 'play' }); fire({ mode: 'rest' })
        return told })
      await context.close()
      check(axes.head.length >= 3 && axes.title.length >= 3 && [...axes.head, ...axes.title].every(a => a === 0), `the marks while the playground is scrubbed, plays and rests, told no zero axis, the header's (${axes.head.join(', ')}) and the title's (${axes.title.join(', ')})`)
    }
    // a count beside a group's name, a category's in the modules and a shelf's in the tools: a soft tag (a faint
    // ground, a tag's corners as the count on a part's name has, the scale's smallest words), its middle on the middle
    // of the name's lowercase
    const counts = await page.$$eval(':is(.eco, #tools) .words h3 small', ss => ss.map(s => { const h = s.closest('h3'), cs = getComputedStyle(s), probe = Object.assign(document.createElement('i'), { style: 'display: inline-block; width: 0; height: 0; vertical-align: baseline' }); h.insertBefore(probe, s); const base = probe.getBoundingClientRect().bottom; probe.remove()
      const x = parseFloat(getComputedStyle(h).fontSize) * .534, r = s.getBoundingClientRect(); return { off: Math.abs((r.top + r.bottom) / 2 - (base - x / 2)), ground: cs.backgroundColor !== 'rgba(0, 0, 0, 0)', round: cs.borderTopLeftRadius === getComputedStyle(document.querySelector('.head h2 .tag')).borderTopLeftRadius, size: parseFloat(cs.fontSize), shown: r.height > 0 } }).filter(c => c.shown))
    check(counts.length >= 14 && counts.every(c => c.ground && c.round && c.size === 11 && c.off <= 1.5), `the counts beside a category's and a shelf's name (${counts.length}), each a soft tag, its corners a part's count's, its middle ${Math.max(...counts.map(c => c.off)).toFixed(1)} px off the middle of the name's lowercase at the most`)
    {
      await page.evaluate(() => scrollTo(0, 0))
      // (another way chosen: its demo in the panel's place, the first one's gone, its tab the sheet's light; by the keys too)
      // (read with the focus let go and the tab's ground settled: at the focus a tab is the cyan)
      const read = async () => { await page.evaluate(() => document.activeElement?.blur()); await page.waitForTimeout(250); return page.$eval('#start', s => { const leaf = getComputedStyle(s.closest('.sheet')).backgroundColor; return [[...s.querySelectorAll('.demos .demo')].map(d => +!!d.getClientRects().length).join(''), [...s.querySelectorAll('.tabs label')].map(l => +(getComputedStyle(l, '::after').backgroundColor === leaf)).join('')].join() }) }
      await page.locator('#start label[for="use-sh"]').click()
      await page.waitForTimeout(350)
      const chosen = await read()
      await page.locator('#use-sh').focus()
      await page.keyboard.press('ArrowDown')
      await page.waitForTimeout(350)
      const keyed = await read()
      await page.locator('#start label[for="use-js"]').click()
      check(chosen === '010000,010000' && keyed === '001000,001000', `a way pressed, its demo in the panel and its tab the sheet's light (${chosen}); the arrow, the next (${keyed})`)
    }
    // the sheet straight under the opening: usage its first part, with no head, its tabs on a band of the page's dark
    // from the sheet's very top, so the opening's dark runs on into it; the sheet's light under the band
    const joined = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, board = document.querySelector('.board'), sheet = document.querySelector('.sheet'), s = document.querySelector('#start'), ink = v => (p => { document.body.append(p); const k = c(p).color; p.remove(); return k })(Object.assign(document.createElement('i'), { style: `color: ${v}` }))
      return { order: [board.nextElementSibling.classList[0], sheet.firstElementChild.id].join(), under: Math.round(r(sheet).top - r(board).bottom), ground: c(sheet).backgroundColor === ink('var(--leaf)'), head: !!s.querySelector('.head'), band: c(s.querySelector('.uses'), '::before').backgroundColor === ink('var(--dark)') && c(board).backgroundColor !== c(sheet).backgroundColor } })
    check(joined.order === 'sheet,start' && joined.under === 0 && joined.ground && !joined.head && joined.band, `the sheet straight under the opening (${joined.under} px), usage its first part, no head, its tabs on the page's dark from the sheet's top, the opening's dark running on into it, the sheet's light under them`)
    // (on a phone usage's six tabs a row scrolled sideways from the sheet's left edge to its right (a phone's window's),
    // no scrollbar, the page no wider; each its name, its line and its square of marks; a part's title over it; under the row
    // what the way chosen shows alone, as wide as the page, its references under it: the command whole in its panel, a
    // line of code longer than the page scrolled in its panel, and no word of usage but in the row cut at the window's
    // right edge. Another tab pressed: what it shows in its place; the last pressed, the row scrolled to its end, the tab
    // whole in sight; the arrow from it, the first, the row back)
    {
      const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width: 390, height: 844 })
      const laid = () => other.$eval('#start', s => { const de = document.documentElement, edge = de.clientWidth, r = e => e.getBoundingClientRect(), seen = e => !!e?.getClientRects().length, tabs = s.querySelector('.tabs'), labs = [...tabs.querySelectorAll('label')], sheet = r(s.closest('.sheet')), on = labs.find(l => l.previousElementSibling.checked)
        return { cut: [...s.querySelectorAll('.demo, .say, .cases p, pre, .refs')].filter(e => seen(e) && r(e).right > edge + .5).map(e => e.className || e.tagName.toLowerCase()), scrolls: [...s.querySelectorAll('pre.first')].some(p => seen(p) && p.scrollWidth > p.clientWidth),
          row: new Set(labs.map(l => Math.round(r(l).top))).size === 1, slid: [tabs.scrollWidth > tabs.clientWidth, Math.round(r(tabs).left - sheet.left), Math.round(sheet.right - r(tabs).right), getComputedStyle(tabs).scrollbarWidth, Math.max(0, de.scrollWidth - de.clientWidth)].join(), at: Math.round(tabs.scrollLeft), whole: r(on).left >= r(tabs).left - .5 && r(on).right <= r(tabs).right + .5,
          parts: labs.every(l => ['h3', '.with', 'p'].every(q => seen(l.querySelector(q))) && !l.querySelector('.art') && r(l.querySelector('.with')).right <= r(l).right), cmd: (k => seen(k) && k.scrollWidth <= k.clientWidth)(s.querySelector('.demo[data-use="js"] .run > .install')), beside: [...s.querySelectorAll('.demo .shelf > .words')].filter(seen).some(w => r(w.nextElementSibling).top < r(w).bottom - .5), shown: [...s.querySelectorAll('.demo')].map(d => +seen(d)).join('') } })
      const first = await laid()
      await other.locator('#start label[for="use-sh"] h3').click(), await other.waitForTimeout(300)
      const next = await laid()
      await other.locator('#start label[for="use-app"] h3').click(), await other.waitForTimeout(600)
      const last = await laid()
      await other.locator('#use-app').focus(), await other.keyboard.press('ArrowRight'), await other.waitForTimeout(600)
      const back = await laid()
      await context.close()
      check(first.row && first.parts && first.cmd && !first.beside && first.shown === '100000' && next.shown === '010000', `on a phone usage's ways a row of tabs, each its name, its line and its square of marks, which its 13 cells hold; a part's title over it; the command whole in its panel; what the one chosen shows alone (${first.shown}); another pressed, its own in its place (${next.shown})`)
      check(first.slid === 'true,0,0,none,0' && first.at === 0 && last.at > 0 && last.whole && last.shown === '000001' && back.at === 0 && back.whole && back.shown === '100000', `on a phone the six tabs a row scrolled sideways from the sheet's left edge to its right, the window's on a phone (${first.slid}), no scrollbar, the page no wider; the last pressed, the row scrolled ${last.at} px, its tab whole in sight; the arrow from it, the first, the row back at its start`)
      check(!first.cut.length && !next.cut.length && !last.cut.length && first.scrolls, `on a phone no word of usage but the row's past the window's right edge${first.cut.length ? `: ${first.cut.join(', ')}` : ''}; its long line of code scrolls in its panel`)
    }
    // (start's uses side by side only where their column holds their code: at every width between a tablet's and
    // the page's, in each of the six ways, no line of code past its panel, its least use's line whole too; a card a
    // column of the page's, three across, at 1440 px; from 1366 px down, where a column is narrower than a card, as
    // many as stand at eighteen cells, two; no word of code under 11 px)
    {
      const fits = []
      for (const width of [1440, 1366, 1280, 1180, 1110]) {
        const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height: 900 })
        await other.evaluate(() => document.fonts.ready)
        for (const way of ['use-js', 'use-pkg', 'use-sh', 'use-html', 'use-mcp', 'use-app']) {
          await other.evaluate(id => document.getElementById(id).click(), way)
          fits.push(await other.$eval('#start', (s, [width, way]) => { const d = [...s.querySelectorAll('.demo')].find(d => d.getClientRects().length), pres = [...d.querySelectorAll('.cases pre')]; return { width, way, past: Math.max(...[...pres, d.querySelector('pre.first')].map(p => p.scrollWidth - p.clientWidth)), across: new Set(pres.map(p => Math.round(p.getBoundingClientRect().left))).size, size: Math.min(...pres.map(p => parseFloat(getComputedStyle(p).fontSize))) } }, [width, way]))
        }
        await context.close()
      }
      // (and the library's command over its least use, whole in its panel too)
      for (const width of [1440, 1110]) {
        const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height: 900 })
        await other.evaluate(() => document.fonts.ready)
        fits.push(await other.$eval('#start .demo[data-use="js"]', (d, width) => { const pres = [...d.querySelectorAll('.cases pre')], cmd = d.querySelector('.run > .install'); return { width, way: 'command', past: cmd.getClientRects().length ? Math.max(...[...pres, cmd, d.querySelector('pre.first')].map(p => p.scrollWidth - p.clientWidth)) : 1, size: Math.min(...pres.map(p => parseFloat(getComputedStyle(p).fontSize))) } }, width))
        await context.close()
      }
      const cut = fits.filter(f => f.past > 0), across = (w, way) => fits.find(f => f.width === w && f.way === way).across, widths = [1440, 1366, 1280, 1180, 1110]
      check(!cut.length && fits.every(f => f.size >= 11) && widths.map(w => across(w, 'use-js')).join() === '3,2,2,2,2' && widths.map(w => across(w, 'use-sh')).join() === '3,2,2,2,2' && widths.map(w => across(w, 'use-pkg')).join() === '3,2,2,2,2', `start's code whole in its panels at 1440, 1366, 1280, 1180 and 1110 px, in each way${cut.length ? `: not ${cut.map(f => `${f.way} at ${f.width} (${f.past} px past)`).join(', ')}` : ''}; the library's four uses ${widths.map(w => across(w, 'use-js')).join(', ')} across (a card a column, or as many as stand), the CLI's three ${widths.map(w => across(w, 'use-sh')).join(', ')}, the packages' three ${widths.map(w => across(w, 'use-pkg')).join(', ')}; no code under ${Math.min(...fits.map(f => f.size)).toFixed(1)} px`)
    }
    // (the CLI's first reference, its commands: audio's dossier at the README's whole CLI part, its second of the name,
    // not the short one under Start)
    const cli = await page.$eval('#start .demo[data-use="sh"] .refs a', a => a.getAttribute('href')), dossier = await (await fetch(base + '/package/audio/')).text()
    check(cli === '/package/audio/#cli-1' && /\[source\] \[transforms\.\.\.\] \[sink\]/.test(dossier.slice(dossier.indexOf('id="cli-1"'), dossier.indexOf('id="cli-1"') + 2000)), `the CLI's commands, its first reference, to audio's dossier at its whole CLI part (${cli})`)
    // the parts by their names: the utilities are Tools, the packages by what they are for Packages (the owner, 19 Nov;
    // Modules before)
    const named = await page.$$eval('#tools h2, #modules h2', hs => hs.map(h => h.firstChild.textContent))
    // (the modules first, the tools after them: the owner, 17 Nov, "the section that should follow is modules, tools come after")
    check(named.join() === 'Packages,Tools' && !await page.$('#utils, #ecosystem'), `the parts by their names: ${named.join(', ')}`)
    // a part's head, every one alike: three fixed columns of the page's four: the name in the first, the line on it
    // (the modules' search) from the second's left edge, what is at its side in the fourth, its right edge on the
    // head's. One middle for the three, the name's: the line's first line has its middle on the middle of the name's
    // line, and so has the first line of what is at the side (the way to the rest; the comparison's two ways, the
    // first); the search, a box, its own middle there. A line of
    // more than one runs on under its first. Every name as far under its head's top as every other
    const heads = await page.evaluate(() => {
      const r = e => e.getBoundingClientRect()
      // (the middle of an element's first line of words: of the first box its first words are laid in)
      const mid = e => { const t = [...e.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()), g = document.createRange(); g.selectNodeContents(t); const b = g.getClientRects()[0]; return (b.top + b.bottom) / 2 }
      return [...document.querySelectorAll('.sheet > .part:not([hidden]) > .wrap > .head')].map(h => { const name = h.querySelector('h2'), p = h.querySelector(':scope > p'), gap = parseFloat(getComputedStyle(h).columnGap), col = (r(h).width - 3 * gap) / 4, at = k => r(h).left + k * (col + gap), side = h.querySelector(':scope > :is(.all, .ways, .pager)'), on = mid(name)
        const said = side ? side.matches('.ways') ? [side.firstElementChild.querySelector('span')] : side.matches('.pager') ? [...side.querySelectorAll('button'), side.querySelector('.all > span')] : [side.querySelector('span')] : []
        return { part: h.closest('.part').id, drop: Math.round(r(name).top - r(h).top), boxes: [...h.querySelectorAll(':scope > .find')].map(e => (r(e).top + r(e).bottom) / 2 - on), second: [...h.querySelectorAll(':scope > p, :scope > .find')].map(e => r(e).left - at(1)),
          right: side ? r(h).right - r(side).right : 0, side: side && r(side).left >= at(3) - 1, line: p ? mid(p) - on : 0, said: said.map(e => mid(e) - on), lined: !!p } })
    })
    const off = heads.filter(h => Math.abs(h.line) > 1.5 || h.boxes.some(d => Math.abs(d) > 1.5) || h.second.some(d => Math.abs(d) > 1) || Math.abs(h.right) > 1 || h.side === false || h.said.some(d => Math.abs(d) > 2))
    const drops = heads.map(h => h.drop), level = new Set(drops).size === 1
    const sided = heads.filter(h => h.said.length).map(h => `${h.part} ${h.said.map(d => d.toFixed(1)).join('/')}`)
    // (the FAQ's questions under its band, from the content's left edge, as the head's name; no line on its head)
    const asked = await page.$eval('.faq', u => { const r = e => e.getBoundingClientRect(), head = r(u.querySelector('.head')), qs = r(u.querySelector('.qs')); return qs.top >= head.bottom - 1 && Math.abs(qs.left - head.left) < 1 && Math.abs(qs.right - head.right) < 1 && !u.querySelector('.head p') })
    // (eight heads: the modules', the tools', the articles' (its side the pager, its pages' numbers and the way to all of
    // them on the name's middle), the FAQ's, about's, the roadmap's, in the wild's, the comparison's)
    check(heads.length === 8 && !off.length && level && asked && heads.filter(h => h.boxes.length).map(h => h.part).join() === 'modules' && sided.length === 5, `every part's head alike (${heads.length}): the line on it from the page's second column, its first line's middle on the middle of the name's line (${heads.filter(h => h.lined).map(h => h.line.toFixed(1)).join(', ')} px off), the modules' search with its middle there; what is at the side at the head's right edge, its first line's middle there too (${sided.join(', ')} px off); every name ${drops[0]} px under its head's top${off.length ? `: not ${off.map(h => `${h.part} ${JSON.stringify(h)}`).join('; ')}` : ''}; the FAQ's questions under its band, the content's whole width`)
    // the plugins' and the applications' parts are there, hidden (none yet as things of their own): each a shelf of
    // black panels, its pictures drawn (home/pictures/app.js, written in by the build where the page asks by a
    // key: a plugin's denoise its own, not the tool's nor the edit's), a plugin's the way to its dossier, a page there
    // is; neither takes room
    {
      const { default: app, plugins } = await import('../home/pictures/app.js')
      const shelves = await page.$$eval('#plugins, #apps', ss => ss.map(s => ({ id: s.id, set: s.querySelector('[data-pics]').dataset.pics, hidden: s.hidden, tall: s.getBoundingClientRect().height, names: [...s.querySelectorAll('ol > li h3')].map(h => h.textContent).join(), drawn: [...s.querySelectorAll('svg.pic[data-pic]')].every(p => p.children.length > 2 && p.getAttribute('viewBox')), links: [...s.querySelectorAll('ol > li > a')].map(a => a.getAttribute('href')), denoise: s.querySelector('svg.pic[data-pic="denoise"]')?.getAttribute('viewBox') })))
      const there = await Promise.all(shelves.flatMap(s => s.links).map(async h => (await fetch(base + h.split('?')[0])).status === 200))
      check(shelves.map(s => s.id).join() === 'plugins,apps' && shelves.every(s => s.hidden && !s.tall && s.drawn && s.set === app.name) && shelves[0].names === 'EQ,Dynamics,Reverb,Denoise,Stretch' && shelves[1].names === 'Prosody editor,mel,Oscillators,Piano' && shelves[0].denoise === plugins.denoise.viewBox && there.every(Boolean), `the plugins (${shelves[0].names}) and the applications (${shelves[1].names}) there, hidden, their pictures drawn from their set, a plugin's denoise its own (${shelves[0].denoise})`)
    }
    {
      // the articles, all the lab has, in its order, by pages (the owner, 18 Nov): an entry each under a rule: its
      // name, under it its day and how long it takes to read, the line on it, at its right its picture (the lab's own
      // thumbnail, loaded as it nears), a link to the article; a page of six, two across at this width; none of the
      // lab's scripts loaded by the home; its tag saying how many the lab has; one under another on a tablet, six of
      // them; four of them on a phone
      const read = p => p.$$eval('.lab ol > li', ls => ls.filter(l => l.getClientRects().length && !l.inert).map(l => { const r = e => e.getBoundingClientRect(), a = l.querySelector(':scope > a'), when = l.querySelector('.when'), name = l.querySelector('h3'), deck = l.querySelector('.deck'), pic = [...l.querySelectorAll('.pic')].find(i => getComputedStyle(i).display !== 'none'); return { href: a?.getAttribute('href'), day: (t => !!t && /^\d{2}\.\d{2}\.\d{4}$/.test(t.textContent) && t.textContent.split('.').reverse().join('-') === t.dateTime)(when?.querySelector('time')), min: /^\d+ min$/.test(when?.querySelector('span')?.textContent ?? '') && when.querySelector('span').getBoundingClientRect().left > when.querySelector('time').getBoundingClientRect().right, name: name?.textContent.trim(), under: !!when && !!name && r(when).top >= r(name).bottom - 1, deck: !!deck?.textContent.trim() && getComputedStyle(deck).display !== 'none', beside: !!deck && r(deck).left >= r(name).right - 1 && r(deck).left >= r(when).right - 1 && Math.abs(r(deck).top - r(name).top) < 8 && (!pic || r(pic).left >= r(deck).right - 1), right: !!pic && r(pic).left >= r(name).right - 1 && Math.abs(r(pic).right - r(l).right) < 1, left: Math.round(r(l).left) } }))
      await page.locator('#lab').scrollIntoViewIfNeeded()
      await page.waitForFunction(() => [...document.querySelectorAll('#lab li > a > .pic:not(.wide)')].every(i => i.complete && i.naturalWidth), null, { timeout: 10000 }).catch(() => {})
      const entries = await read(page), listed = ((await (await fetch(base + '/lab/')).text()).match(/<li><a href="\/lab\/[\w-]+\/">/g) ?? []).length
      const lab = await page.$eval('#lab', s => ({ tag: +s.querySelector('h2 .tag').firstChild.textContent, loaded: [...s.querySelectorAll('li > a > .pic:not(.wide)')].every(i => i.loading === 'lazy' && (i.naturalWidth > 0 || !i.getClientRects().length)), after: (() => { let p = s.previousElementSibling; while (p?.hidden) p = p.previousElementSibling; return p?.id })(), open: getComputedStyle(s.querySelector('ol'), '::after').content === 'none' && Math.abs(s.querySelector('ol').getBoundingClientRect().width - s.querySelector('.head').getBoundingClientRect().width) < 1 && !s.querySelector('.rest'), order: [...s.querySelectorAll('ol > li > a')].map(a => a.getAttribute('href')).join() }))
      const front = ((await (await fetch(base + '/lab/')).text()).match(/<li><a href="\/lab\/[\w-]+\/">/g) ?? []).map(l => l.match(/href="([^"]+)"/)[1]).join()
      const scripts = await page.$$eval('script[src]', ss => ss.map(s => s.getAttribute('src')).filter(src => src.startsWith('/lab/')))
      const reached = await Promise.all(entries.map(async e => e.href && (await fetch(base + e.href)).status === 200))
      await page.evaluate(() => scrollTo(0, 0))
      check(entries.length === 6 && lab.order === front && entries.every(e => /^\/lab\/[\w-]+\/$/.test(e.href) && e.day && e.min && e.name && e.under && e.deck && e.beside && e.right) && reached.every(Boolean) && new Set(entries.map(e => e.left)).size === 2 && lab.loaded && !scripts.length && lab.tag === listed && listed === 10 && lab.after === 'about' && lab.open, `the articles, after about (the part in sight before them; the owner, 22 Nov: "Articles block can be enabled after about block"): a page of ${entries.length} of the lab's ${listed} in sight (its tag ${lab.tag}), in its order, no rule under them (the owner, 18 Nov: "remove border line after articles") and nothing else, two across, each three columns: its name, under it the day it was published (28.09.2026) and how long it takes to read; beside the name the line on it; its picture at its right; a link to its article; none of the lab's scripts loaded (${scripts.join(', ') || 'none'})`)
      const narrow = {}
      for (const [name, width] of [['tablet', 820], ['phone', 390]]) {
        const { page: other, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height: 900 })
        const de = await other.evaluate(() => { const d = document.documentElement; return Math.max(0, d.scrollWidth - d.clientWidth) })
        narrow[name] = { entries: await read(other), wide: de }
        await context.close()
      }
      check(narrow.tablet.entries.length === 6 && new Set(narrow.tablet.entries.map(e => e.left)).size === 1 && narrow.tablet.entries.every(e => e.under && e.deck && e.beside && e.right) && !narrow.tablet.wide && narrow.phone.entries.length === 4 && narrow.phone.entries.every(e => e.under && !e.deck && e.right) && !narrow.phone.wide, `on a tablet one under another, all ${narrow.tablet.entries.length}, each as on a wide screen; on a phone ${narrow.phone.entries.length}, the name over its day, its picture at its right, no line on it`)
      // the pager at the head's side, on its band (the owner, 18 Nov: "Articles need pages instead of "See all
      // articles". In fact maybe it can be in the header?"): a nav named for a screen reader, a press a page, two here
      // and three on a phone, no previous nor next, the page in sight marked (aria-current) and lit as the tag beside the
      // name, then the way to all of them on the lab. A press shows its page in place: the address untouched, the list as
      // tall (the last page's empty rows empty), nothing under it moved; the change said by a polite status line, the
      // focus kept on the press; the keys reach and press it. On a phone it stands under the name, within the head. With
      // no script every article shows, no pages, the way to all of them alone
      const pager = at => at.$eval('#lab', s => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, head = s.querySelector('.head'), nav = head.querySelector(':scope > nav.pager'), bs = [...nav.querySelectorAll('button')], shown = [...s.querySelectorAll('ol > li')].filter(l => !l.inert && c(l).visibility !== 'hidden'), said = s.querySelector('[role="status"]'), cur = bs.find(b => b.getAttribute('aria-current') === 'page')
        return { name: nav.getAttribute('aria-label'), pages: bs.map(b => b.textContent).join(), current: bs.map(b => b.getAttribute('aria-current') ?? '-').join(), lit: !!cur && c(cur).backgroundColor === c(head.querySelector('.tag')).backgroundColor && c(cur).color === c(head.querySelector('.tag')).color && bs.every(b => b === cur || c(b).backgroundColor === 'rgba(0, 0, 0, 0)'), all: nav.lastElementChild.matches('a.all[href="/lab/"]') && nav.lastElementChild.textContent.trim() === 'All articles', steps: !!nav.querySelector('[rel], .prev, .next'),
          first: shown[0]?.querySelector('a').getAttribute('href'), count: shown.length, tall: Math.round(r(s.querySelector('ol')).height), next: Math.round(r(document.querySelector('#faq')).top + scrollY), said: said?.textContent ?? null, live: !!said && said.classList.contains('vh'), label: s.querySelector('ol').getAttribute('aria-label'), url: location.href,
          focus: document.activeElement?.closest?.('#lab .pager button')?.textContent ?? null, within: r(nav).left >= r(head).left - .5 && r(nav).right <= r(head).right + .5 && r(nav).bottom <= r(head).bottom && new Set(bs.map(b => Math.round(r(b).top))).size <= 1 && bs.every(b => r(b).width >= 24 && r(b).height >= 24), under: r(nav).top >= r(head.querySelector('h2')).bottom - 1 } })
      await page.locator('#lab').scrollIntoViewIfNeeded()
      const one = await pager(page)
      await page.locator('#lab .pager button').nth(1).click()
      await page.waitForTimeout(100)
      const two = await pager(page)
      await page.keyboard.press('Shift+Tab'), await page.keyboard.press('Enter')
      await page.waitForTimeout(100)
      const back = await pager(page)
      check(one.name === 'Pages of articles' && one.pages === 'Page 1,Page 2' && one.current === 'page,-' && one.lit && one.all && !one.steps && one.count === 6 && one.said === '' && one.live && one.label === 'Articles 1 to 6 of 10' && one.within, `the articles' pager at the head's side, a nav (${one.name}): ${one.pages.replace(/Page /g, '')}, the first marked and lit as the tag, no previous nor next, then the way to all of them on the lab; ${one.label}; a status line, silent till a page changes`)
      check(two.current === '-,page' && two.count === 4 && two.first === '/lab/recording/' && two.tall === one.tall && two.next === one.next && two.url === one.url && two.said === 'Page 2 of 2: articles 7 to 10 of 10' && two.label === 'Articles 7 to 10 of 10' && two.focus === 'Page 2' && back.current === 'page,-' && back.count === 6 && back.focus === 'Page 1' && back.said === 'Page 1 of 2: articles 1 to 6 of 10' && back.tall === one.tall, `a press shows its page in place: page 2, ${two.count} entries from ${two.first}, the list as tall (${two.tall} px), the next part where it was, the address untouched; said politely ("${two.said}"), the focus kept on the press; Shift+Tab and Enter back to page 1 ("${back.said}")`)
      {
        const { page: small, context: pocket } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width: 390, height: 900 })
        await small.locator('#lab').scrollIntoViewIfNeeded()
        const p1 = await pager(small)
        await small.locator('#lab .pager button').nth(2).click()
        await small.waitForTimeout(100)
        const p3 = await pager(small)
        await pocket.close()
        check(p1.pages === 'Page 1,Page 2,Page 3' && p1.count === 4 && p1.within && p1.under && p3.count === 2 && p3.first === '/lab/naming-a-sound/' && p3.tall === p1.tall && p3.next === p1.next && p3.said === 'Page 3 of 3: articles 9 to 10 of 10', `on a phone four to a page, three pages, the pager under the name within the head, its presses at least 24 px; the last page two entries, the list as tall (${p3.tall} px), nothing under it moved`)
      }
      {
        const quiet = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false }), bare = await quiet.newPage()
        await bare.route(base + '/*', async route => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()).replace(/( data-block="(?:usage|modules|utils|articles|about|roadmap|wild|comparison)") hidden/g, '$1') }) })
        await bare.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
        const all = await bare.$eval('#lab', s => ({ shown: [...s.querySelectorAll('ol > li')].filter(l => l.getClientRects().length && getComputedStyle(l).visibility !== 'hidden').length, pages: s.querySelectorAll('.pager button').length, way: s.querySelector('.pager > a.all')?.getAttribute('href') }))
        await quiet.close()
        check(all.shown === 10 && !all.pages && all.way === '/lab/' && !await page.$('#lab .pic.wide'), `with no script every article shows (${all.shown}), no pages, the way to all of them alone at the head's side; one form, its ground alone on a key`)
      }
    }
    // the modules part, read off the catalogue (scripts/modules-page.mjs writes it), an opened category in two forms on
    // the part's key (cols as written, rows; below), no other: its
    // head, its name, its count, the search (a GET to the catalogue in ?q=, as modules/index.js reads one) and the way
    // to the catalogue, no line in it; then a category of the rail's after another, in its order: how many packages it
    // holds, as the rail counts, no line on it, no line of names, no way to the catalogue at its foot (the head's is
    // the way there); its modules, the families and libraries the catalogue files under it, each once, audio's part
    // its own. A module the way to its dossier: its icon as home/pictures/modules.js draws it for that module, seen
    // through the middle 24 units of its 32 (every module on the home drawn, none drawn for another, no two alike; the
    // set named on the block, its stylesheet in the head), and its name, nothing else in it; beside it what it does,
    // the home's own line (scripts/modules-page.mjs LINES), the whole its floater's, the link's description, its own
    // line first in it (the opening's rows read it); an umbrella's packages folded (the owner, 18 Nov: "make submodules
    // collapsible"), a details with a chevron for its summary, named with how many it opens, shut as written, a module
    // of one package none: in it its packages as the catalogue folds them, every one, each its name in the family to
    // its dossier, what it does as the catalogue says it kept for the search, the list named as the chevron is; its
    // floater, hidden as written: its version and an umbrella's count, what it does, the line that installs it, its
    // README's sample where it has one. Every link of it to a page there is
    // (the catalogue as data, modules/catalog.json, scripts/modules-page.mjs's own record of what it read: the page that
    // listed the packages is this part on a page of its own now, scripts/section-pages.mjs)
    const catalog = await (await fetch(base + '/package/catalog.json')).json(), listed = catalog.units.reduce((n, u) => n + 1 + u.kin.length, 0)
    const modules = await page.$$eval('[data-modules]', bs => bs.map(b => +b.textContent))
    check(listed > 300 && modules.length === 3 && modules.every(n => n === listed), `${listed} packages in all on the packages' tag, the overview's row and the numbers, as the catalogue lists`)
    {
      const { default: pictured } = await import('../home/pictures/modules.js'), parts = svg => (svg.match(/<[a-z]/g) ?? []).length
      const cat = { rail: catalog.categories, units: catalog.units.map(u => ({ id: u.id, href: u.href, tag: u.tag, npm: u.npm, ver: u.ver, kin: u.kin.map(k => `${k.href} ${k.name}`), said: u.kin.map(k => k.description) })) }
      const eco = await page.$eval('#modules', s => { const head = s.querySelector('.eco > .head'), find = head?.querySelector('.find')
        return { head: head && [...head.children].map(e => e.matches('h2') ? 'name' : e.matches('form.find') ? 'search' : e.matches('a.all') ? e.getAttribute('href') : e.tagName.toLowerCase()).join(), find: find && [new URL(find.action).pathname, find.method, find.querySelector('input[type="search"]').name].join(' '), hrefs: [...new Set([...s.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))], variants: `${s.dataset.variants}${s.querySelector('template, .eco [data-variant]') ? ' and more' : ''}`, nothing: s.querySelector('.nothing')?.hidden,
          set: s.querySelector('.mods')?.dataset.pics, sheet: [...document.querySelectorAll('link[href="/home/pictures/modules.css"]')].map(l => !!l.sheet?.cssRules.length).join(),
          variants: s.dataset.variants, keyed: !!s.querySelector('template, .tags, details:not(.fold), .half'),
          rows: [...s.querySelectorAll('.mods > .shelf')].map(c => { const h = c.querySelector(':scope > .words > h3'), cols = c.querySelector(':scope > .cols'), uls = [...cols?.children ?? []]
            return { label: h?.querySelector('a')?.textContent, to: h?.querySelector('a')?.getAttribute('href'), tag: c.dataset.category, n: parseInt(h?.querySelector('small')?.textContent), parts: [...c.children].map(e => e.matches('.words') ? 'words' : e.matches('.cols') ? 'cols' : e.tagName.toLowerCase()).join(), lists: uls.map(u => u.matches('ul.list') ? u.children.length : 'not a list').join(), words: [...c.querySelector(':scope > .words')?.children ?? []].map(e => e.tagName.toLowerCase()).join(), other: uls.flatMap(u => [...u.children]).filter(e => !e.matches('li[data-module]')).length,
              items: uls.flatMap(u => [...u.querySelectorAll(':scope > li[data-module]')]).map(e => { const a = e.querySelector(':scope > a'), d = e.querySelector(':scope > details.fold'), k = d?.querySelector(':scope > ul.kin'), f = e.querySelector(':scope > .floater'), pic = a.querySelector(':scope > svg.pic:first-child'), packs = [...e.querySelectorAll('.kin li > a')], about = f?.querySelector('p:not([class])')
                return { id: e.dataset.module, tag: e.dataset.category, named: e.closest('.shelf').querySelector('.words h3 a').textContent, href: a.getAttribute('href'), name: a.querySelector('.name')?.textContent, what: e.querySelector(':scope > p.what')?.textContent, order: [...e.children].map(x => x.matches('a') ? 'a' : x.matches('p.what') ? 'what' : x.matches('details.fold') ? 'fold' : x.matches('.floater') ? 'floater' : x.tagName.toLowerCase()).join(), bare: a.children.length === 2 && a.textContent === a.querySelector('.name')?.textContent, described: !!about && a.getAttribute('aria-describedby') === about.id && about.id === `mod-${e.dataset.module}-about`, line: f?.querySelector('p:not([class]) > .line:first-child')?.textContent, view: pic?.getAttribute('viewBox'), parts: pic?.querySelectorAll('*').length, drawing: pic?.innerHTML, hidden: pic?.getAttribute('aria-hidden'),
                  called: k?.getAttribute('aria-label') ?? '', fold: d ? [d.open ? 'open' : 'shut', d.querySelector(':scope > summary:first-child > svg.i[aria-hidden="true"]') ? 'chevron' : 'no chevron', d.querySelector(':scope > summary')?.textContent.trim()].join(' ') : '', signs: e.querySelectorAll('details, summary, .sign').length, shown: packs.every(x => !x.closest('[hidden]')), kin: packs.map(x => `${x.getAttribute('href')} ${x.textContent}`), said: packs.map(x => x.dataset.what ?? ''),
                  floater: !!f && f.id === `mod-${e.dataset.module}` && f.hidden, of: f?.querySelector('.of')?.textContent, about: about?.textContent.trim(), get: f?.querySelector('.get')?.textContent, use: f?.querySelector('.use')?.textContent.split('\n').length ?? 0 } }) } }) } })
      const items = eco.rows.flatMap(r => r.items), want = cat.units.filter(u => u.id !== 'audio'), byId = new Map(want.map(u => [u.id, u])), many = n => `${n} ${n > 1 ? 'packages' : 'package'}`
      const wrong = eco.rows.flatMap(r => { const t = cat.rail.find(t => t.name === r.label)
        return r.items.flatMap(e => { const u = byId.get(e.id), n = u?.kin.length, p = pictured.pictures[e.id]
          return !u ? [`${e.id}: not in the catalogue`] : [e.tag === u.tag && e.tag === t?.tag && e.named === r.label || `${e.id}: under ${t?.tag}, filed ${u.tag}`, e.href === u.href && e.name === e.id || `${e.id}: its link or name`,
            !!p && e.view === p.viewBox && e.view === '4 4 24 24' && e.parts === parts(p.svg) && e.hidden === 'true' || `${e.id}: its icon not as drawn (${e.view}, ${e.parts} parts)`,
            e.bare || `${e.id}: more in its link than its icon and its name`,
            !!e.line && e.about.startsWith(e.line) && e.described || `${e.id}: what it does, its floater's, the link's description, its line first ("${e.line}" in "${e.about}")`,
            !!e.what?.trim() && e.order === (n ? 'a,what,fold,floater' : 'a,what,floater') || `${e.id}: beside its name what it does ("${e.what}"), then its packages folded (${e.order})`,
            (n ? e.fold === `shut chevron ${e.name}: ${many(n)}` && e.signs === 2 : !e.signs) && e.called === (n ? `${e.name}: ${many(n)}` : '') && e.shown || `${e.id}: its packages ${n ? `not under a chevron, shut, named with how many (${e.fold})` : 'none, yet a fold'}, or not all there, or its list named "${e.called}"`, e.kin.join() === u.kin.join() || `${e.id}: its packages`, e.said.join('|') === u.said.join('|') && e.said.every(Boolean) || `${e.id}: what its packages do`,
            e.floater && !!e.about || `${e.id}: no floater of its own, hidden`, e.of === (n ? `${u.ver}, ${many(n)}` : u.ver) || `${e.id}: its floater says ${e.of}`, e.get === `npm i ${u.npm}` || `${e.id}: ${e.get}`].filter(w => w !== true) }) })
      const drawn = Object.keys(pictured.pictures)
      check(eco.head === 'name,search,/package/' && eco.find === '/package/ get q' && eco.nothing && eco.variants === 'two three names' && !eco.keyed && items.length === want.length && new Set(items.map(e => e.id)).size === items.length && !items.some(e => e.id === 'audio') && !wrong.length, `the modules' head its name, the search (a GET to the catalogue in ?q=, ${eco.find}) and the way to the catalogue, no line (${eco.head}); no filter, no fold but a module's${eco.keyed ? ' (but one)' : ''}, the icons' forms on its key (${eco.variants}); every family and library once (${items.length}), audio's part its own: under its category, to its dossier, its icon and its name alone, beside them what it does, the home's own line, the whole its floater's and the link's description; an umbrella's packages folded under a chevron, shut, named with how many (${items.filter(e => e.fold).length}; none on a module of one package), as the catalogue folds them, every one there, what each does kept for the search; a floater hidden as written of its version and count, what it is, how to install it and its README's sample (${items.filter(e => e.use).length} have one)${wrong.length ? `: ${wrong.slice(0, 6).join('; ')}` : ''}`)
      check(eco.set === pictured.name && eco.sheet === 'true' && drawn.slice().sort().join() === items.map(e => e.id).sort().join() && new Set(items.map(e => e.drawing)).size === items.length, `the modules' icons "${eco.set}", its stylesheet loaded: one drawn for each of the ${items.length} modules on the home and none for another (${drawn.length} drawn), no two alike`)
      // the icons, as written, each on a small square of the page's dark (the owner, 17 Nov: "icons again back into dark
      // rects"): two cells, a tag's corners, the figure 24 px a quarter cell in from each side, no frame, no cast; the
      // figure in the dark's inks (its ink, its cyan), what a drawing cuts with its ground cut with the dark. Their other
      // form on the part's key, bare (?modules=bare): no ground, the figure 24 px on the sheet's dots, in the sheet's
      // inks, what it cuts cut with the sheet. In both every name's middle on its icon's, every row whole cells
      const icons = p => p.evaluate(() => { const pic = document.querySelector('#modules li[data-module="filter"] .pic'), cut = document.querySelector('#modules li[data-module="web-audio-api"] .pic .dkf'), c = getComputedStyle, r = e => e.getBoundingClientRect(), mid = b => (b.top + b.bottom) / 2, probe = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(i); const k = c(i).color; i.remove(); return k }
        const lis = [...document.querySelectorAll('#modules li[data-module]')]
        return { ground: c(pic).backgroundColor, frame: [c(pic).borderTopWidth, c(pic).outlineStyle, c(pic).boxShadow].join(), corner: c(pic).borderTopLeftRadius, box: `${Math.round(r(pic).width)} ${Math.round(r(pic).height)} ${c(pic).paddingTop}`, ink: c(pic.querySelector('.hl')).stroke, cyan: c(pic.querySelector('.cy')).stroke, cut: c(cut).fill,
          sheet: [probe('var(--on-leaf)'), probe('var(--leaf-hot)'), probe('var(--leaf)')], dark: [probe('var(--on-dark)'), probe('var(--hot)'), probe('var(--dark)')], tag: c(document.querySelector('.head h2 .tag')).borderTopLeftRadius,
          laid: lis.every(l => { const g = document.createRange(); g.selectNodeContents(l.querySelector('.name')); return Math.abs(mid(g.getBoundingClientRect()) - mid(r(l.querySelector('.pic')))) <= 1 && Math.round(r(l).height) % 16 === 0 }), tall: Math.round(r(document.querySelector('#modules')).height) } })
      const tiled = await icons(page)
      check(tiled.ground === tiled.dark[2] && tiled.frame === '0px,none,none' && tiled.corner === tiled.tag && tiled.box === '32 32 4px' && tiled.ink === tiled.dark[0] && tiled.cyan === tiled.dark[1] && tiled.cut === tiled.dark[2] && tiled.laid && !await page.$('link[href$="/modules-bare.css"]'), `the icons on a square of the page's dark, ${tiled.box} (its size, its padding), a tag's corners, no frame; the figure in the dark's ink and cyan, what it cuts cut with the dark (${tiled.cut}); every name's middle on its icon's, every row whole cells (the part ${tiled.tall} px); the bare form gone (the owner, 18 Nov: "Let's use dark bg icons")`)
      // the columns on the part's key (the owner, 18 Nov: "let's try 3 cols, not just 2 - 2 is too generious (try
      // variants)"): two as written; three, what a module does under its name, a row five cells; three by name alone,
      // a row three cells and no line in sight. In each trial the rows run across three columns, no rule over the
      // first row of a category, one over each row after, an umbrella's chevron at its row's end
      for (const [form, tall, said] of [['three', 80, true], ['names', 48, false]]) {
        const { page: tried, context } = await open(`/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library&modules=${form}`)
        await tried.waitForFunction(f => document.querySelector('#modules').dataset.variant === f && [...document.styleSheets].some(s => s.href?.endsWith(`/home/variants/modules-${f}.css`) && s.cssRules.length), form, { timeout: 10000 }).catch(() => {})
        await tried.evaluate(() => document.fonts.ready), await tried.waitForTimeout(400)
        const t = await tried.evaluate(() => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, part = document.querySelector('#modules'), lis = [...part.querySelectorAll('li[data-module]')]
          const cats = [...part.querySelectorAll('.shelf')].map(s => { const ls = [...s.querySelectorAll('li[data-module]')], top = Math.min(...ls.map(l => Math.round(r(l).top))), ruled = l => c(l, '::before').display !== 'none'
            return { cols: new Set(ls.map(l => Math.round(r(l).left))).size, n: ls.length, ok: ls.every(l => ruled(l) === (Math.round(r(l).top) !== top)) } })
          return { cols: cats.every(k => k.cols === Math.min(3, k.n)), rules: cats.every(k => k.ok), rows: [...new Set(lis.map(l => Math.round(r(l).height)))].join(), lines: lis.filter(l => l.querySelector('.what').getClientRects().length).length, one: lis.every(l => { const w = l.querySelector('.what'); return !w.getClientRects().length || r(w).height < 1.5 * parseFloat(c(w).lineHeight) }),
            ends: [...part.querySelectorAll('.fold > summary')].every(m => Math.abs(r(m.closest('li')).right - r(m).right) < .5), tall: Math.round(r(part).height), wide: document.documentElement.scrollWidth <= innerWidth } })
        await context.close()
        check(t.cols && t.rules && t.rows === String(tall) && (said ? t.lines === items.length && t.one : !t.lines) && t.ends && t.wide, `the modules on the key's ${form}: three columns, no rule over a category's first row, one over each after, every row ${t.rows} px, ${said ? `what each does under its name, one line (${t.lines})` : `no line in sight (${t.lines}), the floater's alone`}, the chevrons at the rows' ends; the part ${t.tall} px against ${tiled.tall} in two columns`)
      }
      // (every category of the rail a shelf, in its order: its words its name, the way to it in the catalogue, and its
      // count, nothing else; then its modules in two lists (the owner, 17 Nov: "2 cols"), nothing under them)
      check(eco.rows.map(r => `${r.label} ${r.n}`).join() === cat.rail.map(t => `${t.name} ${t.n}`).join() && eco.rows.every((r, i) => r.tag === cat.rail[i].tag && r.to === `/package/?tag=${r.tag}` && r.parts === 'words,cols' && /^\d+,\d+$/.test(r.lists) && r.words === 'h3' && !r.other && r.items.length) && eco.rows.reduce((n, r) => n + r.n, 0) === listed - 1, `every category of the rail a row of the part, in the rail's order, as a tool shelf is: its words, its name to its place in the catalogue and its count, nothing else; then its modules in two lists (${eco.rows.map(r => r.lists).join(' ')}), nothing under them (${eco.rows.map(r => `${r.label} ${r.n}`).join(', ')})`)
      const gone = (await Promise.all(eco.hrefs.map(async h => [(await fetch(base + h.split('#')[0])).status, h]))).filter(([status]) => status !== 200)
      check(eco.hrefs.length > 300 && !gone.length, `every link of it to a page there is (${eco.hrefs.length})${gone.length ? `: not ${gone.map(g => g[1]).join(', ')}` : ''}`)
      // the categories as the tools' shelves (the owner, 17 Nov: "grouping by categories same way we did for tools"): a
      // row each, a rule between two, none over the first (the band its rule) nor under the last; its words in the
      // page's first column, kept in sight while its rows pass (sticky, as a shelf's), its modules in the other three, in
      // two columns of whole cells, the page's gap between, each a list flowing down on its own (the owner, 17 Nov: "2
      // cols"); each column's first row's name on the category's name's line, the room over the first row and under the
      // last of the taller column alike. The search keeps the categories that hold what it found, the others out of
      // sight; cleared, all back
      await page.evaluate(() => scrollTo(0, 0))
      const shelved = await page.$eval('#modules .mods', m => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, g = e => { const x = document.createRange(); x.selectNodeContents(e); return x.getBoundingClientRect() }, mid = b => (b.top + b.bottom) / 2
        const shelves = [...m.querySelectorAll(':scope > .shelf')], gap = parseFloat(c(shelves[0]).columnGap), col = (r(m).width - 3 * gap) / 4
        return { ruled: shelves.map(s => ruled(s).color === 'rgba(0, 0, 0, 0)' ? 0 : 1).join(''), closed: shelves.filter(s => ruled(s, 'bottom').width === '1px').length,
          laid: shelves.every(s => { const w = s.querySelector(':scope > .words'), l = s.querySelector(':scope > .cols'), [a, b] = [...l.children].map(r); return Math.abs(r(w).left - r(s).left) <= 1 && r(w).right <= r(s).left + col + 1 && Math.abs(r(l).left - r(s).left - col - gap) <= 1 && Math.abs(r(l).right - r(s).right) <= 1
            && Math.abs(a.left - r(l).left) <= 1 && Math.abs(b.left - a.right - gap) <= 1 && Math.round(a.width) % 16 === 0 && Math.round(a.width) === Math.round(b.width) && Math.abs(a.top - b.top) <= 1 }),
          sticky: shelves.every(s => c(s.querySelector(':scope > .words')).position === 'sticky'),
          rooms: shelves.map(s => { const name = g(s.querySelector('.words h3 a')), lists = [...s.querySelectorAll('.cols > .list')].filter(u => u.children.length), firsts = lists.map(u => g(u.firstElementChild.querySelector('.name'))), last = Math.max(...lists.map(u => u.lastElementChild).flatMap(l => [l.querySelector('.what'), ...[...l.querySelectorAll('.kin a')].filter(k => k.checkVisibility())]).map(e => g(e).bottom))
            // (the room as laid: from the shelf's rule to its first rows' boxes and from the taller column's last row's box
            // to the next rule; and as read, from the rule to the first row's words and from the last words to the rule,
            // which a row's own room to whole cells, up to a cell, may lengthen)
            const tops = lists.map(u => r(u.firstElementChild).top), feet = lists.map(u => r(u.lastElementChild).bottom)
            return { line: Math.max(...firsts.map(f => Math.abs(mid(name) - mid(f)))), boxes: [Math.round(Math.min(...tops) - r(s).top), Math.round(r(s).bottom - Math.max(...feet))], over: Math.round(firsts[0].top - r(s).top), under: Math.round(r(s).bottom - last) } }) } })
      check(shelved.ruled === '0111111111' && !shelved.closed && shelved.laid && shelved.sticky && shelved.rooms.every(k => k.line <= 3 && k.boxes[0] === k.boxes[1] && Math.abs(k.over - k.under) < 16), `the categories as the tools' shelves: a rule between two, none over the first nor under the last (${shelved.ruled}); its words in the page's first column, kept in sight, its modules in the other three, two columns of whole cells the page's gap apart; each column's first row's name on the category's name's line, the room over the first row and under the last alike (as laid ${[...new Set(shelved.rooms.map(k => k.boxes.join('/')))].join(' ')} px; as read ${shelved.rooms.map(k => `${k.over}/${k.under}`).join(' ')} px)`)
      const sought = page.locator('#modules .head .find input'), states = () => page.$$eval('#modules .mods > .shelf', cs => cs.map(c => c.hidden ? '-' : 1).join(''))
      await sought.fill('mp3'), await page.waitForTimeout(100)
      const foundIn = await states()
      await sought.fill(''), await page.waitForTimeout(100)
      const givenBack = await states()
      check(foundIn === '1---------' && givenBack === '1111111111', `the search keeps the categories that hold what it found (mp3: ${foundIn}), the others out of sight, and, cleared, gives them all back (${givenBack})`)
      // the floaters, each as it shows: as wide as a module and a half (420 px at the most), what the module does three
      // lines at the most, its sample five lines at the most and a … where cut; the five largest named
      const sizes = await page.$$eval('#modules .floater', fs => fs.map(f => { f.hidden = false; const r = f.getBoundingClientRect(), d = f.querySelector('p:not([class])'), u = f.querySelector('.use'), lines = u?.textContent.split('\n') ?? []; const out = { id: f.id.slice(4), w: Math.round(r.width), h: Math.round(r.height), about: Math.round(d.getBoundingClientRect().height / parseFloat(getComputedStyle(d).lineHeight)), use: lines.filter(l => l !== '…').length, cut: lines.at(-1) === '…' }; f.hidden = true; return out }).sort((a, b) => b.h - a.h))
      const column = await page.$eval('#modules .cols > .list', h => h.getBoundingClientRect().width)
      check(sizes.every(z => z.w <= 420 && z.about <= 3 && z.use <= 5) && sizes.some(z => z.cut), `the floaters 420 px wide at the most (${sizes[0].w} px, a column ${Math.round(column)}), what it does in three lines at the most, its sample in five (… where cut); the largest ${sizes.slice(0, 5).map(z => `${z.id} ${z.w}×${z.h}`).join(', ')}`)
      // a module pointed at: its name in the sheet's cyan and its floater by the pointer at once, a fixed offset over it
      // and to its right (under it, or to its left, where there is no room), never under the pointer, in the window, a
      // black panel as a tool's picture is (the dark, its corners), taking no pointer; the field still. The pointer
      // moved over the name, the floater moves with it as far; on to the next module, that one's in its place, its
      // packages shut and, its chevron pressed, open; on its chevron, on a package under it, or off the modules, none. A
      // module's link reached by the keys, its floater by the module; the keys from its name on to its chevron, then the
      // next module's name (its packages shut)
      // (where each module stands in the page, not the window: a press may scroll it; a module's li lays no box, its
      // link's is the module's)
      const at = () => page.$$eval('#modules li[data-module] > a', ls => ls.map(l => { const r = l.getBoundingClientRect(); return [Math.round(r.x + scrollX), Math.round(r.y + scrollY)] }))
      const shown = () => page.$$eval('#modules .floater', fs => fs.filter(f => !f.hidden && getComputedStyle(f).display !== 'none').map(f => f.id.slice(4)).join() || 'none')
      const by = (id, x, y) => page.evaluate(([id, x, y]) => { const f = document.getElementById(`mod-${id}`), r = f.getBoundingClientRect(), c = getComputedStyle(f), probe = Object.assign(document.createElement('i'), { style: 'background: var(--dark)' }); document.body.append(probe); const dark = getComputedStyle(probe).backgroundColor; probe.remove()
        return { x: r.left, y: r.top, clear: x < r.left || x > r.right || y < r.top || y > r.bottom, near: Math.min(Math.abs(x - r.left), Math.abs(x - r.right)) <= 24 && Math.min(Math.abs(y - r.top), Math.abs(y - r.bottom)) <= 24, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, panel: c.backgroundColor === dark && c.borderRadius === getComputedStyle(document.querySelector('.uses pre')).borderRadius && c.borderRadius === '4px', loose: c.pointerEvents === 'none' } }, [id, x, y])
      const hot = id => page.evaluate(id => { const p = Object.assign(document.createElement('i'), { style: 'color: var(--leaf-hot)' }); document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return getComputedStyle(document.querySelector(`#modules li[data-module="${id}"] > a .name`)).color === c }, id)
      const name = id => page.locator(`#modules li[data-module="${id}"] > a .name`)
      await name('stretch').evaluate(n => n.scrollIntoView({ block: 'center' }))
      // (the scroll's own event let come first, as it does for someone who scrolls and then points: a scroll under the
      // pointer takes its floater away)
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
      // (the name's own words: its box runs on to the summary's)
      const words = id => name(id).evaluate(n => { const g = document.createRange(); g.selectNodeContents(n); const { x, y, width, height } = g.getBoundingClientRect(); return { x, y, width, height } })
      const still = JSON.stringify(await at()), s = await words('stretch'), p1 = [s.x + 2, s.y + 5], p2 = [s.x + s.width - 3, s.y + s.height - 4]
      await page.mouse.move(...p1)
      await page.waitForFunction(id => { const p = Object.assign(document.createElement('i'), { style: 'color: var(--leaf-hot)' }); document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return getComputedStyle(document.querySelector(`#modules li[data-module="${id}"] > a .name`)).color === c }, 'stretch', { timeout: 2000 }).catch(() => {})
      const first = await shown(), one = await by('stretch', ...p1), lit = await hot('stretch'), moved = still !== JSON.stringify(await at())
      await page.mouse.move(...p2, { steps: 4 })
      const two = await by('stretch', ...p2), followed = Math.abs(two.x - one.x - (p2[0] - p1[0])) <= 1 && Math.abs(two.y - one.y - (p2[1] - p1[1])) <= 1
      const t = await words('shift')
      await page.mouse.move(t.x + 4, t.y + 6)
      const next = await shown(), there = await by('shift', t.x + 4, t.y + 6)
      const chevron = page.locator('#modules li[data-module="shift"] summary')
      await chevron.click(), await page.waitForTimeout(400)
      const onChevron = await shown(), t2 = await words('shift')
      await page.mouse.move(t2.x + 4, t2.y + 6)
      const opened = await shown()
      const g = await page.locator('#modules li[data-module="shift"] .kin a').first().boundingBox()
      await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2)
      const onPackage = await shown()
      await chevron.click(), await page.waitForTimeout(400)
      await page.mouse.move(2, 2)
      const none = await shown()
      // (the keys: from the category's name, a module's name, its chevron, then the next module's name)
      await page.focus('#modules .shelf .words h3 a')
      const stops = []
      for (let k = 0; k < 3; k++) { await page.keyboard.press('Tab'), stops.push(await page.evaluate(() => { const e = document.activeElement; return `${e.closest('li[data-module]')?.dataset.module} ${e.matches('li[data-module] > a') ? 'name' : e.matches('summary') ? 'chevron' : 'package'}` })) }
      await page.focus('#modules li[data-module="decode"] > a')
      await page.keyboard.press('Shift+Tab'), await page.keyboard.press('Tab')
      const keyed = await page.evaluate(() => { const a = document.activeElement, f = document.querySelector('#mod-decode'), r = f.getBoundingClientRect(), b = a.getBoundingClientRect(); return `${a.closest('li[data-module]')?.dataset.module} ${!f.hidden} ${Math.abs(r.left - b.left - 16) <= 1 && (Math.abs(r.bottom - b.top + 16) <= 1 || Math.abs(r.top - b.top - 16) <= 1)}` })
      await page.evaluate(() => document.activeElement.blur())
      check(first === 'stretch' && [one, two, there].every(z => z.clear && z.near && z.inside && z.panel && z.loose) && lit && !moved && followed && next === 'shift' && onChevron === 'none' && opened === 'shift' && onPackage === 'none' && none === 'none' && keyed === 'decode true true' && stops.join() === 'decode name,decode chevron,encode name', `a module pointed at: its name in the cyan, its floater at once (${first}) by the pointer, not under it, in the window, a black panel taking no pointer; the field ${moved ? 'moved' : 'still'}; the pointer moved over its name ${Math.round(p2[0] - p1[0])}, ${Math.round(p2[1] - p1[1])} px, the floater ${Math.round(two.x - one.x)}, ${Math.round(two.y - one.y)}; on the next module, its, its packages shut (${next}) and open (${opened}); on its chevron, none (${onChevron}); on a package under it, none (${onPackage}); off them, none (${none}); the keys a name, its chevron, the next name (${stops.join(', ')}), a name reached, its floater by its module (${keyed})`)
      // a category's modules in two columns (the owner, 17 Nov: "v2", a divider between two modules, all of them one
      // way), in each one under another, each a row across its column, none beside another; the sheet's rule over each
      // but a column's first; at its left its icon and its name, then an umbrella's chevron, in a first eleven cells,
      // which they fit; a cell after them, on a dot column, what it does, one line (18 Nov: "consistent 1-liners"), its
      // middle on the name's; every row whole cells, its top on a dot row, every shut row of a column one height. Under
      // what it does, its chevron pressed, an umbrella's packages (decode's), every one's name in the small sans, the
      // softer ink, a comma after each but the last, each on one line, to its dossier
      await page.locator('#modules li[data-module="decode"] summary').click(), await page.waitForTimeout(400)
      const rowsOf = p => p.$eval('#modules .mods', m => {
        const r = e => e.getBoundingClientRect(), c = getComputedStyle, CELL = 16, mid = b => (b.top + b.bottom) / 2, seen = e => e.checkVisibility()
        const soft = (q => (document.body.append(q), [c(q).color, q.remove()][0]))(Object.assign(document.createElement('i'), { style: 'color: var(--on-leaf-2)' }))
        const lead = (q => (m.append(q), [r(q).width, q.remove()][0]))(Object.assign(document.createElement('i'), { style: 'position: absolute; width: var(--lead)' }))
        const off = [], lines = [], heights = new Map()
        for (const list of m.querySelectorAll(':scope > .shelf > .cols > ul.list')) [...list.querySelectorAll(':scope > li[data-module]')].filter(seen).forEach((li, j) => {
          const a = li.querySelector(':scope > a'), name = a.querySelector('.name'), what = li.querySelector(':scope > .what'), fold = li.querySelector(':scope > .fold'), kin = fold?.open && fold.querySelector(':scope > .kin'), chevron = fold?.querySelector(':scope > summary')
          const g = document.createRange(); g.selectNodeContents(name); const words = g.getBoundingClientRect(), line = parseFloat(c(what).lineHeight), packs = kin ? [...kin.children].filter(seen) : []
          lines.push(Math.round((r(what).height - parseFloat(c(what).paddingTop)) / line))
          if (!kin) heights.set(list, [...heights.get(list) ?? [], Math.round(r(li).height)])
          const fails = [
            Math.abs(r(li).left - r(list).left) > 1 || Math.abs(r(li).right - r(list).right) > 1 ? 'not across its column' : '',
            Math.abs(r(a).left - r(li).left) > 1 ? 'its icon off the edge' : '',
            lead % CELL || Math.abs(r(what).left - r(li).left - lead - CELL) > 1 || (r(what).left - r(list).left) % CELL > .5 ? 'what it does off its dot column' : '',
            words.right > r(li).left + lead + .01 ? 'its name past its eleven cells' : '',
            chevron && (Math.abs(r(chevron).right - r(li).right) > .5 || r(chevron).left < r(what).right - .5) ? 'its chevron not at the row\'s end, after what it does' : '',
            Math.abs(r(what).top + parseFloat(c(what).paddingTop) + line / 2 - mid(words)) > 1.5 ? 'what it does off the name\'s line' : '',
            kin && (Math.abs(r(kin).left - r(what).left) > 1 || r(kin).top < r(what).bottom - 1 || r(kin).right > r(li).right + 1) ? 'its packages not under what it does' : '',
            kin && !packs.every((x, i) => x.firstElementChild.getClientRects().length === 1 && parseFloat(c(x).fontSize) === 13 && c(x.firstElementChild).color === soft && !/Mono/.test(c(x).fontFamily) && c(x, '::after').content === (i < packs.length - 1 ? '","' : 'none')) ? 'its packages not the small sans with commas' : '',
            Math.round(r(li).height) % CELL || Math.round(r(li).top - r(list).top) % CELL ? 'not whole cells' : '',
            (c(li, '::before').display !== 'none' && c(li, '::before').borderBottomWidth === '1px') !== !!j ? 'its rule' : ''].filter(Boolean)
          if (fails.length) off.push(`${li.dataset.module}: ${fails.join(', ')}`)
        })
        return { rows: lines.length, lines: lines.reduce((h, n) => (h[n] = (h[n] ?? 0) + 1, h), {}), packed: m.querySelectorAll('.fold[open] .kin li').length, alike: [...heights.values()].every(hs => new Set(hs).size === 1), heights: [...new Set([...heights.values()].flat())].join('/'), off }
      })
      const laid = await rowsOf(page)
      await page.locator('#modules li[data-module="decode"] summary').click(), await page.waitForTimeout(400)
      check(laid.rows === items.length && !laid.off.length && Object.keys(laid.lines).join() === '1' && laid.alike && laid.packed === decoded, `every category's modules in two columns, one under another in each, a row each across its column (${laid.rows}): its icon and its name in a first eleven cells, what it does a cell after them on a dot column, on the name's line, one line, an umbrella's chevron after it at the row's end (${Object.entries(laid.lines).map(([n, k]) => `${k} in ${n} line${n > 1 ? 's' : ''}`).join(', ')}); every row whole cells, every shut row of a column one height (${laid.heights} px), the rule over each but the first; decode's ${laid.packed} packages, opened, under what it does in the small sans with commas${laid.off.length ? `; but ${laid.off.slice(0, 5).join('; ')}` : ''}`)
      // typed into the search, the part narrows in place at each key, the home's address as it was: by a module's name,
      // by what it does (its floater's words), by a package under an umbrella, its name or what it does (that umbrella's
      // tree opened and narrowed to the packages that hold the words alone, a module found by its own words left
      // shut); a category with nothing left out of sight, the first in sight with no rule over it, none under the last;
      // nothing left, a line says so. Cleared, every module and every package back, the folds it opened shut, one
      // opened by a press left open. Enter goes to the catalogue at ?q=
      const filter = async words => { await page.locator('#modules .head .find input').fill(words); return page.$eval('#modules', s => ({ kept: [...s.querySelectorAll('li[data-module]')].filter(l => !l.hidden && l.querySelector(':scope > a').checkVisibility()).map(l => l.dataset.module).join(), open: [...s.querySelectorAll('li[data-module]:not([hidden]) > .fold > .kin')].filter(k => k.querySelector('li[hidden]')).map(d => `${d.closest('li').dataset.module}:${[...d.querySelectorAll('li')].filter(k => k.checkVisibility()).map(k => k.textContent).join('+')}`).join(), folds: [...s.querySelectorAll('.fold[open]')].map(d => d.closest('li').dataset.module).join(), categories: [...s.querySelectorAll('.mods > .shelf')].filter(c => c.checkVisibility()).length, nothing: !s.querySelector('.nothing').hidden && s.querySelector('.nothing').checkVisibility(), kin: s.querySelectorAll('.kin li:not([hidden])').length, address: location.search,
        ruled: [...s.querySelectorAll('.mods > .shelf')].filter(c => c.checkVisibility()).map(c => `${c.dataset.category}${ruled(c).color === 'rgba(0, 0, 0, 0)' ? '' : ' ruled'}`).join('+'), closed: [...s.querySelectorAll('.mods, .mods > .shelf')].filter(e => e.checkVisibility() && ruled(e, 'bottom').width === '1px').length })) }
      const whole = await filter(''), mp3 = await filter('mp3'), lufs = await filter('lufs'), both2 = await filter('decode mp3'), cabinet = await filter('cabinet'), fft = await filter('fft'), none2 = await filter('qwxz'), cleared = await filter('')
      const press = id => page.locator(`#modules li[data-module="${id}"] summary`).click().then(() => page.waitForTimeout(400))
      await press('spectral'), await filter('mp3')
      const kept = await filter('')
      await press('spectral')
      check(mp3.folds === 'decode,encode' && both2.folds === 'decode' && cabinet.folds === 'reverb' && !lufs.folds && !whole.folds && !cleared.folds && kept.folds === 'spectral', `the search opens the folds it finds a package in (mp3: ${mp3.folds}; cabinet: ${cabinet.folds}), a module found by its own words left shut (lufs: ${lufs.folds || 'none'}); cleared, the folds it opened shut again (${cleared.folds || 'none'}), one opened by a press left open (${kept.folds})`)
      check(mp3.kept === 'decode,encode' && mp3.open === 'decode:avi+mp3+mp4+webm,encode:mp3' && mp3.categories === 1 && lufs.kept === 'loudness' && !lufs.open && both2.kept === 'decode' && both2.open === 'decode:avi+mp3+mp4+webm' && cabinet.kept === 'amp,reverb' && cabinet.open === 'reverb:convolution' && cabinet.ruled === 'effects' && fft.ruled === 'analysis+render ruled+dsp ruled' && none2.kept === '' && none2.categories === 0 && none2.nothing && !mp3.nothing && cleared.kept.split(',').length === 53 && !cleared.open && !whole.open && cleared.kin === whole.kin && whole.kin === listed - 54 && !cleared.nothing && cleared.ruled === whole.ruled && [mp3, lufs, cabinet, none2, cleared].every(f => f.address === '?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library') && [whole, mp3, cabinet, fft, none2, cleared].every(f => !f.closed), `the search narrows the part as it is typed into: mp3, ${mp3.kept} (${mp3.open}); lufs, by what it does, ${lufs.kept}; "decode mp3", ${both2.open}; cabinet, a module by what it does and a package by its, ${cabinet.open}; no rule over the first in sight (fft: ${fft.ruled}), none under the last (${[whole, mp3, cabinet, fft, none2, cleared].map(f => f.closed).join()}); qwxz, nothing, said so; cleared, all ${cleared.kept.split(',').length} back with their ${cleared.kin} packages; the home's address untouched`)
      await page.locator('#modules .head .find input').fill('')
      const { page: away, context: elsewhere } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
      await away.locator('#modules .head .find input').fill('mp3'), await away.locator('#modules .head .find input').press('Enter')
      await away.waitForURL(u => u.pathname === '/package/', { timeout: 10000 }).catch(() => {})
      const went = new URL(away.url())
      await elsewhere.close()
      check(went.pathname === '/package/' && went.searchParams.get('q') === 'mp3', `Enter in it goes to the catalogue at ?q= (${went.pathname}${went.search})`)
      // an umbrella's chevron (the owner, 18 Nov: "a dropdown chevron"): right after its name, on its line, as wide as
      // the scale's 24 px and the line's 32 tall, a finger's room past it on the right and to the row's edges over and
      // under (its ::after), none over the name. Pressed, its packages under what it does, their room growing (read
      // frame by frame in the page: the site's easing out is steep) and, pressed again, going; the chevron turned while
      // open; the row whole cells either way; only its own column moved, the row beside it still. By the keys, Enter
      // opens it and Space shuts it. Where motion is reduced, at once
      const chevrons = await page.$eval('#modules', s => [...s.querySelectorAll('li[data-module] > .fold > summary')].map(b => { const g = document.createRange(); g.selectNodeContents(b.closest('li').querySelector('.name')); const name = g.getBoundingClientRect(), r = b.getBoundingClientRect(), hit = getComputedStyle(b, '::after')
        // (at the row's very end, after what it does, on the name's line; its hit area a finger's, reaching back over the
        // room before it, never as far as the name)
        const li = b.closest('li').getBoundingClientRect(), what = b.closest('li').querySelector('.what').getBoundingClientRect(), reach = r.left + parseFloat(hit.left)
        return `${Math.abs(li.right - r.right) < .5 && r.left >= what.right - .5 && Math.abs((r.top + r.bottom) / 2 - (name.top + name.bottom) / 2) <= 1 ? 'end' : 'off'} ${Math.round(r.width)}x${Math.round(r.height)} ${Math.round(r.width - parseFloat(hit.left) - parseFloat(hit.right))}x${Math.round(r.height - parseFloat(hit.top) - parseFloat(hit.bottom))}${reach < name.right ? ' over the name' : ''}` }))
      const folding = () => page.evaluate(() => { const li = document.querySelector('#modules li[data-module="decode"]'), r = e => e.getBoundingClientRect()
        return { open: li.querySelector('.fold').open, list: Math.round(r(li.querySelector('.kin')).height), row: Math.round(r(li).height), turn: getComputedStyle(li.querySelector('summary .i')).rotate, next: Math.round(r(li.nextElementSibling).top + scrollY), beside: Math.round(r(document.querySelector('#modules li[data-module="audio-type"]')).top + scrollY) } })
      const frames = () => page.evaluate(() => new Promise(done => { const li = document.querySelector('#modules li[data-module="decode"]'), k = li.querySelector('.kin'), seen = [], t0 = performance.now()
        li.querySelector('summary').click(); const f = () => { seen.push(Math.round(k.getBoundingClientRect().height)); if (performance.now() - t0 < 400) requestAnimationFrame(f); else done(seen) }; requestAnimationFrame(f) }))
      await page.locator('#modules li[data-module="decode"] summary').scrollIntoViewIfNeeded()
      const was = await folding(), going = await frames(), unfolded = await folding(), coming = await frames(), refolded = await folding()
      const between = hs => hs.filter(h => h > 0 && h < unfolded.list).length
      await page.locator('#modules li[data-module="decode"] summary').focus(), await page.keyboard.press('Enter'), await page.waitForTimeout(400)
      const entered = await folding()
      await page.keyboard.press(' '), await page.waitForTimeout(400)
      const spaced = await folding()
      const { page: calm, context: calmed } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width: 1440, height: 900 })
      await calm.emulateMedia({ reducedMotion: 'reduce' })
      await calm.locator('#modules li[data-module="decode"] summary').click()
      const atOnce = await calm.evaluate(() => { const k = document.querySelector('#modules li[data-module="decode"] .kin'); return k.closest('.fold').open && !k.getAnimations().length && k.getBoundingClientRect().height })
      await calmed.close()
      check(new Set(chevrons).size === 1 && chevrons[0] === 'end 16x32 40x48' && !was.open && was.turn === 'none' && unfolded.open && unfolded.turn === '180deg' && unfolded.row === was.row + unfolded.list && unfolded.row % 16 === 0 && between(going) && between(coming) && !refolded.open && refolded.row === was.row && unfolded.next - was.next === unfolded.list && unfolded.beside === was.beside && entered.open && !spaced.open && atOnce >= 64,
        `an umbrella's chevron (${chevrons.length}) at its row's end, after what it does, on the name's line (the owner, 18 Nov: "keep to the right, after the description"), ${[...new Set(chevrons)].join('; ')} (box, a finger's room); decode's pressed: its packages under what it does, their room growing (${between(going)} frames between none and ${unfolded.list} px) and going (${between(coming)}), the chevron turned (${was.turn}, ${unfolded.turn}), the row ${was.row} then ${unfolded.row} px; the next row ${unfolded.next - was.next} px down, the one beside ${unfolded.beside - was.beside}; by the keys, Enter opens it (${entered.open}), Space shuts it (${!spaced.open}); where motion is reduced, open at once (${atOnce} px)`)
    }
    {
      // what audio is compared with, a block of why: a chart read off the conformance suite's results and audiojs/audio's
      // docs/comparison.md (scripts/compare-page.mjs): a tool to a column, every column as wide, every one the suite
      // measured, audio's first (a faint ground down its column, its lamp), then those the document's matrix has a
      // column for, then the rest. Its rows, each at least 48 px under a hairline the chart's whole width, named in a
      // narrow first column: the name, a link to the tool's site, what it is in its title; its platform, the suite's word
      // for it and where the document says it runs; what it is made for, how it is installed, its licence, each the
      // document's cell, a dash where it has none; streaming, non-destructive, undo, a mark each; its features, how many pass and one bar, unfolded a row a
      // group and a mark a feature, as the suite found each; how much faster or slower than audio it ran what the
      // document timed for both, folded the median, unfolded a row an operation. Three sizes of words; one mark for all
      // of it, said in the key under the chart. What a name, a figure or a mark is, a tooltip over it says (popoff), on
      // the sheet alone. The tools only named are the matrix page's, none on the home
      const chart = page.locator('#compare .chart'), tools = (await chart.locator('.names > .c').allTextContents()).map(t => t.trim().replace(/\s+/g, ' '))
      // (as the suite's own results have them, where its checkout is beside the family's: by tool, each feature's state,
      // in the suite's order, as audio's run lists them, a group's together; a feature failing where a case of it fails, passing where one
      // passes and none fails, else with no equivalent; the cases it ran, all it holds, those that pass; its kind)
      const runs = existsSync(SUITE) ? JSON.parse(readFileSync(SUITE, 'utf8')).runs : null
      if (!runs) console.log(`  skip the suite's own figures: no results at ${SUITE}`)
      const listed = runs && [...new Set(runs[0].cases.filter(c => c.level === 'conformance').map(c => c.feature))], order = listed && [...new Set(listed.map(f => f.split('.')[0]))].flatMap(g => listed.filter(f => f.split('.')[0] === g))
      const found = runs && Object.fromEntries(runs.map(r => { const t = {}; for (const c of r.cases.filter(c => c.level === 'conformance')) (t[c.feature] ??= {})[c.status] = true; return [r.adapter, order.map(f => t[f]?.fail || t[f]?.error ? 'fail' : t[f]?.pass ? 'pass' : 'none')] }))
      const cases = runs && Object.fromEntries(runs.map(r => { const cs = r.cases.filter(c => c.level === 'conformance'); return [r.adapter, `The suite: ${cs.filter(c => c.status !== 'skip').length} of its ${cs.length} cases ran, ${cs.filter(c => c.status === 'pass').length} pass`] }))
      const contenders = existsSync(join(SUITE, '../../spec/contenders.json')) && JSON.parse(readFileSync(join(SUITE, '../../spec/contenders.json'), 'utf8')).contenders, kinds = contenders && Object.fromEntries(contenders.map(c => [c.name, c.kind]))
      // (a thing the suite runs in several engines, Web Audio · Chromium, · Firefox, · WebKit: the thing, its first engine's run the column)
      const thing = name => name.split(' · ')[0], idOf = name => contenders.find(k => thing(k.name) === name).id
      // (as the document has them, where audiojs/audio's checkout is beside this one: its matrix, a row's cell by tool;
      // a tool's scope and link in its other lists; its Performance table, a row an operation, a time a tool)
      const text = existsSync(join(AUDIO, 'docs/comparison.md')) ? readFileSync(join(AUDIO, 'docs/comparison.md'), 'utf8') : null
      if (!text) console.log(`  skip the document's own cells: no docs/comparison.md in ${AUDIO}`)
      // (a part's tables, or its first alone: a row's cells, its separator left out)
      const rowsOf = (name, first) => { const lines = text.split(`\n## ${name}`)[1].split(/\n## /)[0].split('\n'), from = lines.findIndex(l => l.startsWith('|')), to = lines.findIndex((l, i) => i > from && !l.startsWith('|')); return (first ? lines.slice(from, to) : lines).filter(l => /^\| [^-]/.test(l)).map(l => l.trim().slice(1, -1).split(/(?<!\\)\|/).map(c => c.trim())) }
      const plain = c => c.replace(/\*\*|`/g, '').trim(), linked = c => c?.match(/<?(https?:\/\/[^\s>]+)>?/)?.[1]
      const mx = text && rowsOf('Comparison matrix'), mxTools = mx?.[0].slice(1).map(plain)
      const cellOf = (tool, name) => { const r = mx?.find(r => plain(r[0]) === name), k = mxTools?.indexOf(tool) ?? -1; return r && k >= 0 ? r[k + 1] : null }
      const entryOf = name => text && [...rowsOf('Adjacent'), ...rowsOf('Other notable tools')].find(r => plain(r[0]) === name)
      const perf = text && rowsOf('Performance', true), timedBy = perf?.[0].slice(2).map(plain), doc = perf?.slice(1)
      // (a time in ms; how much faster or slower than audio, in words: the median of a tool's operations timed for both,
      // or one of them)
      const msOf = t => { const [, n, u] = plain(t ?? '').match(/^([\d.]+)\s*(ms|s)$/) ?? []; return n ? n * (u === 's' ? 1000 : 1) : null }
      const words = f => { const k = f >= 1 ? f : 1 / f, n = `${k >= 9.95 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}×`; return n === '1×' ? 'as fast' : `${n} ${f >= 1 ? 'faster' : 'slower'}` }
      const ratios = tool => doc.flatMap(r => { const a = msOf(r[1]), t = msOf(r[timedBy.indexOf(tool) + 2]); return a && t ? [[plain(r[0]), a / t]] : [] })
      const middle = rs => { const s = rs.map(([, f]) => f).sort((a, b) => a - b); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2 }
      const GROUPS = ['execution', 'edit', 'level', 'editor', 'channels', 'analysis', 'filter', 'neutral', 'rate', 'codec', 'dynamics', 'effect', 'restoration']
      check(tools.slice(0, 8).join(', ') === 'audio, FFmpeg, SoX, librosa, Pedalboard, Audacity, Web Audio, SciPy' && (!runs || !contenders || tools.length === new Set(runs.map(r => thing(contenders.find(k => k.id === r.adapter).name))).size) && tools.filter(t => /Web Audio/.test(t)).length === 1 && await page.$$eval('#compare details', ds => ds.every(d => !d.open)) && !await page.$('#compare .names details, #compare .more, #compare .others, [data-compared]'), `compared, a column a tool, the ${tools.length} the suite measured (a thing it ran in several engines once, by the thing's name), those the document has a column for first, every fold shut, no name unfolding, no others listed: ${tools.join(', ')}`)
      const axis = await chart.evaluate(c => [...c.querySelectorAll(':scope > .tr')].map(r => (r.querySelector(':scope > summary') ?? r).querySelector(':scope > .ax').textContent.trim()))
      check(axis.join() === ',Platform,Made for,Install,Streaming,Non-destructive,Undo,Features,Speed,Licence', `its rows, a line each, named in the first column: ${axis.join(', ')}`)
      // (the chart runs the window's whole width: its first column from the window's left edge, its words 148 px of
      // room on the content's left edge, every name in it on one line; every column as wide, audio's too, no strip
      // between them, audio's alone on a ground; a row 48 px at least (two lines, 70: made for, runs in, install), a hairline over each the chart's
      // whole width and one under the last; three sizes of words: names 17, cells 15, the first column, code and key 13)
      const laidOut = await chart.evaluate(c => { const ax = [...c.querySelectorAll('.ax')], lead = parseFloat(getComputedStyle(ax[0]).paddingLeft), w = Math.round(ax[0].getBoundingClientRect().width - lead); return { w, on: Math.abs(ax[0].getBoundingClientRect().left + lead - c.closest('.compare').getBoundingClientRect().left) < 1 && Math.abs(c.querySelector('.names > .c').getBoundingClientRect().left - (c.closest('.compare').getBoundingClientRect().left + w)) < 1, filled: getComputedStyle(c).backgroundColor !== 'rgba(0, 0, 0, 0)', one: ax.filter(a => a.textContent.trim()).every(a => { const r = document.createRange(); r.selectNodeContents(a.firstChild); return r.getClientRects().length === 1 && a.firstChild.textContent === a.firstChild.textContent.trimStart() }), left: ax.filter(a => a.textContent.trim()).every(a => ['space-between', 'flex-end'].includes(getComputedStyle(a).justifyContent) && Math.round(a.getBoundingClientRect().left) === Math.round(c.getBoundingClientRect().left)) && [...c.querySelectorAll('.fold > summary > .ax')].every(a => { const g = a.querySelector('.sign'), t = document.createRange(); t.selectNodeContents(a.firstChild); return g.getBoundingClientRect().right <= t.getBoundingClientRect().left }), cols: [...new Set([...c.querySelectorAll('.names > .c')].map(n => Math.round(n.getBoundingClientRect().width)))], strip: (() => { const [a, b] = c.querySelectorAll('.names > .c'); return Math.round(b.getBoundingClientRect().left - a.getBoundingClientRect().right) })(), ground: [...c.querySelectorAll(':scope > .tr')].map(r => [...(r.querySelector(':scope > summary') ?? r).querySelectorAll(':scope > .c')].map(x => getComputedStyle(x).backgroundImage.includes('gradient') ? 1 : 0).join('')).every(g => g === '1' + '0'.repeat(g.length - 1)), rows: [...c.querySelectorAll(':scope > .tr')].map(r => Math.round((r.querySelector(':scope > summary') ?? r).querySelector(':scope > .ax').getBoundingClientRect().height)), rules: [...c.querySelectorAll(':scope > .tr')].every(r => getComputedStyle(r).borderTopWidth === '1px' && Math.abs(r.getBoundingClientRect().width - c.scrollWidth) < 1) && getComputedStyle(c.querySelector(':scope > .tr:last-child')).borderBottomWidth === '1px', sizes: [...new Set([...c.querySelectorAll('.ax, .c, .c *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => getComputedStyle(e).fontSize))].sort().join() } })
      check(laidOut.w === 160 && laidOut.on && laidOut.filled && laidOut.one && laidOut.left && laidOut.cols.length === 1 && laidOut.cols[0] >= 128 && laidOut.cols[0] < 168 && laidOut.strip === 0 && laidOut.ground && laidOut.rows.every((h, k) => h === ([1, 2, 3].includes(k) ? 79 : k === laidOut.rows.length - 1 ? 46 : 47)) && laidOut.rules && laidOut.sizes === '13px,16px,18px', `the chart filled, the window's width; its first column's words ${laidOut.w} px of room on the content's left edge, audio's column straight after, every name on one line at its left, a folding row's sign before its name; every column ${laidOut.cols.join()} px, audio's too, ${laidOut.strip} px between them, audio's on its ground; rows ${laidOut.rows.join(' ')} px under a rule each; sizes ${laidOut.sizes}`)
      // (each tool's mark before its name: its own, kept in home/tools/ by the slug of its name, loaded from this site,
      // its alt empty; audio's the site's still; a tool with no file there its name alone, named in the folder's
      // README among those without; the name and its mark whole on one line; a mark grey at rest and in its own colours
      // while its name is pointed at)
      const ownMarks = readdirSync(new URL('../home/tools/', import.meta.url)), without = readFileSync(new URL('../home/tools/README.md', import.meta.url), 'utf8').split('## Without a mark')[1]?.split('\n## ')[0] ?? ''
      const heads = await chart.evaluate(c => [...c.querySelectorAll('.names > .c')].map(n => { const a = n.firstElementChild, m = a.querySelector('.logo'), r = document.createRange(), t = document.createRange(), s = getComputedStyle(n); r.selectNodeContents(a), t.selectNodeContents([...a.childNodes].find(k => k.nodeType === 3)); return { name: a.textContent.trim(), first: !m || a.firstChild === m, src: m?.localName === 'img' ? new URL(m.src).origin === location.origin && new URL(m.src).pathname : m?.querySelector('use')?.getAttribute('href') ?? '', loaded: m?.localName !== 'img' || m.complete && m.naturalWidth > 0, alt: m?.localName !== 'img' || m.alt === '', rest: m?.localName !== 'img' || getComputedStyle(m).filter.includes('grayscale(1)'), whole: r.getBoundingClientRect().width <= n.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + .5 && new Set([...t.getClientRects()].map(x => Math.round(x.top))).size === 1 } }))
      const markOf = name => name === 'audio' ? '#mark' : ['svg', 'png'].map(x => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${x}`).find(f => ownMarks.includes(f))
      // (each name pointed at in turn, its mark's filter read once its change has run; the page and the row put back)
      const restAt = await chart.evaluate(c => [scrollY, c.scrollLeft])
      for (const [k, h] of heads.entries()) {
        const name = chart.locator('.names > .c').nth(k).locator(':scope > *'), m = name.locator('img.logo')
        if (!await m.count()) continue
        await name.hover()
        h.lit = await m.evaluate(e => new Promise(done => setTimeout(() => done(getComputedStyle(e).filter === 'none'), 300)))
      }
      await page.mouse.move(0, 0), await chart.evaluate((c, [y, x]) => { scrollTo(0, y); c.scrollLeft = x }, restAt)
      const amiss = heads.filter(h => !h.first || !h.loaded || !h.alt || !h.whole || !h.rest || h.lit === false || (markOf(h.name) ? h.src !== (h.name === 'audio' ? '#mark' : `/home/tools/${markOf(h.name)}`) : h.src !== '' || !without.includes(`- ${h.name}:`)))
      check(!amiss.length, `every tool's name with its own mark before it, kept here and loaded, grey at rest, in its colours pointed at (${heads.filter(h => h.src).map(h => h.name).join(', ')}), or its name alone, said in home/tools/README.md (${heads.filter(h => !h.src).map(h => h.name).join(', ')})${amiss.length ? `; amiss: ${amiss.map(h => JSON.stringify(h)).join(' ')}` : ''}`)
      // a tool's column: its name (the link, its title), each row's cell, its features' marks folded and unfolded, the
      // speed's operations unfolded
      const column = i => chart.evaluate((c, i) => {
        const at = key => { const r = c.querySelector(`:scope > .tr.${key}`); return (r.querySelector(':scope > summary') ?? r).querySelectorAll(':scope > .c')[i] }
        const name = at('names').firstElementChild, feats = at('feat'), m = e => e && [e.dataset.m, e.title]
        return {
          href: name.getAttribute('href'), said: name.title.split('\n'), made: at('made').textContent, on: [at('on').firstChild.textContent, at('on').querySelector('.runs')?.textContent ?? ''], inst: [...at('inst').querySelectorAll('code')].map(e => e.textContent), installed: at('inst').textContent, packed: at('inst').title,
          edits: ['e0', 'e1', 'e2'].map(k => m(at(k).querySelector('.m')) ?? [at(k).textContent]), sum: feats.querySelector('.sum').textContent, lines: feats.querySelector('.sum').title.split('\n'), bar: ['--p', '--f'].map(v => +getComputedStyle(feats.querySelector('.bar')).getPropertyValue(v)), barred: [feats.querySelector('.bar').getBoundingClientRect().width, feats.querySelector('.bar').getBoundingClientRect().height].join('×'),
          groups: [...c.querySelectorAll('.feat .sub')].map(r => [r.querySelector('.ax').textContent, [...r.querySelectorAll(':scope > .c')[i].querySelectorAll('.m')].map(e => e.dataset.m)]),
          speed: at('speed').textContent, told: at('speed').querySelector('[title]')?.title ?? at('speed').title, ops: [...c.querySelectorAll('.speed .sub')].map(r => r.querySelectorAll(':scope > .c')[i].textContent), lic: at('lic').textContent
        }
      }, i)
      const cols = await Promise.all(tools.map((_, i) => column(i))), by = Object.fromEntries(tools.map((t, i) => [t, cols[i]])), own = cols[0], ff = by.FFmpeg
      // (the name: a link to the site the document gives, its matrix' Link or its other lists'; its title what it is,
      // the suite's kind and version, the document's language, API and command line, the suite's cases it ran)
      const site = t => text && (linked(cellOf(t, 'Link')) ?? linked(entryOf(t === 'SciPy' ? 'scipy.signal' : t.startsWith('Web Audio') ? 'Web Audio API' : t)?.at(-1)))
      check(cols.every((c, i) => (!text || (c.href ?? undefined) === (site(tools[i]) ?? undefined)) && thing(c.said[0]) === tools[i] && (!kinds || c.said[1].startsWith(kinds[c.said[0]])) && (!runs || !contenders || c.said.at(-1) === cases[idOf(tools[i])])) && (!text || ff.said.slice(2, 5).join('; ') === `Language: ${plain(cellOf('FFmpeg', 'Language'))}; API: ${plain(cellOf('FFmpeg', 'API style'))}; Command line: ${plain(cellOf('FFmpeg', 'CLI'))}`), `each name a link to the site the document gives (${ff.href}, ${by.SciPy.href}), what it is in its title: ${ff.said.join(' | ')}`)
      check(own.on.join('|') === 'JavaScript|Node, Deno, Bun, browser' && own.inst.join() === 'npm i audio' && own.edits.every(([m]) => m === 'pass') && own.sum === `${own.groups.flatMap(([, ms]) => ms).filter(s => s === 'pass').length} / 79` && own.speed === 'baseline' && own.lic === 'MIT', `audio: runs in Node, Deno, Bun and a browser; npm i audio; streams, non-destructive, undoes; ${own.sum}; the baseline of speed; MIT`)
      // (each cell the document's own: what a tool is made for, its platform, the code of its packaging (the whole cell in
      // the title), its licence, and how it edits, the mark as its cell reads (yes, or the way named: has; no, a dash or
      // eager: has not; partial; n/a), the row and the answer in its title; for a tool out of the matrix a dash, made for
      // as the document's other lists say it)
      const answer = c => /^yes\b/i.test(c) ? 'yes' : /^partial\b/i.test(c) ? 'partial' : /^n\/a\b/i.test(c) ? 'n/a' : /^(no\b|—|eager\b)/i.test(c) ? 'no' : 'yes', marked = { yes: 'pass', no: 'none', partial: 'part', 'n/a': 'na' }
      const backed = text ? tools.filter(t => mxTools.includes(t)) : [], gaps = text ? tools.filter(t => !mxTools.includes(t)) : []
      // (the platform: the suite's word for what the tool is, in a word, then the document's Platform where it says more
      // than the word, a dash nowhere: every tool has a kind)
      const PLATFORMS = [['JavaScript', /javascript/i], ['native', /native|^C(\+\+)? /i], ['Python', /python/i], ['browser', /browser/i], ['desktop', /desktop/i]]
      const platformOf = c => !kinds ? c.on[0] : PLATFORMS.filter(([, re]) => re.test(kinds[c.said[0]])).map(([w]) => w).join(', '), more = (word, said) => new RegExp(`^${word.split(', ')[0]}\\b`, 'i').test(said) ? '' : said
      const placed = cols.filter(c => c.on[0] !== platformOf(c)).map(c => c.said[0])
      check(!placed.length && cols.every(c => c.on[0]), `each tool's platform in a word, the suite's: ${cols.map((c, i) => `${tools[i]} ${c.on.filter(Boolean).join(' / ')}`).join(', ')}${placed.length ? `; NOT ${placed.join(', ')}` : ''}`)
      const off = backed.filter(t => { const c = by[t], cell = n => cellOf(t, n); return c.made !== plain(cell('Scope')) || c.on[1] !== more(c.on[0], plain(cell('Platform'))) || c.inst.join() !== [...cell('Packaging').matchAll(/`([^`]+)`/g)].map(m => m[1]).join() || c.packed !== plain(cell('Packaging')) || c.lic !== plain(cell('License')) || !['Streaming', 'Non-destructive', 'Undo'].every((n, k) => c.edits[k][0] === marked[answer(plain(cell(n)))] && c.edits[k][1].split('\n')[0] === `${n}: ${answer(plain(cell(n)))}`) })
      const bare = gaps.filter(t => { const c = by[t]; return c.on[1] !== '' || c.installed !== '–' || c.lic !== '–' || c.edits.some(e => e.length !== 1 || e[0] !== '–') })
      check(text ? backed.length === 6 && !off.length && !bare.length && by['Web Audio'].made === plain(entryOf('Web Audio API')[1]) && by.SciPy.made === plain(entryOf('scipy.signal')[1]) && by.SoXR?.made === '–' : true, text ? `each column the document's cells: ${backed.join(', ')} as its matrix says${off.length ? `, NOT ${off.join(', ')}` : ''}; ${gaps.length} out of it a dash${bare.length ? `, NOT ${bare.join(', ')}` : ''}, Web Audio and SciPy made for what its other lists say (${by.SciPy.made})` : 'the document\'s cells, unchecked')
      // its features: folded, how many pass, a line a group in its title, and one bar 48 by 6, ink the share that
      // passes, red what fails; unfolded, a row a group, 13, named as the suite names them, a mark a feature as the
      // suite found it
      const tally = c => ['pass', 'fail', 'none'].map(s => c.groups.flatMap(([, ms]) => ms).filter(m => m === s).length)
      const summed = cols.map(c => { const [p, f, n] = tally(c), all = p + f + n, said = c.lines[1] ?? ''; return all === 79 && c.sum === `${p} / ${all}` && c.lines[0] === `${p} of ${all} features pass` && +(said.match(/(\d+) fails?/)?.[1] ?? 0) === f && +(said.match(/(\d+) with no equivalent/)?.[1] ?? 0) === n && c.groups.map(([g]) => g).join() === GROUPS.map(g => g[0].toUpperCase() + g.slice(1)).join() && Math.abs(c.bar[0] - p / all) < .001 && Math.abs(c.bar[1] - f / all) < .001 && c.barred === '48×6' && c.groups.every(([g, ms], k) => c.lines.at(k - 13).startsWith(`${g}: ${ms.filter(m => m === 'pass').length} of ${ms.length} pass`)) })
      check(summed.every(Boolean), `each tool's features folded from its marks unfolded, a figure and one bar: ${cols.map((c, i) => `${tools[i]} ${c.sum} ${c.bar.join('/')}`).slice(0, 3).join(', ')} …${summed.every(Boolean) ? '' : ` NOT for ${tools.filter((_, i) => !summed[i]).join(', ')}`}`)
      if (runs) check([['audio', 'audio'], ['webaudio', 'Web Audio'], ['ffmpeg', 'FFmpeg']].every(([id, name]) => by[name].groups.flatMap(([, ms]) => ms).join() === found[id].join()), 'each mark unfolded as the suite found its feature, in the suite\'s order (audio, Web Audio, FFmpeg)')
      // one mark: every mark of the chart and the key one of five, drawn alike wherever it stands (a square of 12 px with
      // a small square's corners, 2 px apart: has, its ink with a check cut out; fails, its red with a cross cut out;
      // partial, its lower half; has not, its outline; not applicable, a dot), the key saying each and a dash for no data
      const marks = await page.$eval('#compare', p => { const drawn = m => { const s = getComputedStyle(m), b = getComputedStyle(m, '::before'); return [s.width, s.height, s.borderRadius, s.backgroundImage, s.backgroundColor, s.boxShadow, b.content, b.backgroundColor, b.maskImage].join(' ') }, all = [...p.querySelectorAll('.m')]; return { corners: all.every(m => getComputedStyle(m).borderRadius === getComputedStyle(p).getPropertyValue('--radius-sm').trim()), cut: all.every(m => /svg/.test(getComputedStyle(m, '::before').maskImage) === ['pass', 'fail'].includes(m.dataset.m)), fit: [...p.querySelectorAll('.chart .feat .sub .c')].every(c => !c.children.length || Math.max(...[...c.children].map(m => m.getBoundingClientRect().right)) <= c.getBoundingClientRect().right - parseFloat(getComputedStyle(c).paddingRight) + .5), kinds: [...new Set(all.map(m => m.dataset.m))].sort().join(), alike: Object.fromEntries([...new Set(all.map(m => m.dataset.m))].map(k => [k, [...new Set(all.filter(m => m.dataset.m === k).map(drawn))].length])), key: [...p.querySelectorAll('.key > span')].map(s => [s.querySelector('.m')?.dataset.m ?? s.querySelector('.nd')?.textContent, s.lastChild.textContent.trim()].join(' ')), named: [...p.querySelectorAll('.chart .m')].every(m => m.getAttribute('role') === 'img' && m.title), square: [...new Set([...p.querySelectorAll('.m')].map(m => `${m.getBoundingClientRect().width}×${m.getBoundingClientRect().height}`))].join(), pitch: [...new Set([...p.querySelectorAll('.chart .sub .c')].flatMap(c => [...c.children].slice(1).flatMap((m, k) => { const a = c.children[k].getBoundingClientRect(), b = m.getBoundingClientRect(); return Math.round(a.top) === Math.round(b.top) ? [Math.round(b.left - a.left)] : [] })))].join() } })
      check(['fail,none,part,pass', 'fail,na,none,part,pass'].includes(marks.kinds) && Object.values(marks.alike).every(n => n === 1) && marks.key.join(', ') === 'pass has, passes, fail fails, part partial, none has not, no equivalent, na not applicable, – no data' && marks.named && marks.square === '12×12' && marks.corners && marks.cut, `one mark, a square ${marks.square}, its corners the scale's (${marks.corners}), a check or a cross cut out of the filled ones (${marks.cut}), each kind drawn alike wherever it stands (${marks.kinds}), each named for a screen reader and in its title; the key: ${marks.key.join(', ')}`)
      check(await chart.locator('.feat .sub .m').count() === tools.length * 79 && marks.pitch === '14' && marks.fit, `${tools.length} × 79 marks unfolded, one in each ${marks.pitch} px, every group within its column (${marks.fit})`)
      // its speed, folded: how much faster or slower than audio, the median of the operations the document times for
      // both; audio the baseline; a tool the document never timed a dash, said not timed
      const paced = text ? timedBy.map(t => [t, by[t]?.speed, words(middle(ratios(t)))]) : []
      check(paced.every(([, at, said]) => at === said) && /^Not timed\nThe document times /.test(by['Web Audio'].told) && by['Web Audio'].speed === '–' && /^\d+(\.\d)?× (faster|slower) than audio\nThe median of the \d+ operations timed for both:\nWAV decode: \d/.test(ff.told), `the speed against audio as the document's times make it: ${paced.map(([t, at]) => `${t} ${at}`).join(', ')}; Web Audio a dash, not timed`)
      // the two folds alike: shut as the page opens, a sign at the first column; pressed, a row each part, its name in
      // the first column, as the document and the suite name them; audio's operations its own times, FFmpeg's as its
      // times make them, Web Audio's dashes
      const fold = name => chart.locator(`.fold.${name} > summary`), shown = name => chart.locator(`.fold.${name} .sub`).first().evaluate(e => e.checkVisibility())
      const alike = await chart.evaluate(c => ['feat', 'speed'].map(n => { const s = c.querySelector(`.fold.${n} > summary`); return [s.querySelector(':scope > .ax > .sign') ? 'sign' : '', s.querySelectorAll(':scope > .c').length, c.querySelectorAll(`.fold.${n} .sub`).length && [...c.querySelectorAll(`.fold.${n} .sub`)].every(r => r.querySelectorAll(':scope > .c').length === s.querySelectorAll(':scope > .c').length) ? 'rows' : ''].join(' ') }))
      const shutFirst = !await shown('feat') && !await shown('speed')
      await fold('feat').click(), await fold('speed').focus(), await page.keyboard.press('Enter')
      const opsAt = await chart.locator('.speed .sub > .ax').allTextContents(), ffOps = text && doc.map(r => { const t = ratios('FFmpeg').find(([op]) => op === plain(r[0])); return t ? words(t[1]) : '–' })
      check(shutFirst && alike[0] === alike[1] && alike[0] === `sign ${tools.length} rows` && await shown('feat') && await shown('speed') && (!doc || opsAt.join() === doc.map(r => plain(r[0])).join()) && own.ops.every(t => /^[\d.]+ (ms|s)$/.test(t)) && (!ffOps || ff.ops.join() === ffOps.join()) && by['Web Audio'].ops.every(t => t === '–'), `the features and the speed fold alike (${alike[0]}), shut first; pressed, by the hand and by the keys, a row each part: ${opsAt.length} operations as the document names them (${opsAt.slice(0, 3).join(', ')} …), FFmpeg's as its times make them (${ff.ops.slice(0, 3).join(', ')} …)`)
      // pointed at, a name, the features' figure, an answer and the speed's figure say what each is in a tooltip over it
      // (popoff), the browser's own off meanwhile; the playground's frame has none, its title a frame's name
      const tipped = async at => {
        await page.mouse.move(2, 2)
        await at.scrollIntoViewIfNeeded()
        const b = await at.boundingBox()
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 })
        return page.waitForFunction(() => { const t = [...document.querySelectorAll('.popoff-tip')].find(t => t.matches(':popover-open')); return t?.innerText.replace(/\s*\n+\s*/g, ' | ') }, null, { timeout: 3000 }).then(h => h.jsonValue(), () => null)
      }
      // (the tag read is the one open: the sheet's popoff and the recipes' each have their own)
      // (the chart low enough in the window for a tooltip of fifteen lines over it; popoff keeps a title it shows in
      // data-tip, or data-popoff-title in its later copies)
      await page.evaluate(() => scrollTo(0, document.querySelector('#compare .chart').getBoundingClientRect().top + scrollY - 420))
      const named = chart.locator('.names > .c').nth(tools.indexOf('FFmpeg')).locator('a'), said = await tipped(named), held = await named.evaluate(e => { const t = [...document.querySelectorAll('.popoff-tip')].find(t => t.matches(':popover-open')); return [e.hasAttribute('title'), (e.dataset.tip ?? e.dataset.popoffTitle)?.split('\n')[0], t.dataset.side, t.getBoundingClientRect().bottom <= e.getBoundingClientRect().top] })
      const group = chart.locator('.feat > summary > .c').nth(1).locator('.sum'), groupSaid = await tipped(group)
      const streams = await tipped(chart.locator('.e0 > .c').nth(2).locator('.m')), fast = await tipped(chart.locator('.speed > summary > .c').nth(2)), back = await named.evaluate(e => e.title.split('\n')[0])
      check(/^FFmpeg \| native CLI, [\d.]+ \| Language: C \| API: CLI args \| Command line: yes \| The suite: \d+ of its \d+ cases ran, \d+ pass$/i.test(said ?? '') && held.join() === 'false,FFmpeg,top,true' && back === 'FFmpeg', `a name pointed at, a tooltip over it: what the tool is (${said}); its title off meanwhile, back after`)
      // (popoff shows a title of one line, Name: what, as its name over what)
      check(/^\d+ of 79 features pass \| \d+ fails?, \d+ with no equivalent \| Execution: \d+ of 4 pass \| Edit: \d+ of 18 pass/.test(groupSaid ?? '') && /^streaming(: | \| )no$/i.test(streams ?? '') && /^\d+(\.\d)?× (faster|slower) than audio \| The median of the \d+ operations timed for both: \| WAV decode: \d/.test(fast ?? ''), `so the features' figure (${groupSaid?.split(' | ').slice(0, 3).join(' | ')} …), an answer (${streams}) and the speed's figure (${fast?.split(' | ').slice(0, 2).join(' | ')})`)
      const frame = page.locator('audio-repl iframe'), framed = await tipped(frame)
      check(framed === null && /^audio editor: /.test(await frame.getAttribute('title') ?? ''), 'none for the editor\'s frame, which keeps its title')
      await page.mouse.move(2, 2)
      // by the keys: past the features' fold, one stop for all the marks unfolded, audio's first; the arrows go along a
      // group's row and on into the next tool's, and to the nearest mark of the same tool's row under; the mark reached
      // says what it is on a tag
      await fold('feat').focus(), await page.keyboard.press('Tab')
      const at = () => page.evaluate(() => { const a = document.activeElement, cell = a.closest('.c'), row = cell?.parentElement; return { title: a.title.replace(/\n/g, ' | '), tool: [...row?.querySelectorAll(':scope > .c') ?? []].indexOf(cell), lane: [...document.querySelectorAll('#compare .feat .sub')].indexOf(row), stops: document.querySelectorAll('#compare .feat .sub .m[tabindex="0"]').length, tag: getComputedStyle(a, '::after').content, ring: a.matches(':focus-visible') } })
      const first = await at()
      for (let k = 0; k < 4; k++) await page.keyboard.press('ArrowRight')
      const along = await at()
      await page.keyboard.press('ArrowDown')
      const under = await at()
      check(first.tool === 0 && first.lane === 0 && first.ring && first.tag === `"${first.title.replace(' | ', '\\a ')}"` && along.tool === 1 && along.lane === 0 && under.tool === 1 && under.lane === 1 && under.stops === 1 && under.ring, `the marks by the keys, one stop: audio's first (${first.title}), four on into FFmpeg's row (${along.title}), down to its next row (${under.title}), each on a tag`)
      await page.evaluate(() => document.querySelectorAll('#compare .chart .fold').forEach(d => d.open = false))
      // no filter over the chart (the owner, 17 Nov: the platform a row of it instead), every column in every row
      const allIn = await chart.evaluate(c => [...c.querySelectorAll(':scope > .tr')].every(r => [...(r.querySelector(':scope > summary') ?? r).querySelectorAll(':scope > .c')].filter(x => x.checkVisibility()).length === c.querySelectorAll('.names > .c').length))
      check(!await page.$('#compare .vs, #compare [data-vs]') && allIn, `no filter over the chart, every tool's column in every row (${allIn})`)
      // the row scrolled sideways: the axis and audio's column stay; at the right edge, with more past it, the chart
      // fades, at the end the fade over nothing; the keys move it once it is focused
      const laid = () => chart.evaluate(c => {
        const box = e => e.getBoundingClientRect(), cb = box(c), names = [...c.querySelectorAll('.names > .c')], [rf] = [...c.querySelectorAll(':scope > .fade')].map(box)
        const cells = [...c.querySelectorAll('.feat > summary > .c')].slice(1).map(box), under = f => cells.some(b => b.right > f.left + 1 && b.left < f.right - 1)
        return { left: c.scrollLeft, room: c.scrollWidth - c.clientWidth, axis: Math.round(box(c.querySelector('.ax')).left - cb.left), own: Math.round(box(names[0]).left - cb.left), last: [Math.round(box(names.at(-1)).right - cb.left), Math.round(cb.width)], fades: [under(rf), c.querySelectorAll(':scope > .fade').length, getComputedStyle(c).scrollbarWidth] }
      })
      await chart.evaluate(c => c.scrollLeft = 0)
      const start = await laid()
      await chart.evaluate(c => c.scrollLeft = c.scrollWidth)
      const end = await laid()
      await chart.evaluate(c => c.scrollLeft = 0)
      // (the keys scroll it smoothly: waited for, not timed)
      await chart.focus(), await page.keyboard.press('ArrowRight'), await page.waitForFunction(() => document.querySelector('#compare .chart').scrollLeft > 0, null, { timeout: 3000 }).catch(() => {})
      const keyed = await chart.evaluate(c => c.scrollLeft)
      check(start.room > 300 && start.left === 0 && end.left >= end.room - 1 && end.axis === start.axis && end.own === start.own && end.last[0] <= end.last[1] && start.fades.join() === 'true,1,none' && end.fades.join() === 'false,1,none' && keyed > 0, `the row scrolled ${end.room} px sideways, the axis and audio's column staying (${start.axis}, ${start.own} px in); one fade, at the right edge where there is more (${start.fades[0]}, at the end ${end.fades[0]}), no scrollbar; the keys move it (${Math.round(keyed)} px)`)
      // a fold opened above the window: what is read in it stays where it was (the browser's scroll anchoring; the
      // chart, a box scrolled sideways, grows downward from its own top and is nothing to anchor by: it is wholly
      // over the window here, what follows it in sight)
      await page.evaluate(() => scrollTo(0, document.querySelector('#faq').getBoundingClientRect().top + scrollY - 100))
      const read = () => page.$eval('#faq h2', h => Math.round(h.getBoundingClientRect().top))
      const before = await read()
      await page.evaluate(() => document.querySelectorAll('#compare .chart .fold').forEach(d => d.open = true))
      await page.waitForTimeout(100)
      const after = await read()
      await page.evaluate(() => document.querySelectorAll('#compare .chart .fold').forEach(d => d.open = false))
      check(Math.abs(after - before) <= 1, `a fold opened above the window, what is in sight stays (${before} px, then ${after})`)
      {
        // asked first: a question a fold under a rule, all shut as the page opens, in two boxes of five and five: on a
        // wide screen two columns across the content, each closed by a rule, its first under the head's band with none
        // over it. Pressed, its answer under it, its room growing over the site's short duration, frame by frame, the
        // other column still and the sign turned at the press; pressed again, shut, the room taken back; pressed again on
        // the way, it turns round from where it stands, no jump; several open at once; by the keys too; the question
        // where it was
        const faq = page.locator('#faq details'), settle = () => page.waitForTimeout(450), answers = () => faq.evaluateAll(ds => ds.map(d => d.open && d.querySelector(':scope > p').checkVisibility()))
        const asked = i => faq.nth(i).evaluate(d => { const r = document.createRange(); r.selectNodeContents(d.querySelector('summary').firstChild); const b = r.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top - d.getBoundingClientRect().top), getComputedStyle(d.querySelector('.sign'), '::after').rotate] })
        await page.locator('#faq').scrollIntoViewIfNeeded()
        const halved = await page.$eval('#faq .qs', qs => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, halves = [...qs.querySelectorAll(':scope > .half')]; return { halves: halves.map(h => h.querySelectorAll(':scope > details').length).join(), columns: new Set(halves.map(h => Math.round(r(h).left))).size, top: new Set(halves.map(h => Math.round(r(h).top))).size, ruled: halves.map(h => `${[...h.children].map(d => ruled(d).color === 'rgba(0, 0, 0, 0)' ? 0 : 1).join('')}|${ruled(h, 'bottom').width}`).join(' ') } })
        check(halved.halves === '5,5' && halved.columns === 2 && halved.top === 1 && halved.ruled === '01111|0px 01111|0px', `the questions in two boxes (${halved.halves}), two columns across the content, a rule between two questions and none over a column's first nor under its last (${halved.ruled})`)
        // (a rule a separator, the owner, 17 Nov: not part of a question, so the hand, the focus and an open question
        // change none; the question's words take the sheet's cyan under the hand)
        const sep = async () => page.evaluate(() => { const d = document.querySelectorAll('#faq details')[2], b = getComputedStyle(d, '::before'), q = getComputedStyle(d.querySelector('summary > span')); return [b.borderBottomColor, q.color] })
        const still = await sep()
        await faq.nth(2).locator('summary').hover(), await page.waitForTimeout(300)
        const pointed = await sep()
        await page.evaluate(() => { document.querySelectorAll('#faq details')[2].open = true }), await page.mouse.move(0, 0), await page.waitForTimeout(300)
        const opened = await sep()
        await page.evaluate(() => { document.querySelectorAll('#faq details')[2].open = false })
        const cyan = await page.evaluate(() => { const i = Object.assign(document.createElement('i'), { style: 'color: var(--leaf-hot)' }); document.querySelector('#faq').append(i); const k = getComputedStyle(i).color; i.remove(); return k })
        check(pointed[0] === still[0] && opened[0] === still[0] && pointed[1] === cyan && opened[1] === still[1], `a rule between two questions a separator: under the hand and with the question open as it was (${still[0]}); the question's words in the sheet's cyan under the hand`)
        // (frame by frame, in the page: a press, then its height, the other column's top and the sign's turn each frame)
        const watch = (ms, at, under = Infinity) => page.evaluate(([ms, at, under]) => new Promise(done => { const d = document.querySelector('#faq details'), s = d.querySelector('summary'), other = document.querySelectorAll('#faq .half')[1], hs = [], t0 = performance.now(); let pressed = false; s.click()
          const tick = () => { const t = performance.now() - t0; if (at && !pressed && t >= at && d.getBoundingClientRect().height < under) { pressed = true; const h = d.getBoundingClientRect().height; s.click(); hs.push(['press', h, d.getBoundingClientRect().height]) } hs.push([t, d.getBoundingClientRect().height, other.getBoundingClientRect().top, parseFloat(getComputedStyle(d.querySelector('.sign'), '::after').rotate), d.open]); t < ms ? requestAnimationFrame(tick) : done(hs) }; requestAnimationFrame(tick) }), [ms, at, under === Infinity ? 1e9 : under])
        const shut = await faq.first().evaluate(d => d.getBoundingClientRect().height)
        const grew = await watch(600), full = grew.at(-1)[1], reached = grew.find(h => h[1] >= full - .5)[0], ways = grew.slice(1).map((h, i) => h[1] - grew[i][1])
        check(full > shut + 40 && grew.filter(h => h[1] > shut + 1 && h[1] < full - 1).length >= 4 && ways.every(d => d >= -.5) && reached >= 120 && reached <= 450 && new Set(grew.map(h => Math.round(h[2]))).size === 1 && grew.find(h => h[0] >= 80)[3] < 45, `a question pressed: its answer's room grows, ${Math.round(shut)} to ${Math.round(full)} px in ${Math.round(reached)} ms over ${grew.length} frames, never back; the other column still; the sign turning at the press (${grew.find(h => h[0] >= 80)[3].toFixed(0)}° 80 ms on)`)
        // (pressed again once its room has begun to go, 60 ms on at the soonest: a first frame that comes late has moved nothing yet)
        const turned = await watch(700, 60, full - 8), press = turned.findIndex(h => h[0] === 'press'), [, from, then] = turned[press] ?? [0, full, full], on = turned.slice(press + 2).map(h => h[1]), end = turned.at(-1)
        check(press >= 0 && from < full - 4 && from > shut + 4 && Math.abs(then - from) < 1 && on.every((h, i) => h >= (i ? on[i - 1] : from) - .5) && end[1] >= full - .5 && end[4], `pressed again, shut, and again on the way, at ${Math.round(from)} px: it turns round from there, ${Math.round(then)} px as it is pressed, and grows whole (${Math.round(end[1])})`)
        await faq.nth(0).locator('summary').click(), await settle()
        const closed = await answers(), was = await asked(0)
        await faq.nth(0).locator('summary').click(), await faq.nth(4).locator('summary').click(), await settle()
        const two = await answers(), now = await asked(0)
        await faq.nth(0).locator('summary').click(), await settle()
        const one = await answers()
        await faq.nth(4).locator('summary').focus(), await page.keyboard.press('Enter'), await settle()
        const none = await answers()
        check(closed.length === 10 && closed.every(o => !o) && two.filter(Boolean).length === 2 && two[0] && two[4] && one.filter(Boolean).length === 1 && one[4] && none.every(o => !o), `asked first: ${closed.length} questions, all shut; two pressed, both open; one pressed again, shut, the other open; by the keys, shut`)
        check(was[0] === now[0] && was[1] === now[1] && was[2] === '90deg' && now[2] === '0deg', `a question stays where it was as it opens (${was.slice(0, 2)} px, then ${now.slice(0, 2)}), its sign turned from a cross to a bar`)
      }
      // the desktop app: hidden for now, kept whole in the page, nothing on it pointing there
      const app = await page.evaluate(() => {
        const s = document.querySelector('#desktop-title')?.closest('section'), ids = [s.id, ...[...s.querySelectorAll('[id]')].map(e => e.id)].filter(Boolean)
        const pointing = [...document.querySelectorAll('[href*="#"], [aria-controls], [aria-labelledby], [aria-describedby], [for]')].filter(e => !s.contains(e)).filter(e => !e.closest('.blocks')).filter(e => [e.getAttribute('href')?.split('#')[1], ...['aria-controls', 'aria-labelledby', 'aria-describedby', 'for'].flatMap(k => (e.getAttribute(k) ?? '').split(/\s+/))].some(id => id && ids.includes(id)))
        return [s.hidden, s.checkVisibility(), pointing.length, !!s.querySelector('.desktop header h2')]
      })
      check(app.join() === 'true,false,0,true', `the desktop app hidden for now, kept in the page, nothing pointing at it (${app})`)
      // the page's outline: no heading steps down more than one level from the one before it (a tool's name in the
      // comparison an h3 under the part's h2, what it fails or lacks h4 under that)
      const outline = await page.$$eval('h1, h2, h3, h4, h5, h6', hs => hs.map(h => [+h.tagName[1], h.textContent.trim().slice(0, 40)]))
      const skips = outline.filter(([l], i) => i && l > outline[i - 1][0] + 1).map(([l, t], i) => `h${l} ${t}`)
      check(outline[0]?.[0] === 1 && !skips.length, `no heading on the home skips a level (${outline.length} headings${skips.length ? `; skipped: ${skips.join(', ')}` : ''})`)
    }
    const matrix = await (await fetch(base + '/comparison/')).text(), source = await (await fetch(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')).text()
    // what the generators write into the home stands between markers, each once (a second comment opening as one
    // does would be taken for it); the comparison's page wears the chrome the home wears, refreshed with it
    const marks = ['modules', 'compared'].map(n => [n, source.split(`<!-- ${n}:`).length - 1, source.split(`<!-- /${n} -->`).length - 1])
    check(marks.every(([, a, b]) => a === 1 && b === 1) && source.split(' id="tools"').length === 2, `the generators' markers in the home, once each (${marks.map(m => m.join(' ')).join(', ')}); the tools part, written whole, once`)
    const worn = t => [t.match(/bar\.css\?v=(\w+)/)?.[1], t.match(/bar\.js\?v=(\w+)/)?.[1]].join()
    check(worn(matrix) === worn(source) && worn(source).length > 10, `the comparison's page in the chrome the home wears (${worn(matrix)})`)
    check((await page.$$eval('.compare .ways a', as => as.map(a => a.getAttribute('href')))).join() === '/test/,/comparison/' && ['comparison-matrix', 'adjacent-different-paradigm', 'other-notable-tools', 'performance'].every(id => matrix.includes(`id="${id}"`)) && matrix.includes('<th><strong>FFmpeg</strong></th>'), 'the suite\'s report and the full matrix a link away, the matrix a page of the site, its parts the document\'s')
    // pro, a paid tier, a prototype: hidden for now (the owner, 2026-11-15), nothing on the page pointing at it
    const pro = await page.$eval('#pro', s => ({ hidden: s.hidden && !s.getClientRects().length, to: document.querySelectorAll('a[href$="#pro"]:not(.blocks a)').length, picks: 'variants' in s.dataset }))
    check(pro.hidden && !pro.to && !pro.picks, 'pro hidden for now, nothing pointing at it')
    // what it is for, a line at about's head (the part was Why), no block in it; what is asked first a part of its own
    // before it, the roadmap, in the wild and the comparison parts of their own after it; the roadmap a part (the owner,
    // 18 Nov), its band its name alone: its stages side by side in order (and under them the ways to take part, three
    // across, each its name the way out to it and a line on it, every address one the foot gives too) under one
    // stripe of the site's ticks, one in each 8 px (the one step), the road's whole length:
    // whole as far as the road is shipped, then thinner tick by tick to nothing at its end (home/index.js draws
    // it); over the stripe when a stage comes, the one at hand lit; under it the stage's name and what is in it.
    // On a phone downward, the stripe down the stages' left edge
    const about = await page.$eval('#about', s => ({ name: s.querySelector('h2').textContent, aim: s.querySelector('.head .aim').textContent.trim(), blocks: [...s.querySelectorAll(':scope > .wrap > :is(.ahead, .wild, .thanks) > h3[id]')].map(h => h.textContent).join(), after: [...document.querySelectorAll('.sheet > .part:not([hidden])')].slice(-4).map(p => `${p.id} ${p.querySelector('.head h2').firstChild.textContent}`).join(), last: s.previousElementSibling?.id === 'numbers' && document.querySelector('.sheet > .part:last-of-type')?.id === 'compare', why: !document.querySelector('#why') }))
    check(about.name === 'About' && about.aim && !about.blocks && about.after === 'faq FAQ,road Roadmap,wild In the wild,compare Comparison' && about.last && about.why, `about, the part that was Why, the comparison the sheet's last: what audiojs is for at its head; no block under a name of its own in it (the roadmap a part, the acknowledgements the foot's); it stands after the numbers (the owner, 21 Nov: stats, then about's features, then the questions), the sheet's last parts: ${about.after}`)
    // the acknowledgements, a block of about, its last: a line on them, four lists across the page's four columns
    // each under its name, then a line on the papers and standards with the way to the modules; no claim of what
    // inspired it (the READMEs make none); and the FAQ's answers short: none more than four lines at this width
    {
      // (about's page's alone now: the owner, 20 Nov, "Acknowledgement goes to about page"; the home keeps it in its foot, not shown)
      const { page: aboutPage, context: aboutContext } = await open('/about/')
      const thanks = await aboutPage.$eval('.foot .thanks', t => { const r = e => e.getBoundingClientRect(), lists = [...t.querySelectorAll('dl > div')], h = t.querySelector(':scope > h2'), line = t.querySelector(':scope > h2 + p'); return { name: h.textContent, last: t === t.closest('.foot .wrap')?.firstElementChild && !document.querySelector('#about .thanks') && getComputedStyle(t.closest('.foot')).backgroundColor === 'rgb(29, 29, 29)' && Math.abs(r(h).top - r(line).top) < 24 && r(line).right <= r(t).right + 1 && r(line).left > r(h).right && parseFloat(getComputedStyle(t.querySelector('dl')).borderTopWidth) === 1 && parseFloat(getComputedStyle(t.querySelector('dd')).fontSize) > parseFloat(getComputedStyle(t.querySelector('dt')).fontSize) * 1.5, across: new Set(lists.map(l => Math.round(r(l).left))).size, row: new Set(lists.map(l => Math.round(r(l).top))).size, names: lists.map(l => l.querySelector('dt').textContent).join('|'), entries: lists.map(l => l.querySelectorAll('dd').length).join(), inspired: /inspir/i.test(t.textContent), essentia: /Essentia/.test(t.textContent), to: [...t.querySelectorAll('p a')].map(a => a.getAttribute('href')).join() } })
      check(thanks.name === 'Acknowledgements' && thanks.last && thanks.across === 4 && thanks.row === 1 && thanks.names === 'Ported to JavaScript|Built in|Models it runs|Modelled on, measured against' && thanks.entries.split(',').every(n => +n >= 5 && +n <= 7) && !thanks.inspired && thanks.essentia && thanks.to === 'https://github.com/audiojs,/package/', `the acknowledgements, /about/'s foot's first, on the dark (the owner, 17 Nov): its name and its line on one row, a rule under them, four lists across, their names large (${thanks.names}; ${thanks.entries} entries), then the papers and standards and the way to the modules; nothing said to have inspired it`)
      await aboutContext.close()
      // in the wild, a part of its own after the roadmap, before the comparison (the owner, 17 Nov): its band as every
      // part's, its name and the rule its list is kept by as the band's line (credited to its maker, taken off at its
      // maker's request); one list between its markers, an entry a project: its name the way to it, an h3 under the
      // part's h2, who made it by name, a line on it, its source and its licence; no rule over the first, under the band
      const wild = await page.$eval('#wild', w => { const es = [...w.querySelectorAll('ul > li')], said = w.querySelector('.head > p')?.textContent ?? ''; return { name: w.querySelector('.head > h2').textContent, rule: /credited to its maker/.test(said) && /at its maker's request/.test(said), next: `${w.previousElementSibling?.id} ${w.nextElementSibling?.id}`, first: ruled(es[0]).width, entries: es.map(e => [e.querySelector(':scope > h3 a')?.textContent, e.querySelector(':scope > h3 a')?.getAttribute('href'), !!e.querySelector('.by')?.textContent.trim(), !!e.querySelector('.what')?.textContent.trim(), e.querySelector('.at a')?.getAttribute('href')].join(' ')), marked: /<!-- wild: -->[\s\S]*<ul>[\s\S]*<\/ul>[\s\S]*<!-- \/wild -->/.test(w.innerHTML) } })
      check(wild.name === 'In the wild' && wild.rule && wild.next === 'road compare' && wild.first === '0px' && wild.marked && wild.entries.length >= 1 && wild.entries.every(e => /^\S.* https?:\/\/\S+ true true https:\/\/\S+$/.test(e)) && wild.entries[0] === 'audio/ui https://www.audio-ui.dev true true https://github.com/ouestlabs/audio-ui', `in the wild, a part of its own between ${wild.next.replace(' ', ' and ')}, its band's line the rule its list is kept by, no rule over its first entry: ${wild.entries.length} entr${wild.entries.length > 1 ? 'ies' : 'y'} between its markers, each its name the way to it, its maker by name, a line on it, its source (${wild.entries[0]})`)
      await page.locator('#faq').scrollIntoViewIfNeeded()
      const lines = await page.$$eval('#faq details', ds => ds.map(d => { const was = d.open; d.open = true; const p = d.querySelector(':scope > p'), n = Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight)); d.open = was; return n }))
      check(lines.length === 10 && Math.max(...lines) <= 4, `the FAQ's ${lines.length} answers short: ${lines.join(', ')} lines, four at the most`)
    }
    // (the stripe's pulses, read off its ground's stops: where each begins and how thick it is; one its pitch wide has no bare room after it)
    const pulses = () => { const road = document.querySelector('.road'), ground = road.style.getPropertyValue('--stripe'); return { down: /^linear-gradient\(180deg/.test(ground), across: /^linear-gradient\(90deg/.test(ground), drawn: getComputedStyle(road, '::before').backgroundImage.startsWith('linear-gradient'), ticks: [...ground.matchAll(/var\(--on-leaf\) ([\d.]+)px ([\d.]+)px(?:, transparent ([\d.]+)px)?/g)].map(m => [+m[1], +((m[3] ? (+m[2] + +m[3]) / 2 : +m[2]) - +m[1]).toFixed(2)]) } }
    const road = await page.$eval('#road', s => { const r = e => e.getBoundingClientRect(), lis = [...s.querySelectorAll('.road li')], foot = [...document.querySelectorAll('.foot a')].map(a => a.getAttribute('href')), ways = [...document.querySelectorAll('#road .join > .doors .door')], ol = s.querySelector('.road'), bar = getComputedStyle(ol, '::before'), leaf = (p => { document.body.append(p); const v = getComputedStyle(p).color; p.remove(); return v })(Object.assign(document.createElement('i'), { style: 'color: var(--leaf)' }))
      return { id: s.id, name: !!document.querySelector('#road .join > :is(h2, h3, h4, p)'), block: s.querySelector(':scope > .wrap > .head > h2').textContent, line: !!s.querySelector('.head > :not(h2)'), stages: lis.map(l => `${l.querySelector('h3').textContent} ${l.dataset.state}`), when: lis.map(l => l.querySelector('.stage').textContent).join(), lamps: lis.map(l => +(getComputedStyle(l.querySelector('.stage'), '::before').content !== 'none')).join(''),
        ways: ways.map(d => d.querySelector('h3 a').textContent).join(), out: ways.flatMap(d => [...d.querySelectorAll('a')]).every(a => foot.includes(a.getAttribute('href'))), across: new Set(ways.map(d => Math.round(r(d).left))).size, lines: ways.every(d => d.querySelector('p').textContent.trim().length > 20), under: ways.every(d => r(d).top >= r(ol).bottom),
        side: new Set(lis.map(l => Math.round(r(l).top))).size === 1 && lis.every((l, i) => !i || r(l).left >= r(lis[i - 1]).right - 1), top: r(s.querySelector('.head')).bottom <= r(ol).top, whole: Math.abs(r(ol).width - r(s.querySelector('.head')).width) < 2, wide: Math.round(r(ol).width), starts: lis.map(l => Math.round(r(l).left - r(ol).left)), tags: lis.every(l => !l.querySelector('.band, i')), ticks: lis.map(l => { const t = l.querySelector('svg.tick'); return t ? +(Math.abs((r(t).top + r(t).bottom) / 2 - r(ol).top - parseFloat(bar.top) - parseFloat(bar.height) / 2) < 1 && r(t).height <= parseFloat(bar.height) && r(t).left >= r(l).left && getComputedStyle(t).stroke === leaf) : '-' }).join(''),
        bar: [parseFloat(bar.height), parseFloat(bar.top)], set: lis.every(l => { const [when, name, what] = [l.querySelector('.stage'), l.querySelector('h3'), l.querySelector(':scope > p:last-child')]; return r(when).bottom <= r(ol).top + parseFloat(bar.top) && r(name).top >= r(ol).top + parseFloat(bar.top) + parseFloat(bar.height) && r(what).top >= r(name).bottom }) } })
    check(road.id === 'road' && road.block === 'Roadmap' && !road.line && !road.name && road.ways === 'Contribute,Sponsor,Follow' && road.out && road.across === 3 && road.lines && road.under, `the roadmap a part of its own, its name alone on its band; under its stages the ways to take part: ${road.ways}, ${road.across} across, each a line and the way out, every address one the foot gives`)
    {
      const stripe = await page.evaluate(pulses), thick = stripe.ticks.map(t => t[1]), done = road.starts[2], shipped = stripe.ticks.filter(t => t[0] < done).map(t => t[1]), ahead = stripe.ticks.filter(t => t[0] >= done).map(t => t[1]), atStage = k => stripe.ticks.find(t => t[0] >= road.starts[k])[1]
      check(road.side && road.top && road.whole && road.tags && road.ticks === '11---' && road.set && road.bar[0] === 32 && road.when === 'Shipped,Shipped,Now,Next,Later' && road.lamps === '00100', `the road side by side: its band over it, its five stages across the content's whole width (${road.wide} px), when each comes over one stripe ${road.bar[0]} px tall, its name and what is in it under; a tick on the bar at each stage shipped, in the sheet's colour, a lamp after Now`)
      check(stripe.across && stripe.drawn && stripe.ticks.length === Math.ceil(road.wide / 8) && stripe.ticks.every((t, k) => t[0] === k * 8) && shipped.every(w => w === 8) && ahead.every((w, k) => !k || w <= ahead[k - 1]) && atStage(3) < atStage(2) && atStage(4) < atStage(3) && atStage(2) <= 8 && atStage(2) > 8 * 5 / 6 && atStage(4) < 8 / 3 && thick.at(-1) < .5, `its stripe: ${stripe.ticks.length} pulses, one in each 8 px, the site's one step (bar.css --pulse); whole as far as the road is shipped (${shipped.length} of them, ${shipped[0]} px each, one bar), then thinner pulse by pulse: ${atStage(2)} px at Now, ${atStage(3)} at Next, ${atStage(4)} at Later, ${thick.at(-1)} at its end`)
      const { page: phone, context: held } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width: 390, height: 844 })
      await phone.waitForFunction(() => document.querySelector('.road')?.style.getPropertyValue('--stripe'), null, { timeout: 10000 }).catch(() => {})
      const small = await phone.evaluate(pulses), stood = await phone.$eval('.road', ol => { const r = e => e.getBoundingClientRect(), lis = [...ol.children], bar = getComputedStyle(ol, '::before'); return { down: lis.every((l, i) => !i || r(l).top >= r(lis[i - 1]).bottom - 1) && new Set(lis.map(l => Math.round(r(l).left))).size === 1, rail: [parseFloat(bar.width), Math.round(parseFloat(bar.height) - r(ol).height), parseFloat(bar.left)].join(), beside: lis.every(l => r(l).left >= r(ol).left + parseFloat(bar.width)), tall: Math.round(r(ol).height), third: Math.round(r(lis[2]).top - r(ol).top) } })
      await held.close()
      const heavy = small.ticks.filter(t => t[0] < stood.third).map(t => t[1])
      check(small.down && small.drawn && stood.down && stood.rail === '16,0,0' && stood.beside && small.ticks.length === Math.ceil(stood.tall / 8) && heavy.every(w => w === 8) && small.ticks.at(-1)[1] < .5, `on a phone the road downward: its stages one under another beside the stripe, 16 px wide down their left edge, ${small.ticks.length} pulses, ${heavy.length} of them whole, to nothing at its foot`)
    }
    check(road.block === 'Roadmap' && road.stages.join(', ') === 'Modules done, Tools done, Apps now, Plugins next, On top next', `the road's stages: ${road.stages.join(', ')}`)
    if (!existsSync(AUDIO)) console.log(`  skip the playground: no checkout of audiojs/audio at ${AUDIO}`)
    else {
      await page.waitForFunction(() => !document.querySelector('.site-top .site-brand canvas')?.hidden, null, { timeout: 15000 }).catch(() => {})
      check(await page.$eval('.site-top .site-brand canvas', c => !c.hidden), 'the mark is drawn live, flat, as the playground\'s own')
      const src = new URL(await page.waitForSelector('audio-repl iframe').then(f => f.getAttribute('src')), base), ui = JSON.parse(src.searchParams.get('ui') ?? '{}')
      // the colour the page shows under the embed: the first box from it up that paints one
      const field = await page.$eval('audio-repl', e => { for (let b = e.parentElement; b; b = b.parentElement) { const c = getComputedStyle(b).backgroundColor; if (!/^(transparent|rgba\(.*,\s*0\))$/.test(c)) return c } })
      check(src.pathname === '/audio/repl/', `the playground at its own address (${src.pathname})`)
      check(ui.controls?.join(' ') === 'sound play clock loop before history save code link loudness rate channels view' && ui.ops?.join(' ') === 'trim(-40) normalize(-1) fade(1, 1) stretch(1.25) pitch(-2) reverse' && ui.background === field && ui.axis === 'inside' && ui.edits === 'chain' && !('kind' in ui) && !('about' in ui), `embedded, one JSON of its parts and its quick edits, on the page's own ground (${field}); no word and no line of the page's own on its sound: it opens a case's recording, said and credited by the catalogue's`)
      // what the playground says of its mark, as it says it
      await page.evaluate(() => { window.moods = []; document.querySelector('audio-repl').addEventListener('mark', e => e.detail.mode && moods.push(e.detail.mode)) })
      const mood = mode => page.waitForFunction(mode => moods.at(-1) === mode, mode, { timeout: 30000 })
      const frame = page.frameLocator('audio-repl iframe'), inside = f => page.evaluate(f => new Function('d', `return (${f})(d)`)(document.querySelector('audio-repl iframe').contentDocument), f.toString())
      const length = text => page.waitForFunction(text => document.querySelector('audio-repl iframe').contentDocument?.querySelector('.clock .length')?.textContent.includes(text), text, { timeout: 30000 })
      await length('0:19.721')
      await settled(page)
      check(true, 'the opening sound opens by its path, the first case\'s recording trimmed and normalized: 0:19.721 of its 0:20.000')
      // on the page's ground: its own the same colour, the one dark
      const ground = await inside(d => [getComputedStyle(d.querySelector('.panes')).backgroundColor, getComputedStyle(d.querySelector('.panes')).backgroundImage])
      check(ground[0] === field && field === 'rgb(29, 29, 29)' && ground[1] === 'none', `no slab: its ground the page's own dark (${ground[0]})`)
      const want = ['.embed-sound', '.play', '.clock', '.loop', '.embed-chain', '.chain-add', '.head-end .embed-save', '.embed-open', '.readout', '.bar-kind', '.fact[popovertarget="rate-menu"]', '.fact[popovertarget="channels-menu"]', '.embed-view', '.head-end .before'], gone = ['.head-end .undo', '.head-end .redo', '.status-end .history', '.status-end .embed-save', '.embed-chain .history', '.embed-ops', '.record', '.embed-open-file', '.embed-name', '.status .before', '.lane-look']
      const seen = await inside(d => Object.fromEntries(['.embed-sound', '.play', '.clock', '.loop', '.embed-chain', '.chain-add', '.head-end .embed-save', '.embed-open', '.readout', '.bar-kind', '.fact[popovertarget="rate-menu"]', '.fact[popovertarget="channels-menu"]', '.embed-view', '.head-end .before', '.head-end .undo', '.head-end .redo', '.status-end .history', '.status-end .embed-save', '.embed-chain .history', '.embed-ops', '.record', '.embed-open-file', '.embed-name', '.status .before', '.lane-look'].map(k => [k, !!d.querySelector('.panes ' + k)?.checkVisibility()])))
      // (the way on to the editor: its mark alone, named for a reader; the loop after the length, the kind before the level)
      const way = await inside(d => { const a = d.querySelector('.embed-open'), x = q => d.querySelector('.panes ' + q).getBoundingClientRect().left; return [a.getAttribute('aria-label'), a.title, !!a.querySelector('.embed-label'), !!a.querySelector('svg'), x('.clock .length') < x('.loop') && x('.loop') < x('.bar-kind') && x('.bar-kind') < x('.readout')].join() })
      check(want.every(k => seen[k]) && gone.every(k => !seen[k]) && way === 'Open in the editor,Open in the editor,false,true,true', `the sound's name, the chain of edits, the field to add one; at the row's right end Save, its word beside its sign (${(await frame.locator('.head-end').innerText().catch(() => '')).replace(/\s+/g, ' ').trim()}), and the way on to the editor, its mark alone (${way}); play, the time, the loop after the length, the sound's kind before its loudness, rate, channels and the view's switch; no history while there is none, no save in the bar, none among the edits, no plus, no record or open buttons (the name's menu has them), name or a look over the picture; no Before while no edit is on (the owner, 20 Nov), none in the bar${want.every(k => seen[k]) && gone.every(k => !seen[k]) ? '' : ': ' + JSON.stringify(seen)}`)
      // the bar one line: the level, the sound's kind and the facts on the length's line; the sound's name, the edits
      // and the bar's words at one size, 16 px, the page's menu's; the picture's times and values smaller, 11 px
      const line = await inside(d => ['.clock .length', '.readout', '.bar-kind', '.facts'].map(k => { const r = d.querySelector('.panes ' + k).getBoundingClientRect(); return Math.round(r.top + r.height / 2) }))
      const sizes = await inside(d => [...['.embed-sound-name', '.chain-add', '.readout', '.bar-kind', '.facts'].map(k => getComputedStyle(d.querySelector('.panes ' + k)).fontSize), getComputedStyle(d.querySelector('.plot')).getPropertyValue('--font-size-label').trim()])
      await frame.locator('.bar-kind', { hasText: 'speech' }).waitFor({ timeout: 15000 }).catch(() => {})
      check(Math.max(...line) - Math.min(...line) <= 6 && await frame.locator('.bar-kind').textContent() === 'speech', `the bar's parts on one line, the length's (${line.join(', ')}), the sound's kind by its level`)
      check(new Set(sizes.slice(0, -1)).size === 1 && sizes[0] === '16px' && sizes.at(-1) === '11px', `its words at one size, the picture's times and values smaller: the name, the edits, the bar's; the labels (${sizes.join(', ')})`)
      check(await frame.locator('.embed-sound-name').textContent() === 'song-celestial-12.mp3', 'the sound named by its file: song-celestial-12.mp3')
      check(/LUFS/.test(await frame.locator('.readout').textContent()), `the level as loudness: ${(await frame.locator('.readout').textContent()).replace(/\s+/g, ' ')}`)
      // (what the sound is and its level at the bar's right end, before the rate and the channels; the time at its left)
      const barred = await inside(d => { const x = s => d.querySelector(s)?.getBoundingClientRect(), mid = d.documentElement.clientWidth / 2, k = x('.bar-kind'), l = x('.readout'), t = x('.clock'), facts = [...d.querySelectorAll('.bar .fact, .bar .sound-fact, .bar-facts > *')].map(e => e.getBoundingClientRect()).filter(r => r.width); return { right: k.left > mid && l.left >= k.right - 1, left: t.right < mid, rate: !facts.length || facts.every(r => r.left >= l.left) } })
      check(barred.right && barred.left && barred.rate, 'in the bar, what the sound is and its level at the right end, before the rate; the time at the left')
      // its scales within its sheet (what draws them, and where: audiojs/audio's test/repl/embed.test.js): the lanes
      // the frame's whole width, its values over them at the right edge, each in a square laid with the page's ground;
      // its time row one of those squares
      const scales = await inside(d => {
        const plot = d.querySelector('.plot'), o = plot.querySelector('canvas.overlay'), k = o.width / o.clientWidth, row = plot.querySelector('canvas.row').getBoundingClientRect(), top = Math.round(row.top - plot.getBoundingClientRect().top)
        const alpha = [...o.getContext('2d').getImageData(o.width - Math.round(2 * k), 0, 1, Math.round(top * k)).data].filter((_, i) => i % 4 === 3)
        const patches = alpha.reduce((out, a, i, all) => { if (a === 255 && all[i - 1] !== 255) out.push(0); if (a === 255) out[out.length - 1] += 1 / k; return out }, []).map(Math.round)
        // (the row's canvas runs on over the scrollbar's strip under the sheet, 8 px)
        return { past: parseFloat(getComputedStyle(plot).getPropertyValue('--end')), row: Math.round(row.height) - 8, patches }
      })
      const square = Math.min(...scales.patches) + 1
      check(scales.past === 0 && scales.patches.length >= 3 && square >= 14 && scales.row <= 20, `its values over the lanes at the frame's edge, the lanes its whole width (${scales.past} px short of it; ${scales.patches.length} values, each in a square of the ground, the squares ${square} px); the times plain under the grid, in a strip as low as their line (${scales.row} px), no row of squares for them`)
      // the edits: after the name a thin bar, then a button, Edit…, no sign on it (the owner, 17 Nov: a plus makes no sense for a selected fragment); pressed, its list: a search at its
      // top, the keys in it; then a section, named, Suggested: a few ideas for this sound, four at most, each its icon,
      // main edits, each the value it would be applied with; then a section, named, Recipes: the automatic edit made
      // for its kind (its type at its row's end), three recipes (a whole chain: how many edits it is, what it does its
      // tooltip), More recipes opening the rest; then a row a kind, each opening its edits
      const group = name => frame.locator(`#edits-found .found-group[aria-label="${name}"]`).evaluate(g => [...g.querySelectorAll('.found-row')].map(r => ({ name: r.querySelector('.found-name')?.textContent.trim(), hint: r.querySelector('.found-hint')?.textContent.trim() ?? '', icon: !!r.querySelector(':scope > svg'), tip: r.dataset.tip || r.dataset.popoffTitle || r.title || '', folds: r.hasAttribute('aria-expanded') }))).catch(() => [])
      const recipes = () => group('Suggested')
      const made = () => frame.locator('.chain-step > .chain-edit').evaluateAll(es => es.map(e => [...e.children].map(c => c.textContent).join(' ').trim()))
      const add = await frame.locator('.chain-add').evaluate(b => [b.localName, b.textContent.trim(), b.getAttribute('aria-expanded'), !!b.querySelector('svg')].join())
      check(add === 'button,Edit…,false,false' && await frame.locator('.chain-add svg').count() === 0 && await inside(d => getComputedStyle(d.querySelector('.embed-chain'), '::before').width) === '1px' && !await inside(d => !!d.querySelector('.chain-hint, .chain-more')), `after the name a thin bar, then a button, Edit…, no sign on it, no keys of suggestions (${add})`)
      await frame.locator('.chain-add').click()
      const rows = await recipes(), sets = await group('Recipes'), kinds = await frame.locator('#edits-found .found-group[aria-label="Kinds"] .found-row[aria-expanded] strong').allTextContents(), heads = await frame.locator('#edits-found .found-head').allTextContents()
      const chains = sets.slice(1, -1), auto = sets[0], more = sets.at(-1)
      const search = await inside(d => { const i = d.querySelector('#edits-found .found-search'); return [i?.type, i?.placeholder, d.activeElement === i, i?.getBoundingClientRect().bottom <= d.querySelector('#edits-found .found-row').getBoundingClientRect().top].join() })
      check(await frame.locator('#edits-found').evaluate(l => l.matches(':popover-open')) && search === 'search,Find an edit,true,true' && heads.join() === 'Suggested,Recipes' && rows.length >= 2 && rows.length <= 4 && rows.every(r => r.icon && r.name && (r.hint || r.name === 'Reverse') && !r.folds && !/^\d+ edits?$/.test(r.hint)) && /^Repair and level/.test(auto?.name) && chains.length === 3 && chains.every(r => r.icon && (/^\d+ edits$/.test(r.hint) || r.hint === 'script') && r.tip && !r.tip.includes('→')) && more?.name === 'More recipes' && more.folds && kinds.join() === 'Silence,Level,Filter,Dynamics,Repair,Time & pitch,Effect,Color,Reverb,Space', `pressed, its list: a search at its top, the keys in it; sections named ${heads.join()}: ${rows.length} ideas for this sound, each its icon, main edits at the values they would be applied with (${rows.map(r => `${r.name} ${r.hint}`).join('; ')}); the automatic edit (${auto?.name} ${auto?.hint}), three recipes, each a whole chain, what it does its tooltip (${chains.map(r => `${r.name} ${r.hint}`).join('; ')}), ${more?.name} opening the rest; then a row a kind (${kinds.join(', ')})`)
      await page.keyboard.type('stretch')
      await page.keyboard.press('Enter')
      await length('0:24.652')
      check(true, 'Stretch 1.25, typed in the search and Enter, makes 0:19.721 into 0:24.652')
      // made from the list, it stands in the chain, its value in the softer ink; the list shut, the keys back on the
      // button; its settings do not open by themselves. Pressed, they drop from it: the edit their tab, a slider
      // for how long, Bypass and Remove at their foot (Remove alone red); no × beside an edit; Escape closes them
      const after = await inside(d => { const e = d.querySelector('.chain-step > .chain-edit'), ink = n => +getComputedStyle(n).color.match(/[\d.]+/)[0]; return { list: !!d.querySelector('#edits-found')?.matches(':popover-open'), settings: !!d.querySelector('#step-settings')?.matches(':popover-open'), keys: d.activeElement?.className, soft: ink(e.querySelector('.edit-name')) > ink(e.querySelector('.edit-values')) } })
      const first = (await made()).filter(e => !/^Stretch/.test(e)).join()
      check((await made()).join() === 'Trim,Normalize podcast,Stretch 1.25×,Save' && !after.list && !after.settings && after.keys === 'chain-add' && after.soft, `made, it stands in the chain after the name, its value in the softer ink; the list shut, the keys on the button again, its settings not opened (${JSON.stringify(after)})`)
      await frame.locator('.chain-edit', { hasText: 'Stretch' }).click()
      await frame.locator('#step-settings input[type="range"]').first().waitFor({ timeout: 5000 }).catch(() => {})
      const alone = await inside(d => [d.querySelector('#step-settings')?.matches(':popover-open'), !!d.querySelector('#edits-found')?.matches(':popover-open')].join())
      const settings = await frame.locator('#step-settings').evaluate(p => [p.matches(':popover-open'), p.querySelector('.step-tab .edit-name').textContent, p.querySelectorAll('input[type="range"]').length])
      await frame.locator('#step-settings input[type="range"]').first().focus()
      await page.keyboard.press('Escape')
      const foot = await inside(d => [!!d.querySelector('#step-settings .step-remove'), d.querySelector('#step-settings .step-bypass')?.getAttribute('aria-pressed'), !!d.querySelector('.chain-drop')])
      const shut = !await frame.locator('#step-settings').evaluate(p => p.matches(':popover-open'))
      check(alone === 'true,false' && settings[0] && settings[1] === 'Stretch' && settings[2] >= 1 && foot.join() === 'true,false,false' && shut && (await recipes()).length === rows.length - 1, `the edit pressed, its settings dropping from it, the list shut (${alone}): a slider each, Bypass and Remove at their foot, no × in the chain, Escape closing them (${settings}; ${foot})`)
      await frame.locator('.head-end .undo').click()
      await length('0:19.721')
      check((await made()).join() === first && first === 'Trim,Normalize podcast,Save' && (await recipes()).length === rows.length, 'and undo, at the row\'s right end, takes it back: the edits it opened with')
      // a stretch selected in the picture: no fork at its end (takes are the playground's own, not the page's figure's);
      // then the caret back at the start, nothing selected
      const plot = await frame.locator('.plot').boundingBox()
      await page.mouse.move(plot.x + plot.width * .3, plot.y + plot.height / 2)
      await page.mouse.down()
      await page.mouse.move(plot.x + plot.width * .5, plot.y + plot.height / 2, { steps: 6 })
      await page.mouse.up()
      const forked = await frame.locator('.plot .fork:not([hidden])').waitFor({ state: 'attached', timeout: 3000 }).then(() => frame.locator('.plot .fork').isVisible(), () => null)
      check(forked === false, `a stretch selected in the picture has no fork at its end${forked === false ? '' : forked ? ': it shows' : ': the picture placed none to hide'}`)
      await page.mouse.click(plot.x + 3, plot.y + plot.height / 2)
      // the waveform's fill, a lighter core as loud as its RMS, asked by the page (its ui's wave), the playground's own choice otherwise; the history,
      // once there is one, both in their places, the one that cannot act dimmed (after the undo above: Undo)
      const asked = await page.$eval('audio-repl', el => JSON.parse(el.getAttribute('ui')))
      const history = await inside(d => ['.undo', '.redo'].map(k => { const b = d.querySelector('.head-end ' + k); return `${!!b?.checkVisibility({ visibilityProperty: true })}:${b?.getAttribute('aria-disabled') === 'true'}` }))
      check(asked.wave?.fill === 'rms' && !('find' in asked) && history.join() === 'true:true,true:false', `the waveform asked with its RMS a lighter core; the list's form the playground's own; of the history, both in their places after an undo, Undo dimmed (${history})`)
      // its menu open, a press on the page around it closes it, as one inside would
      await frame.locator('.embed-sound').click()
      await frame.locator('.menubar-menu').waitFor()
      await page.locator('h1').click()
      check(await frame.locator('.menubar-menu').waitFor({ state: 'detached', timeout: 2000 }).then(() => true, () => false), 'the sound\'s menu open, a press on the page around it closes it')
      // the mark moves with the playground: still at rest, turning as the sound plays (on the home the title's, the one
      // in sight: the header's own is out of sight there, and a thing out of sight cannot be pictured)
      const logo = async () => (await (await page.$('.title-mark .logo')).screenshot()).toString('base64')
      await page.mouse.move(0, 800), await mood('rest'), await page.waitForTimeout(700)
      // (the press on the title a moment ago, the one that shut the menu, was a press on the mark's handle: it turned
      // the mark, which comes back to rest by its own friction; read once it has, two pictures 300 ms apart alike)
      let rest = [await logo(), await (page.waitForTimeout(300).then(logo))]
      for (let k = 0; k < 24 && rest[0] !== rest[1]; k++) rest = [rest[1], await (page.waitForTimeout(300).then(logo))]
      // and it answers the pointer, over the mark and over the word alike, the title its handle (the title's box lies
      // over the mark: listened for on the mark alone, no pointer came, and the logo stood dead under the hand; the
      // owner, 18 Nov): moved across either, it turns
      const answers = []
      for (const sel of ['.title-mark', '#title .t']) {
        const b = await page.locator(sel).boundingBox()
        for (let k = 0; k <= 6; k++) await page.mouse.move(b.x + 10 + k * 8, b.y + b.height / 2), await page.waitForTimeout(30)
        await page.waitForTimeout(300)
        answers.push(await logo() !== rest[0])
        await page.mouse.move(0, 800), await page.waitForTimeout(400)
      }
      check(answers.every(Boolean), `the title's mark copies the pointer's sideways moves, over the mark and over the word (${answers.join()})`)
      await frame.locator('.play').click(), await mood('play'), await page.waitForTimeout(300)
      const playing = [await logo(), await (page.waitForTimeout(250).then(logo))]
      check(rest[0] === rest[1], 'the mark holds still while the playground rests')
      check(playing[0] !== playing[1], `and turns as it plays (it said: ${(await page.evaluate(() => moods)).join(', ')})`)
      await frame.locator('.play').click()
    }
    // The home as written (the owner, 19 Nov: the overview, about and what follows it; the parts the overview stands for
    // kept in the page, not shown, a toggle each): its blocks in sight, the rest hidden with their words still in the
    // page; the overview's rows in his order, the library's three ways under its row, its counts the parts' own; the
    // key at the window's foot a link a block, the address with that block the other way; a block asked for in the
    // address shown, one asked away gone. (Every check above reads the page with the four parts shown and the overview
    // off, the page as it was: the overview is a first hand, not yet set on the lattice)
    { const { page: plain, errors: errs, context } = await open('/')
      await plain.waitForFunction(() => document.querySelector('.blocks'), null, { timeout: 10000 }).catch(() => {})
      const seen = await plain.evaluate(() => { const blocks = [...document.querySelectorAll('[data-block]')], text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? ''
        return { shown: blocks.filter(b => b.checkVisibility()).map(b => b.dataset.block).join(), kept: blocks.filter(b => !b.checkVisibility()).map(b => b.dataset.block).join(), whole: ['#start .demo', '#modules li[data-module]', '#tools .tiles > li', '#lab ol > li'].every(q => document.querySelector(q)),
          rows: [...document.querySelectorAll('#over .shelf:not([hidden])')].map(r => text(r.querySelector('.words h3 .ticked'))).join(), ways: [...document.querySelectorAll('#over-library .some a')].map(a => `${text(a)} ${a.getAttribute('href')}`).join(), links: document.querySelectorAll('#over .words a').length, slashes: document.querySelectorAll('#over .words .slash').length, tags: (ink => [...document.querySelectorAll('#over .shelf:not([hidden]) .words h3 small')].every(t => getComputedStyle(t).backgroundColor === ink('var(--on-dark)') && getComputedStyle(t).color === ink('var(--dark)')) && [...document.querySelectorAll('#over .some small:not(.day)')].every(t => getComputedStyle(t).backgroundColor !== 'rgba(0, 0, 0, 0)' && getComputedStyle(t).backgroundColor !== ink('var(--on-dark)')))(v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(i); const k = getComputedStyle(i).color; i.remove(); return k }), version: text(document.querySelector('#over-library [data-version]')), numbered: ['modules', 'utils'].map(k => [...document.querySelectorAll(`#over-${k} .some li`)].map(li => `${li.querySelector('a').getAttribute('href').split(/[=#]/)[1]} ${li.querySelector('small')?.textContent}`).join()), shelved: [...document.querySelectorAll('#tools .shelf')].map(sh => `${sh.dataset.shelf} ${sh.querySelectorAll('.tiles > li').length}`).join(), marks: [...document.querySelectorAll('#over .shelf:not([hidden])')].map(r => r.querySelectorAll(':scope > .with .mark').length).join(), column: (ws => ({ lefts: new Set(ws.map(w => Math.round(w.getBoundingClientRect().left))).size, fourth: Math.round(ws[0].getBoundingClientRect().left - ws[0].parentElement.querySelector('.some').getBoundingClientRect().right - parseFloat(getComputedStyle(ws[0].parentElement).columnGap)), before: ws.every(w => w.getBoundingClientRect().right < w.parentElement.querySelector('.all').getBoundingClientRect().left && w.getBoundingClientRect().left > w.parentElement.querySelector('.some').getBoundingClientRect().right), row: ws.every(w => { const m = w.getBoundingClientRect(), l = w.parentElement.querySelector('.line').getBoundingClientRect(); return m.top >= l.top - 4 && m.bottom <= l.top + parseFloat(getComputedStyle(w.parentElement.querySelector('.line')).lineHeight) + 4 }) }))([...document.querySelectorAll('#over .shelf:not([hidden]) > .with')]), lines: [...document.querySelectorAll('#over .shelf:not([hidden]) .line')].map(l => Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight))).join(), said: [...document.querySelectorAll('#over .shelf:not([hidden]) .line')].map(text).join(' | '), editor: [...document.querySelectorAll('#over-editor .some a')].map(text).join(), to: [...document.querySelectorAll('#over .shelf:not([hidden]) > a.all')].map(a => a.getAttribute('href')).join(),
          research: document.querySelector('#over-articles')?.hidden && !document.querySelector('#over-articles').checkVisibility() && document.querySelector('#lab .head a.all')?.getAttribute('href') === '/lab/', counts: [text(document.querySelector('#over-modules .words small')), text(document.querySelector('#modules h2 [data-modules]')), text(document.querySelector('#over-utils .words small')), String(document.querySelectorAll('#tools .tiles > li').length), text(document.querySelector('#over-articles .words small')), String(document.querySelectorAll('#lab ol > li').length)],
          key: [...document.querySelectorAll('.blocks a')].map(a => `${a.textContent} ${a.ariaPressed} ${a.getAttribute('href')}`), wide: document.documentElement.scrollWidth - innerWidth } })
      const counted = await (await fetch(base + '/package/catalog.json')).json()
      check(seen.shown === 'library,overview,numbers,about,articles,faq' && seen.kept === 'usage,editor,modules,plugins,utils,apps,desktop,pro,roadmap,wild,comparison' && seen.whole, `the home as written: ${seen.shown} in sight; ${seen.kept} kept in the page, not shown`)
      check(seen.rows === 'library,plugins,editor,utils,packages' && seen.slashes === 0 && seen.tags && seen.ways === 'audio /library/,cli /library/#use-sh,mcp /library/#use-mcp' && !seen.links && /^\d+\.\d+\.\d+$/.test(seen.version) && seen.numbered[0] === counted.categories.filter(c => seen.numbered[0].includes(`${c.tag} `)).map(c => `${c.tag} ${c.n}`).join() && seen.numbered[0].split(',').length === 6 && seen.numbered[1] === seen.shelved && seen.marks === '4,3,3,1,2' && seen.column.lefts === 1 && seen.column.fourth === 0 && seen.column.before && seen.column.row && seen.lines.split(',').every(n => +n >= 1 && +n <= 2) && seen.said === 'Work with audio files: decode, edit, measure, convert, save | Extensions for audio: VST3 and CLAP builds, experimental | Playground repl and SDK: an editor and web components | Browser tools and helpers: tuner, meters, nothing uploaded | Low-level components: building blocks published on npm' && seen.editor === 'browser,embedded,desktop' && seen.to === '/library/,/package/?plugins,/audio/playground/,/util/,/package/' && seen.research && seen.counts[0] === seen.counts[1] && seen.counts[2] === seen.counts[3] && seen.counts[4] === '' && seen.wide <= 0, `the overview's rows in the owner's order, no slash before a name (${seen.rows}; the owner, 21 Nov: "For the doors - remove slash"); research kept in the page, not shown, the articles being a part of the home, whose head has the way to all of them (22 Nov: "Then it would disappear from the links"); its figure a tag as a part's head has, the dark's ink its ground, a category's count a soft tag ("the same style of badges next to the titles ... current menu badge with numbers can be next to the categories"), the library's ways listed in its row (${seen.ways}), its version by its name (${seen.version}); a row one way on, the link at its right, its name no link; a category's count right after its name, the catalogue's and the shelves' own (${seen.numbered.join('; ')}); the marks of what a part goes with a column of their own before its link, from the fourth column's left edge, on the line's first line (${seen.marks}); a line on each, two lines at the most (${seen.lines}); the editor's ways ${seen.editor}; its counts the parts' own (${seen.counts.join(' ')})`)
      // Narrower than the four columns hold a line in two lines, still rows (the owner, 20 Nov: "Small screens should not
      // become tall - keep description 2nd col - keep menu items more like rows. Links can become inline"): the line
      // beside the name, in the second column, two lines at the most; what the row holds under it, run on, a comma
      // between two; the marks a column, the way on at the row's right end, its arrow alone under 900 px; on a phone no
      // marks and no arrow, the row whole the way on; nothing wider than the window
      { const small = []
        for (const [width, height, phone] of [[1280, 800], [1024, 768], [768, 1024], [390, 844, true], [360, 800, true]]) {
          const ctx = await browser.newContext({ viewport: { width, height }, ...(phone ? { isMobile: true, hasTouch: true } : {}) }), p = await ctx.newPage()
          await p.goto(base + '/'), await p.waitForFunction(() => document.fonts.status === 'loaded' && document.querySelector('#over .shelf')?.checkVisibility(), null, { timeout: 10000 }).catch(() => {})
          const m = await p.evaluate(() => { const rows = [...document.querySelectorAll('#over .shelf')].filter(r => r.checkVisibility()), box = e => e.getBoundingClientRect(), lh = e => parseFloat(getComputedStyle(e).lineHeight), q = (r, s) => r.querySelector(':scope > ' + s)
            return { beside: rows.every(r => box(q(r, '.line')).left >= box(q(r, '.words')).right && box(q(r, '.line')).top < box(q(r, '.words')).bottom), edge: new Set(rows.map(r => Math.round(box(q(r, '.line')).left))).size, lines: Math.max(...rows.map(r => Math.round(box(q(r, '.line')).height / lh(q(r, '.line'))))), under: rows.every(r => box(q(r, '.some')).top >= box(q(r, '.line')).bottom - 1 && Math.abs(box(q(r, '.some')).left - box(q(r, '.line')).left) < 1), run: Math.max(...rows.map(r => Math.round(box(q(r, '.some')).height / lh(q(r, '.some'))))), commas: rows.map(r => [...r.querySelectorAll('.some li')].filter(li => getComputedStyle(li, '::after').content.includes(',')).length).join(), marks: rows.filter(r => q(r, '.with')?.checkVisibility()).length, markEdge: new Set(rows.filter(r => q(r, '.with')?.checkVisibility()).map(r => Math.round(box(q(r, '.with')).left))).size, label: rows.every(r => box(q(r, '.all span')).width > 2), arrow: rows.every(r => q(r, '.all .i').checkVisibility()), whole: rows.every(r => { const a = getComputedStyle(q(r, '.all'), '::after'); return a.position === 'absolute' && parseFloat(a.width) >= box(r).width - 1 }), tall: Math.max(...rows.map(r => Math.round(box(r).height))), wide: document.documentElement.scrollWidth - innerWidth } })
          small.push({ width, phone, ...m }); await ctx.close() }
        const amiss = small.flatMap(m => [['beside', m.beside], ['edge', m.edge === 1], ['lines', m.lines <= 2], ['under', m.under], ['run', m.run <= (m.width < 390 ? 3 : 2)], ['commas', m.commas === '2,4,2,3,5'], ['marks', m.phone ? m.marks === 0 : m.marks === 5 && m.markEdge === 1], ['label', !m.label], ['arrow', m.arrow === !m.phone], ['whole', m.whole], ['tall', m.tall <= 165], ['wide', m.wide <= 0]].filter(([, ok]) => !ok).map(([k]) => `${m.width}: ${k}`))
        check(!amiss.length, `${amiss.length ? `(not: ${amiss.join(', ')}) ` : ''}the overview on smaller screens still rows: the line beside the name on one edge, two lines at the most (${small.map(m => `${m.width}: ${m.lines}`).join(', ')}), what a row holds run on under it in two lines at the most (three at 360 px, the packages' six), the marks a column, the way on its arrow alone; on a phone no marks, no arrow, the row whole the way on; a row ${Math.max(...small.map(m => m.tall))} px at the tallest`) }
      // The home in the black prototype's order (the owner, 20 Nov: "I find index3 content order meaningful. Let's try it
      // for us"), on the dark: its numbers over the overview, the downloads all the packages' in the trust file's month,
      // in millions, the three most downloaded and the rest in its tooltip; a few of the tools, eight devices, each
      // the way to its tool; the editor, embedded with its script; the articles, about and the questions on the same
      // dark; the acknowledgements kept in the foot, not shown (about's page's)
      { const trust = await (await fetch(base + '/package/trust.json')).json(), counts = Object.values(trust.packages).map(r => r.downloads?.count).filter(Number.isFinite), sum = counts.reduce((a, b) => a + b, 0)
        const made = await plain.evaluate(() => { const text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? '', n = document.querySelector('#numbers [data-downloaded]'), ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(i); const k = getComputedStyle(i).color; i.remove(); return k }
          const parts = [...document.querySelectorAll('.sheet > .part')].filter(p => p.checkVisibility())
          return { figure: text(n.querySelector('b')), says: text(n.querySelector('span')), tip: (n.title || n.dataset.popoffTitle || '').split('\n'), all: [...document.querySelectorAll('#numbers li b')].map(text).join(), aged: [document.querySelector('#numbers [data-since]')?.dataset.since, text(document.querySelector('#numbers [data-since] b')), text(document.querySelector('#numbers [data-stars] b')), text(document.querySelector('#numbers [data-n="decoders"]')), text(document.querySelector('#slogan [data-n="decoders"]')), document.querySelector('#numbers [data-n="decoders"]')?.closest('a').getAttribute('href')], rule: (k => [k.content !== 'none', k.height, Math.round(parseFloat(k.left) - document.querySelector('#uses .cases').getBoundingClientRect().left + document.querySelector('.sheet').getBoundingClientRect().left), Math.round(document.querySelector('#uses').getBoundingClientRect().top - document.querySelector('.sheet').getBoundingClientRect().top)].join())(getComputedStyle(document.querySelector('.sheet'), '::after')), first: [...document.querySelectorAll('.sheet > .part')].find(p => p.checkVisibility())?.id,
            after: [...document.querySelectorAll('.sheet > .part')].filter(p => p.checkVisibility()).map(p => p.id).join(), gap: Math.round(document.querySelector('#numbers ul').getBoundingClientRect().top - document.querySelector('#over .shelf:last-child').getBoundingClientRect().bottom), ruled: getComputedStyle(document.querySelector('#numbers ul')).boxShadow.includes('inset') ? '1px' : 'none', gone: !document.querySelector('#featured'),
            dark: parts.filter(p => p.id !== 'faq').every(p => getComputedStyle(p).getPropertyValue('--leaf').trim() === getComputedStyle(document.documentElement).getPropertyValue('--dark').trim()) && getComputedStyle(document.querySelector('.sheet')).backgroundColor === ink('var(--dark)') && getComputedStyle(document.querySelector('.sheet'), '::before').display === 'none', words: ink('var(--on-dark)') === getComputedStyle(document.querySelector('#lab h3')).color,
            grounds: ['lab', 'faq'].map(id => { const p = document.getElementById(id), k = getComputedStyle(p), root = getComputedStyle(document.documentElement); return [k.getPropertyValue('--leaf').trim() === root.getPropertyValue('--leaf').trim() ? 'light' : k.getPropertyValue('--leaf').trim() === root.getPropertyValue('--dark').trim() ? 'dark' : '?', k.backgroundColor === ink(root.getPropertyValue('--leaf')) ? 'light' : 'none', /gradient/.test(k.backgroundImage) ? 'dots' : 'plain', p.dataset.variants, getComputedStyle(p.querySelector(id === 'lab' ? 'h3' : 'summary')).color === ink(id === 'lab' ? 'var(--on-dark)' : root.getPropertyValue('--on-leaf')), getComputedStyle(p.querySelector('.head'), '::before').backgroundColor === ink('var(--dark)')].join() }),
            thanks: document.querySelector('.foot .thanks')?.checkVisibility(), wide: document.documentElement.scrollWidth - innerWidth } })
        check(made.figure === `${(sum / 1e6).toFixed(1)}M` && made.says === `npm downloads a month, ${counts.length} packages` && made.tip.length === 2 && /^[\w@/-]+ \d+\.\dM, [\w@/-]+ \d+\.\dM, [\w@/-]+ \d+\.\dM$/.test(made.tip[0]) && made.tip[1].startsWith(`${counts.length - 3} more packages `) && made.all.split(',').length === 7, `the numbers (${made.all}): the downloads every package's in the trust file's month, ${sum} of ${counts.length}, in millions (${made.figure}), its tooltip the three most downloaded and the rest (${made.tip.join(' / ')})`)
        // (the owner, 21 Nov: "Stats - 10 years is good, 2.5k stars - maybe, if live-updated, 24 formats - yes, with the link
        // to decode": the years counted from the day GitHub gives the organisation, the stars its public repositories'
        // added, both the trust file's as the build wrote them, the stars asked of GitHub again by the page; the formats the
        // catalogue's decoders, as the opening's card counts them)
        { const { years, starred } = await import('./trust.mjs'), org = JSON.parse(readFileSync(new URL('../package/trust.json', import.meta.url), 'utf8')).org, written = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
          const [since, aged, stars, formats, card, to] = made.aged
          check(org && since === org.since && +aged === years(org.since) && written.includes(`data-stars title="${org.stars.toLocaleString('en-US')} stars over ${org.repos} repositories`) && written.includes(`<b>${starred(org.stars)}</b><span>GitHub stars`) && /^\d+(\.\dk)?$/.test(stars) && formats === card && to === '/package/decode/', `the numbers that age: ${aged} years since ${since}, GitHub's day for the organisation; ${starred(org?.stars ?? 0)} stars over ${org?.repos} repositories as the trust file has them (${org?.date}), ${stars} as the page says now; ${formats} formats decoded, the catalogue's, to decode's dossier`) }
        check(made.rule === 'true,1px,0,48' && made.first === 'uses', `a rule under the opening before any content (the owner, 20 Nov: "a divider after the hero widget, only then content"), the content's width, 1 px; the sheet's first part, the library's cases, 48 px under it (${made.rule})`)
        check(made.after === 'uses,over,numbers,about,lab,faq' && made.gap === 0 && made.ruled === '1px' && made.gone, `after the overview the numbers, then about's features, then the questions (the owner, 21 Nov: "after menu should follow stats, then about features, then faq"): ${made.after}; the numbers right under the last row, a rule over them as over each row; no part of the tools' eight ("Browser tools block - remove it"), the editor's part and the articles kept in the page, not shown`)
        check(made.dark && made.words && made.thanks === false && made.wide <= 0, 'the home on the dark: the sheet\'s tokens the dark\'s on every part in sight but the questions, no dots, its words the dark\'s ink; the acknowledgements kept in the foot, not shown')
        // (the owner, 22 Nov: "Articles block can be enabled after about block - let's try light vs dark variants", "FAQ
        // block also tbh it feels like the white content version looked better": the articles after about, on the dark as
        // written, the questions on the light as written, each on a key that turns it; a part on the light keeps the
        // sheet's own tokens, its ground the light with the dots, its head a band of the dark)
        check(made.grounds.join(' ') === 'dark,none,plain,dark light,true,true light,light,dots,light dark,true,true', `the articles on the dark as written, the questions on the light, its words in the light's ink over the light with its dots, its head a band of the dark; each on its key (${made.grounds.join(' | ')})`)
        { const { page: turned, context: other } = await open('/?lab=light&faq=dark')
          await turned.waitForFunction(() => document.querySelector('#lab')?.dataset.variant === 'light' && document.querySelector('#faq')?.dataset.variant === 'dark', null, { timeout: 10000 }).catch(() => {})
          const now = await turned.evaluate(() => { const root = getComputedStyle(document.documentElement), tone = id => { const v = getComputedStyle(document.getElementById(id)).getPropertyValue('--leaf').trim(); return v === root.getPropertyValue('--leaf').trim() ? 'light' : v === root.getPropertyValue('--dark').trim() ? 'dark' : '?' }
            return { lab: tone('lab'), faq: tone('faq'), keys: [...document.querySelectorAll('.pick')].map(k => `${k.getAttribute('aria-label')} ${[...k.querySelectorAll('button')].find(b => b.ariaPressed === 'true')?.value}`).join('; '), missing: performance.getEntriesByType('resource').filter(e => /\/home\/variants\/(lab|faq)-/.test(e.name)).length } })
          await other.close()
          check(now.lab === 'light' && now.faq === 'dark' && /Lab: its variants light/.test(now.keys) && /Faq: its variants dark/.test(now.keys) && now.missing === 0, `turned on their keys (?lab=light&faq=dark): the articles on the light, the questions on the dark (${now.keys}); a ground asks for no stylesheet of its own`) } }
      // The cases, four forms on their key (the fourth, the sentence beside the title, below): the dark as written, the light (the owner, 22 Nov: "adding a variant \"light\"
      // for the \"repair a recording\" in dark mode"), and in the opening (the same day: "the \"Prepare a podcast take\"
      // etc switch can actually be part of the main page ... fit so that the hero ends with the bottom tabs switching
      // the example ... the wavearea (too tall now on desktops), secondary description of example (like matchering etc -
      // this can go in (i) icon tooltip)"): on a desktop the first screen ends on the cases' names, the editor lower by
      // as much, a case's second lines said in the tooltip of a sign after its name
      { const { page: lit, context: one } = await open('/?uses=light')
        await lit.waitForFunction(() => document.querySelector('#uses')?.dataset.variant === 'light', null, { timeout: 10000 }).catch(() => {})
        const light = await lit.evaluate(() => { const u = document.querySelector('#uses'), root = getComputedStyle(document.documentElement), k = getComputedStyle(u); return { leaf: k.getPropertyValue('--leaf').trim() === root.getPropertyValue('--leaf').trim(), ground: k.backgroundColor, dots: k.backgroundImage, room: parseFloat(k.paddingTop), ink: getComputedStyle(u.querySelector('.scene h3')).color } })
        await one.close()
        check(light.leaf && light.dots === 'none' && light.room >= 32 && light.ground !== 'rgba(0, 0, 0, 0)', `the cases on the light (?uses=light): the sheet's ground filled, no dot under their words, a step of room over their first line (${light.ground}, ${light.room} px)`)
        const { page: fit, context: two } = await open('/?uses=hero')
        await fit.waitForFunction(() => document.querySelector('#uses')?.dataset.variant === 'hero' && [...document.styleSheets].some(s => /uses-hero/.test(s.href ?? '')) && document.querySelector('#uses .info'), null, { timeout: 10000 }).catch(() => {})
        await fit.waitForTimeout(600)
        const within = await fit.evaluate(() => { const r = e => e.getBoundingClientRect(), u = document.querySelector('#uses'), seen = [...u.querySelectorAll('.scene .what')].find(e => e.checkVisibility()), info = seen.querySelector('.info')
          return { foot: Math.round(r(u.querySelector('.cases')).bottom - innerHeight), editor: Math.round(r(document.querySelector('#sound')).height), lines: [seen.querySelector('.like'), seen.querySelector('.heard')].map(e => e.checkVisibility()).join(), sign: !!info?.checkVisibility() && r(info).left >= r(seen.querySelector('h3')).left, tip: info?.title || info?.dataset.popoffTitle || '', said: [seen.querySelector('.like'), seen.querySelector('.heard')].map(e => e.textContent.trim().replace(/\s+/g, ' ')).join('\n'), rule: getComputedStyle(document.querySelector('.sheet.night'), '::after').content, wide: document.documentElement.scrollWidth - innerWidth } })
        // (where the opening's words stand in this form: the next form moves one of them and none of the rest)
        const words = page => page.evaluate(() => { const r = e => e.getBoundingClientRect(), lead = document.querySelector('.lead'), word = lead.querySelector('a'), w = r(word)
          // a baseline: the foot of an empty inline box at a line's end
          const base = e => { const m = Object.assign(document.createElement('span'), { style: 'display:inline-block;width:0;height:0' }); e.append(m); const y = r(m).bottom; m.remove(); return y }
          const range = document.createRange(); range.selectNodeContents(lead)
          const ink = [...range.getClientRects()].filter(b => b.width > 1)
          return { title: r(document.querySelector('#title .t')).top, titleBase: base(document.querySelector('#title .t')), leadBase: base(lead), leadLeft: Math.min(...ink.map(b => b.left)), leadRight: Math.max(...ink.map(b => b.right)), lines: new Set(ink.map(b => Math.round(b.top))).size, titleRight: r(document.querySelector('#title .t')).right, menu: r(document.querySelector('.site-top nav')).left, note: r(document.querySelector('.hero .more')).bottom, editor: r(document.querySelector('#sound')).height, foot: Math.round(r(document.querySelector('#uses .cases')).bottom - innerHeight), reached: document.elementFromPoint(w.left + w.width / 2, w.top + w.height / 2) === word } })
        const under = await words(fit)
        await two.close()
        check(Math.abs(within.foot) <= 1 && within.editor >= 320 && within.lines === 'false,false' && within.sign && within.tip === within.said && within.rule === 'none' && within.wide <= 0, `the cases in the opening (?uses=hero), 1440 by 900: the first screen ends on their names (${within.foot} px off the window's foot), the editor lower by as much (${within.editor} px), no rule between; a case's second lines not in sight, said in the tooltip of the sign after its name (${within.tip.replace('\n', ' / ')})`)
        // The sentence beside the title, a trial on the same key (the owner, 22 Nov: "possibly the title slogan \"decode,
        // analysis etc\" - can go next to the title (can try that variant)"): from a 1440 px window the sentence on the
        // title's line, its last line on the title's baseline, clear of the menu, its words under the pointer though it
        // stands in the header's band; the title, the note, the editor and the cases where the hero form has them (the
        // note still says where the words end: nothing is freed). Narrower, the hero form as it is
        const beside = async viewport => { const { page: b, context } = await open('/?uses=hero-beside', viewport)
          await b.waitForFunction(() => document.querySelector('#uses')?.dataset.variant === 'hero-beside' && [...document.styleSheets].some(s => /uses-hero-beside/.test(s.href ?? '')) && document.querySelector('#uses .info'), null, { timeout: 10000 }).catch(() => {})
          await b.waitForTimeout(600)
          const at = await words(b)
          await context.close()
          return at }
        const side = await beside(), narrow = await beside({ width: 1280, height: 720 })
        const near = (a, b, by = 1) => Math.abs(a - b) <= by
        check(under.leadBase > under.titleBase + 40 && near(side.leadBase, side.titleBase, .5) && side.lines === 2 && side.leadLeft > side.titleRight + 24 && side.menu - side.leadRight >= 48 && side.reached
          && near(side.title, under.title, .5) && near(side.note, under.note) && near(side.editor, under.editor) && Math.abs(side.foot) <= 1,
          `the sentence beside the title (?uses=hero-beside), 1440 by 900: its last line on the title's baseline (${side.leadBase.toFixed(1)}, ${side.titleBase.toFixed(1)}; under the title ${(under.leadBase - under.titleBase).toFixed(0)} px lower), ${(side.leadLeft - side.titleRight).toFixed(0)} px after the title and ${(side.menu - side.leadRight).toFixed(0)} px before the menu, its words under the pointer; the title, the note (${(side.note - under.note).toFixed(1)} px), the editor (${side.editor.toFixed(0)} px, ${under.editor.toFixed(0)}) and the cases' foot as the hero form has them`)
        check(narrow.leadBase > narrow.titleBase + 40 && narrow.leadLeft < narrow.titleRight && narrow.reached, `narrower than 1440 px (1280 by 720) the sentence under the title, the hero form as it is (${(narrow.leadBase - narrow.titleBase).toFixed(0)} px under the title's baseline)`) }
      // The library at work (#uses; the owner, 21 Nov, of the prototype at .work/home/index4/: "no Library header, just
      // cases right away", "these cases must be the MOST impressive cases", "JS, Terminal, and Agents tab - can have a
      // little icon in front", "index4 slider with labels kind of makes more sense", "there should not be \"more\"
      // button"; then "the demo block should not have outline - I would keep it plain over the background. I liked the
      // division half-half for the description and the code example", "Current case tab should not have dotted active
      // line - I think regular line would be better"): no head; four cases, one in sight, half and half, what it does
      // and its code, plain on the page's ground, no panel, no outline; three ways it is said, each with its sign; a
      // case's name pressed, that case, the names standing still whatever case and way is in sight; the one in sight a
      // plain line on the rule; no pager, no way on. Each case's "like" line names only what audio's README marks that
      // call the equal of (its ≡), the last what repl/kind.js says
      { const read = () => plain.evaluate(() => { const u = document.querySelector('#uses'), r = e => e.getBoundingClientRect(), text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? '', seen = [...u.querySelectorAll('.scene')].filter(sc => sc.querySelector('.what').checkVisibility())
          const pane = seen.flatMap(sc => [...sc.querySelectorAll('.how > *')].filter(e => e.checkVisibility())), mark = getComputedStyle(u.querySelector('.cases input:checked + label'), '::before'), bare = e => { const k = getComputedStyle(e); return k.backgroundColor === 'rgba(0, 0, 0, 0)' && k.outlineStyle === 'none' && parseFloat(k.borderTopWidth) === 0 && k.boxShadow === 'none' }
          return { head: !!u.querySelector('.head, .pager, a.all, audio-repl') || !u.querySelector('h2.vh'), cases: [...u.querySelectorAll('.cases > label')].map(text), scenes: [...u.querySelectorAll('.scene h3')].map(text), seen: seen.map(sc => text(sc.querySelector('h3'))).join('|'), half: seen.map(sc => [Math.round(r(sc.querySelector('.what')).width), Math.round(r(sc.querySelector('.how')).width), r(sc.querySelector('.how')).left > r(sc.querySelector('.what')).right].join()).join(), tabs: [...u.querySelectorAll('.lang label')].map(l => `${text(l)}${l.querySelector('svg use')?.getAttribute('href') ?? ''}`).join(), chosen: text(u.querySelector('.lang input:checked + label')),
            pane: pane.map(e => `${e.localName}.${e.className}`).join(), first: pane.map(e => (e.code ?? e.value ?? e.textContent).split('\n')[0]).join(), code: [...u.querySelectorAll('audio-code')].map(e => [e.hasAttribute('data-drawn'), e.hasAttribute('data-live'), !!e.querySelector(':scope > pre')].join()).join(' '), loaded: performance.getEntriesByType('resource').filter(e => /codemirror/.test(e.name)).length, plain: pane.every(bare) && bare(u.querySelector('.lang')) && seen.every(sc => bare(sc.querySelector('.how'))), names: Math.round(r(u.querySelector('.cases')).top + scrollY),
            mark: [mark.content !== 'none', mark.height, mark.backgroundImage === 'none', Math.round(parseFloat(mark.width) - r(u.querySelector('.cases input:checked + label')).width)].join(), like: [...u.querySelectorAll('.scene')].map(sc => [sc.dataset.case, sc.querySelector('.like').dataset.op ?? '', text(sc.querySelector('.like')).replace(/^Like /, '').split('. ')[0]]) } })
        const rest = await read(), stood = []
        for (const way of ['js', 'sh', 'ai']) { await plain.locator(`#uses label[for="lang-${way}"]`).click(); for (const c of ['podcast', 'repair', 'master', 'key', 'deslop']) { await plain.locator(`#uses .cases > label[for="case-${c}"]`).click(); stood.push((await read()).names) } }
        await plain.locator('#uses .cases > label[for="case-master"]').click()
        const agent = await read()
        await plain.locator('#uses label[for="lang-sh"]').click()
        const term = await read()
        await plain.locator('#uses label[for="lang-js"]').click()
        const third = await read()
        const readme = existsSync(join(AUDIO, 'README.md')) ? readFileSync(join(AUDIO, 'README.md'), 'utf8') : null, kinds = existsSync(join(AUDIO, 'repl/kind.js')) ? readFileSync(join(AUDIO, 'repl/kind.js'), 'utf8') : null
        if (!readme || !kinds) console.log(`  skip the cases' like lines against audio's README: no checkout at ${AUDIO}`)
        const unlike = !readme || !kinds ? [] : rest.like.filter(([, op, names]) => { const equal = op ? readme.split('\n').find(l => l.startsWith(`| \`.${op}(`))?.match(/<sub>≡ ([^<]*)<\/sub>/)?.[1].replaceAll('`', '') ?? '' : kinds; return !names.split(', ').every(n => equal.includes(n)) }).map(l => l[0])
        const [left, right, beside] = rest.half.split(',')
        check(!rest.head && rest.cases.length === 5 && rest.cases.join() === 'Prepare a podcast take,Repair a recording,Master to a reference,Slow down, change key,Remaster a generated track' && rest.cases.join() === rest.scenes.join() && rest.seen === rest.cases[0] && beside === 'true' && Math.abs(left - right) <= 1 && rest.tabs === 'JavaScript#p-js,Terminal#p-cli,Agents#p-agent' && rest.chosen === 'JavaScript' && rest.pane === 'audio-code.js' && rest.first === "import audio from 'audio'" && rest.code === Array(5).fill('true,false,true').join(' ') && rest.loaded === 0 && rest.plain && rest.mark === 'true,2px,true,0', `the library's cases right under the opening's rule, no head, no pager, no way on: ${rest.cases.length} (${rest.cases.join(', ')}), the first in sight, half and half (${left} and ${right} px), plain on the page's ground, no panel and no outline; the three ways it is said each with its sign (${rest.tabs}); the script the editor's own code block alone, audio's <audio-code>, drawn with no CodeMirror asked for till it is reached for, its <pre> kept for where no script runs; the case in sight a plain line on the rule, as wide as its name (${rest.mark})`)
        check(third.seen === rest.cases[2] && term.pane === 'pre.sh' && term.first === '$ npx audio c64-adventure-theme.mp3 master battle-loop.mp3 save master.wav' && agent.pane === 'pre.ai' && agent.first === '$ npx add-mcp "npx -y audio --mcp"' && agent.seen === third.seen && [0, 5, 10].every(k => new Set(stood.slice(k, k + 5)).size === 1), `a case's name pressed, that case (${third.seen}); as a terminal's lines (${term.first}) and as a request to an agent; the names under it standing still from case to case, whichever way it is said (${[0, 5, 10].map(k => stood[k]).join(', ')} px down the page as a script, a terminal's lines, a request)`)
        check(!unlike.length && rest.like.every(l => l[2]), `each case's like line names what audio's README marks its call the equal of, the last what repl/kind.js says${unlike.length ? ` (not: ${unlike.join(', ')})` : ''}: ${rest.like.map(l => `${l[0]}: ${l[2]}`).join('; ')}`)
        // The round after (the owner, 21 Nov: "add a divider like in index 2 at the left of the code, also why did syntax
        // highlight disappear? It must be there. Also I think we may have a chevron for switching examples at the right
        // side. So the syntax is not just highlighter - with SDK (reused in repl and here) it must allow suggesting the
        // ops from ops list, changing opened file, click on download"): a rule down the middle between the halves; the
        // script's words in the page's three inks; a chevron each way at the names' right end; the script a sound's,
        // run here by the editor's engine once it is played or saved, on the recording its commands were run on
        await plain.locator('#uses .cases > label[for="case-podcast"]').click()
        const made = await plain.evaluate(async () => { const u = document.querySelector('#uses .scenes'), r = e => e.getBoundingClientRect(), text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? ''
          const ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); u.append(i); const k = getComputedStyle(i).color; i.remove(); return k }
          const rule = getComputedStyle(u, '::before'), what = u.querySelector('[data-case="podcast"] .what'), how = u.querySelector('[data-case="podcast"] .how'), lang = u.querySelector('.lang')
          const word = (k, t) => { const e = [...u.querySelectorAll(`[data-case="podcast"] audio-code [data-static] .syntax-${k}`)].find(e => e.textContent === t); return e && getComputedStyle(e).color }
          const hero = document.getElementById('sound'), codes = [...u.querySelectorAll('.scene audio-code')]
          await Promise.all(['audio-repl', 'audio-code'].map(n => customElements.whenDefined(n)))
          // (the editor's sound in: its length said to the page)
          for (const end = performance.now() + 60000; !(hero.duration && !hero.working && hero.code === codes[0].value && hero.saves.join() === 'episode.mp3') && performance.now() < end;) await new Promise(r => setTimeout(r, 100))
          return { rule: [rule.width, rule.backgroundColor === ink('var(--leaf-rule)'), Math.round(parseFloat(rule.height) - (r(how).bottom - r(lang).top))].join(), middle: Math.round(((r(what).right + r(how).left) / 2 - (r(how).left + parseFloat(rule.marginLeft))) * 10) / 10,
            inks: [word('call', 'trim') === ink('var(--leaf-hot)'), word('alias', 'audio') === ink('var(--leaf-hot)'), word('import', 'import') === ink('var(--on-leaf)'), word('string', '/samples/sacred/song-celestial-12.mp3') === ink('var(--on-leaf)'), word('paren', '()') === ink('var(--on-leaf-3)'), word('call-dot', '.') === ink('var(--on-leaf-3)')].join(),
            turn: [...u.querySelectorAll('.cases .turn label')].filter(l => l.checkVisibility()).map(l => l.getAttribute('for')).join(), right: Math.round(r(u.querySelector('.cases')).right - Math.max(...[...u.querySelectorAll('.cases .turn label')].filter(l => l.checkVisibility()).map(l => r(l).right))),
            scripts: codes.map(c => c.value), opened: codes.map(c => [...c.value.matchAll(/audio\('([^']+)'\)/g)].map(m => m[1])), heard: [...u.querySelectorAll('.scene')].map(sc => text(sc.querySelector('.heard'))), named: codes.every(e => e.getAttribute('for') === 'sound') && !u.querySelector('audio-sound, audio-play, audio-time, audio-save, audio-open, .deck'),
            hero: { written: hero.querySelector('pre')?.textContent.trim(), code: hero.code, opens: hero.opens.join(), saves: hero.saves.join(), duration: hero.duration, error: hero.error },
            asked: performance.getEntriesByType('resource').filter(e => /\/repl\/(engine|dist\/worker)\.js|\/samples\/.*\.mp3/.test(e.name)).length } })
        const listed = JSON.parse(readFileSync(new URL('../samples/index.json', import.meta.url), 'utf8')).map(x => `/samples/${x.file}`)
        check(made.rule === '1px,true,0' && Math.abs(made.middle) <= .5 && made.inks === 'true,true,true,true,true,true', `left of the code a rule down the middle of the page, from the ways' top to the case's foot (${made.rule}; ${made.middle} px off the middle between the halves); the script's words in the page's three inks: what is called in the cyan, what parts them in the third ink, the rest the page's (${made.inks})`)
        check(made.turn === 'case-deslop,case-repair' && made.right === 0, `at the names' right end a chevron each way, the case before and the next (${made.turn})`)
        // The cases and the opening's editor, one sound (the owner, 21 Nov: "the 'repair a recording' thing - I think that
        // it must be linked with the hero example - hero should open the recording with one operation applied ... the
        // code reflects what's there in the hero example, - adding code ops adds them in the hero and vice-versa. Next,
        // we can switch the example to next one"): the editor opens on the first case's script; each case's script opens
        // a recording of samples/ by its address, credited under the case's words; its code names the editor, and nothing
        // plays under it ("since we bind code to the hero now, we don't need separate code playback"): the page runs no
        // engine of its own
        check(made.scripts.length === 5 && made.hero.written === made.scripts[0] && made.hero.code === made.scripts[0] && made.hero.opens === made.opened[0].join() && made.hero.saves === 'episode.mp3' && made.hero.duration > 15 && made.hero.duration < 20 && !made.hero.error, `the opening's editor opens on the first case's script, the cheap one (the owner, 22 Nov: "maybe we can start with some other cheaper example? Like trim, normalize"): the recording trimmed and normalized (${made.hero.opens}, ${made.hero.duration.toFixed(2)} s of its 20; ${made.hero.error || 'no error'}), as the page writes it in both`)
        check(made.opened.every(files => files.length && files.every(f => listed.includes(f))) && made.heard.every(h => /[Pp]ublic domain|CC0|CC BY-SA 3\.0/.test(h)) && made.named && made.asked === 0, `each case's script opens a recording of samples/ by its address (${made.opened.map(f => f.map(x => x.split('/').pop()).join(' + ')).join('; ')}), credited under the case's words; its code names the editor, its sound, and nothing plays under it; the page asks for no engine and no recording of its own`)
        await plain.locator('#uses .cases .turn label[data-of="podcast"][for="case-repair"]').click()
        const next = await read()
        await plain.locator('#uses .cases .turn label[data-of="repair"][for="case-podcast"]').click(); await plain.locator('#uses .cases .turn label[data-of="podcast"][for="case-deslop"]').click()
        const last = await read()
        check(next.seen === rest.cases[1] && last.seen === rest.cases[4], `the chevrons turn the cases: on to ${next.seen}, back past the first to ${last.seen}`)
        // a case chosen, its script the editor's; the code typed in, the editor's; an edit made in the editor, the code's
        const hero = plain.locator('#sound'), heard = () => hero.evaluate(e => ({ code: e.code, duration: e.duration, working: e.working, playing: e.playing, time: e.time, saves: e.saves.join(), error: e.error }))
        const till = async (ok, ms = 60000) => { for (const end = Date.now() + ms; ;) { const now = await heard(); if (ok(now) || Date.now() > end) return now; await plain.waitForTimeout(100) } }
        // the last case, a generated track remastered: deslop() runs in the editor, the track as long as it came
        // (the element says the script it was given at once, its sound's length and what it saves once the frame has them)
        const slop = await till(now => /two-planets/.test(now.code) && /deslop\(\)/.test(now.code) && now.saves === 'remaster.wav' && Math.abs(now.duration - 15.96) < .05 && !now.working)
        check(/two-planets/.test(slop.code) && Math.abs(slop.duration - 15.96) < .05 && slop.saves === 'remaster.wav' && !slop.error, `the last case, a generated track remastered: deslop() runs in the editor (${slop.duration.toFixed(2)} s, to save as ${slop.saves}; ${slop.error || 'no error'})`)
        await plain.locator('#uses .cases > label[for="case-key"]').click()
        const keyed = await till(now => /prelude-in-c/.test(now.code) && now.duration > 0 && !now.working)
        const code = plain.locator('#uses [data-case="key"] audio-code')
        await code.evaluate(c => { c.value = c.value.replace(".pitch(-3)", ".pitch(-3)\n  .fade(1)"); c.dispatchEvent(new Event('input', { bubbles: true })) })
        const typed = await till(now => /fade\(1\)/.test(now.code))
        await hero.evaluate(e => e.edit('reverse'))
        await plain.waitForFunction(() => /reverse/.test(document.querySelector('#uses [data-case="key"] audio-code').value), null, { timeout: 30000 }).catch(() => {})
        const mirrored = await code.evaluate(c => c.value.split('\n').slice(2).map(l => l.trim()).join(' '))
        await plain.locator('#uses .cases > label[for="case-podcast"]').click()
        const voice = await till(now => /song-celestial/.test(now.code) && now.duration > 15 && now.duration < 20 && !now.working)
        check(/prelude-in-c/.test(keyed.code) && /song-celestial/.test(voice.code) && voice.duration > 15 && voice.duration < 20 && !voice.error, `a case chosen, its script is the editor's: the prelude, then the podcast take, trimmed to ${voice.duration.toFixed(2)} s of the recording's 20 (${voice.error || 'no error'})`)
        check(/fade\(1\)/.test(typed.code) && mirrored === "await audio('/samples/music/classical/prelude-in-c.mp3') .stretch(1.25) .pitch(-3) .fade(1) .reverse() .save('practice.mp3')", `what is typed in the code is the editor's; an edit made in the editor is written in the code, before its save: ${mirrored}`)
        check(voice.code === made.scripts[0], 'back at the first case, its own script again')
        const arrows = await plain.evaluate(() => [...document.querySelectorAll('#over .all')].filter(a => a.closest('.shelf').checkVisibility()).every(a => a.querySelector('span').getBoundingClientRect().width <= 1 && a.querySelector('.i').checkVisibility()))
        check(arrows, 'the overview\'s rows end in an arrow alone') }
      check(seen.key.length === 17 && seen.key.includes('modules false /?show=modules#modules') && seen.key.includes('faq true /?hide=faq') && seen.key.includes('overview true /?hide=overview'), `the blocks' key: a link a block, the ones in sight pressed, each the address with that block the other way (${seen.key.length})`)
      await plain.goto(base + '/?show=modules&hide=faq#modules'); await plain.waitForFunction(() => document.querySelector('.blocks'), null, { timeout: 10000 }).catch(() => {})
      const asked = await plain.evaluate(() => ({ modules: document.querySelector('#modules').checkVisibility(), faq: document.querySelector('#faq').checkVisibility(), back: [...document.querySelectorAll('.blocks a')].filter(a => /^(modules|faq)$/.test(a.textContent)).map(a => a.getAttribute('href')).join(' ') }))
      check(asked.modules && !asked.faq && asked.back === '/?hide=faq /?show=modules#faq', `a block asked for in the address shown, one asked away gone; the key's links lead back (${asked.back})`)
      check(!errs.length, 'the home as written: no page errors' + (errs.length ? ': ' + errs.join('; ') : ''))
      await context.close() }
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''))
    check(!missing.length, 'nothing missing' + (missing.length ? ': ' + missing.join(' ') : ''))
    await context.close()
  }
  console.log('/', 'where motion is reduced')
  {
    // a link's stripe stands: heavy at its left, lighter tick by tick to its right, the same a moment later
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), page = await context.newPage()
    await page.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
    const link = page.locator('.site-bar nav a[href="/package/"]'), widths = () => link.evaluate(a => [...a.querySelectorAll('.ticks i')].map(i => i.getBoundingClientRect().width))
    await link.hover()
    const stood = [await widths(), await page.waitForTimeout(400).then(widths)]
    check(stood[0].length > 5 && stood[0].every((w, i) => !i || w < stood[0][i - 1]) && stood[0].every((w, i) => w === stood[1][i]), `a link's stripe stands, heavy at its left, light at its right (${stood[0].map(w => w.toFixed(1)).join(' ')})`)
    // the tools' pictures stand, pointed at too: with motion reduced, no device moves, each pointed at in turn
    let ran = 0
    for (const a of await page.locator('#tools .tiles a').all()) { await a.hover(), await page.waitForTimeout(40); ran += await page.evaluate(() => document.getAnimations().filter(m => m.animationName && m.effect?.target?.closest?.('.utils')).length) }
    check(ran === 0, `the tools' pictures stand, each pointed at too (${ran} running)`)
    // a fold's sign turns at once
    const turn = await page.$eval('#faq .sign', s => getComputedStyle(s, '::after').transitionDuration)
    check(turn === '0s', `a fold's sign turns at once (${turn})`)
    // a way down the page taken at once, the note's to the runtimes: there in the next frames, none on the way
    await page.evaluate(() => scrollTo(0, 0)), await page.mouse.move(0, 0)
    await page.click('#slogan .more a[href="#faq-ffmpeg"]')
    const jumped = await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done([Math.round(document.querySelector('#faq-ffmpeg').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#faq-ffmpeg')).scrollMarginTop)), getComputedStyle(document.documentElement).scrollBehavior])))))
    check(Math.abs(jumped[0]) <= 2 && jumped[1] === 'auto', `a way down the page taken at once (${jumped.join(', ')})`)
    // a question of the FAQ opened and shut at once: its whole room the next frame, none the next
    const room = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => { const d = document.querySelector('#faq details'); done([d.open, Math.round(d.getBoundingClientRect().height)]) })))
    await page.evaluate(() => document.querySelector('#faq').scrollIntoView())
    const shutRoom = await room()
    await page.locator('#faq summary').first().click()
    const openRoom = await room()
    await page.locator('#faq summary').first().click()
    const shutAgain = await room()
    check(!shutRoom[0] && openRoom[0] && openRoom[1] > shutRoom[1] + 40 && !shutAgain[0] && shutAgain[1] === shutRoom[1] && !await page.evaluate(() => document.getAnimations().some(a => a.effect?.getKeyframes().some(k => 'height' in k))), `a question of the FAQ opened at once (${shutRoom[1]} px to ${openRoom[1]} the next frame) and shut at once, nothing animated`)
    await context.close()
  }
  console.log('/util/', 'a page\'s links\' stripes')
  {
    // the stripes a page's links have, on the utilities' index (the home has them in its menu alone)
    const { page, context } = await open('/util/loudness/')
    await page.waitForLoadState('networkidle')
    const row = at => at.evaluate(a => { const t = a.querySelector('.ticks'), r = t.getBoundingClientRect(), b = a.getBoundingClientRect(), come = [...t.children].map(i => { const c = parseFloat(getComputedStyle(i).scale); return Number.isNaN(c) ? 1 : c }); return { left: r.left - b.left, right: b.right - r.right, tall: r.height, drop: r.bottom - b.bottom, hidden: 100 * (1 - come.reduce((sum, c) => sum + c, 0) / come.length), clip: getComputedStyle(t).clipPath, running: getComputedStyle(t.firstChild).animationPlayState === 'running' } })
    // a link wider than its label (a shelf's in the rail, its count after it): pointed at anywhere in it, its label's
    // stripe runs, 1 px tall
    const cell = page.locator('.site-rail a').first(), box = await cell.boundingBox()
    await page.mouse.move(box.x + box.width - 3, box.y + box.height / 2), await page.waitForTimeout(700)
    const celled = await row(cell.locator('.ticked'))
    check(celled.hidden === 0 && celled.running && Math.abs(celled.left) < .5 && Math.abs(celled.right) < .5 && celled.tall === 1, 'a link wider than its label: pointed at anywhere in it, the stripe under its label, running, 1 px tall')
    // a label narrower than two ticks: one tick, as wide as it; one of no width at all: one still, never a row of
    // none; one not shown at all: no row
    const short = page.locator('.site-rail a .ticked').nth(1)
    await short.evaluate(l => { l.textContent = 'I' })
    await short.hover(), await page.waitForTimeout(600)
    const lone = await row(short), one = await short.evaluate(l => [l.querySelectorAll('.ticks i').length, l.getBoundingClientRect().width])
    await page.mouse.move(700, 500), await page.waitForTimeout(500)
    // a link the pointer only passes over, let go before its stripe's first tick has begun to come in (its wait slowed,
    // to be let go within it): its row is taken out all the same, none left under it; and let go as its tick is on its
    // way in, the row stays till the tick has thinned back to nothing
    await page.evaluate(() => document.documentElement.style.setProperty('--dur-short', '2s'))
    await short.hover(), await page.waitForTimeout(150)
    const passed = await short.evaluate(l => [l.querySelectorAll('.ticks').length, parseFloat(getComputedStyle(l.querySelector('.ticks i')).scale)])
    await page.mouse.move(700, 500), await page.waitForTimeout(300)
    const cleared = await short.evaluate(l => !l.querySelector('.ticks'))
    await page.evaluate(() => document.documentElement.style.setProperty('--dur-short', '.4s'))
    await short.hover(), await page.waitForTimeout(400)
    await page.mouse.move(700, 500), await page.waitForTimeout(60)
    const partly = await short.evaluate(l => { const i = l.querySelector('.ticks i'); return i ? parseFloat(getComputedStyle(i).scale) : null })
    await page.waitForTimeout(900)
    check(passed.join() === '1,0' && cleared && partly > 0 && partly < 1 && await short.evaluate(l => !l.querySelector('.ticks')), `a link only passed over, let go before its stripe has begun: its row taken out; let go as it comes in (${partly == null ? 'no row' : Math.round(100 * partly) + ' % in'}), the row there till it has thinned to nothing, then out`)
    await page.evaluate(() => document.documentElement.style.removeProperty('--dur-short'))
    const none = await short.evaluate(l => { l.style.fontSize = '0'; l.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); const n = [l.getBoundingClientRect().width, l.querySelectorAll('.ticks i').length]; l.querySelector('.ticks')?.remove(); l.style.fontSize = ''; return n })
    const bare = await cell.evaluate(a => { const l = a.querySelector('.ticked'); l.querySelector('.ticks')?.remove(); l.style.display = 'none'; a.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); const n = l.querySelectorAll('.ticks').length; l.style.display = ''; return n })
    check(one[0] === 1 && one[1] < 12 && Math.abs(lone.left) < .5 && Math.abs(lone.right) < .5 && lone.running && none.join() === '0,1' && bare === 0, `a label ${one[1].toFixed(1)} px wide: one tick, as wide as it; one of no width, one still; one not shown, no row`)
    // a label wrapped onto two lines (set here, in a column too narrow for it): a row under each line, as wide as it,
    // the ticks' places along the label running on from the first line through the second
    await page.evaluate(() => document.querySelector('.site-main').insertAdjacentHTML('afterbegin', '<p id="narrow" style="width: 90px; margin: 0 0 24px; font: 16px/1.5 var(--font-display)"><a class="ticked" href="#narrow">become a sponsor</a></p>'))
    const wrapped = page.locator('#narrow a')
    await wrapped.hover(), await page.waitForTimeout(300)
    const lines = await wrapped.evaluate(a => { const ls = [...a.getClientRects()], rows = [...a.querySelectorAll(':scope > .ticks')]; return { lines: ls.length, rows: rows.map((row, k) => { const r = row.getBoundingClientRect(), l = ls[k]; return !!l && Math.abs(r.left - l.left) < 1 && Math.abs(r.width - l.width) < 1 && r.top > l.bottom - 1 && r.top < l.bottom + 8 && row.childElementCount === Math.max(1, Math.floor(l.width / 8)) }), places: rows.flatMap(row => [...row.children].map(i => +i.style.getPropertyValue('--p'))) } })
    check(lines.lines === 2 && lines.rows.length === 2 && lines.rows.every(Boolean) && lines.places.every((p, i) => p > (lines.places[i - 1] ?? 0) && p < 1), `a label on ${lines.lines} lines: a row under each, as wide as its line, the ${lines.places.length} ticks' places running on through them`)
    await context.close()
  }
  console.log('/lab/logo/')
  {
    // the logo's stage lies on the dark whole, as the home does: its header on it, no light band over the stage
    const { page, errors, context } = await open('/lab/logo/')
    const top = await page.$eval('.site-bar', b => [b.classList.contains('on-dark'), getComputedStyle(b).backgroundColor, Math.round(b.querySelector('.site-top').getBoundingClientRect().height), getComputedStyle(b.querySelector('.site-menu')).backgroundColor, [...b.querySelectorAll('nav a')].map(a => a.textContent).join(' ')])
    check(top.join() === 'true,rgba(0, 0, 0, 0),92,rgba(0, 0, 0, 0),library plugins editor utils packages', `the stage's header on the dark, every page's under the home: the room over its name under it too, its rule at its foot (${top.join(' ')})`)
    const staged = await page.evaluate(placed)
    check(staged.every((v, i) => Math.abs(v - home[i]) <= 1), `its name, its menu and GitHub where the home's stand (${staged.map((v, i) => (v - home[i]).toFixed(1)).join(' ')} px off)`)
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''))
    await context.close()
  }
  // The tools at a wide window's width, a laptop's, a narrow one's and a phone's: a shelf a row, its words beside its
  // tools on a wide screen (in the page's first column, the tools in the other three), over them narrower; its tools
  // one row, in the shelf's order, one size, two cells between, scrolled sideways (the owner, 17 Nov): as many whole in
  // the tray as it holds at 13 cells each at the least (four at 1440 px; two on a phone, a part of the third), the
  // first on the tray's left edge, the rest past it, the row's box from the sheet's left edge to its right (the owner,
  // 18 Nov: "the rows would go to the very left"); it scrolls where the shelf has more than are in sight, with no
  // scrollbar either way, and sideways only (18 Nov: "only scroll-x"): nothing in it taller than its box, nothing to
  // scroll down. No arrows (18 Nov: "we did not need slider buttons in categories"). A device's head in sight where its
  // readouts stand 8 px tall or more, gone whole where they would be smaller (a device under 192 px wide). The page no
  // wider than the window
  for (const [width, height, mobile] of [[2560, 1440], [1920, 1080], [1440, 900], [1024, 768], [390, 844, true]]) {
    const { page, context } = mobile ? await (async () => { const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), page = await context.newPage(); await page.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library'); return { page, context } })() : await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
    await page.evaluate(() => document.fonts.ready)
    const laid = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), sheet = r(document.querySelector('.sheet'))
      const shelves = [...document.querySelectorAll('#tools .shelf')].map(sh => {
        // (a tile is its link: its li holds the room after it too, so the pointer on that room moves the row)
        const bag = sh.querySelector('.tiles'), tray = r(sh.querySelector('.tray')), b = r(bag), lis = [...bag.children], at = lis.map(l => r(l.querySelector(':scope > a'))), words = r(sh.querySelector('.words')), gaps = new Set(at.slice(1).map((t, i) => Math.round(t.left - at[i].right)))
        const read = lis.flatMap(l => { const p = l.querySelector('.pic'); return [...p.querySelectorAll('.chrome text, .chrome .keys path')].map(t => ({ px: parseFloat(getComputedStyle(t).fontSize || 9) * r(p).width / p.viewBox.baseVal.width, seen: r(t).width > 0 && t.checkVisibility(), key: t.matches('.keys path') })) })
        return { n: lis.length, gap: gaps.size === 1 ? [...gaps][0] : [...gaps].join('/'), whole: at.filter(t => t.left >= tray.left - .5 && t.right <= tray.right + .5).length, row: new Set(at.map(t => Math.round(t.top))).size === 1, order: at.every((t, i) => !i || t.left > at[i - 1].right), widths: new Set(lis.map(l => Math.round(r(l.querySelector('.pic')).width))).size, wide: r(lis[0].querySelector('.pic')).width,
          first: Math.abs(at[0].left - tray.left) < .5, edge: Math.abs(b.right - sheet.right) < .5 && Math.abs(b.left - sheet.left) < .5, scrolls: bag.scrollWidth > bag.clientWidth + 1, bar: bag.offsetHeight - bag.clientHeight + bag.offsetWidth - bag.clientWidth,
          down: bag.scrollHeight <= bag.clientHeight && getComputedStyle(bag).overflowY === 'hidden',
          beside: words.right <= tray.left && words.top < b.bottom, above: words.bottom <= tray.top, read }
      })
      return { shelves, fits: document.documentElement.scrollWidth <= document.documentElement.clientWidth, arrows: document.querySelectorAll('#tools .steer, #tools .shelf button').length }
    })
    const sh = laid.shelves, wide = width > 1100, tile = sh[0]?.wide ?? 0, read = sh.flatMap(s => s.read), held = tile >= 192
    const across = Math.max(...sh.map(s => s.whole))
    check(sh.length === 4 && !laid.arrows && (width !== 1440 || across === 4) && (!mobile || across === 2) && sh.every(s => s.gap === 32 && s.row && s.order && s.first && s.edge && !s.bar && s.down && s.whole === Math.min(across, s.n) && s.scrolls === (s.n > across) && s.widths === 1 && (wide ? s.beside : s.above)) && new Set(sh.map(s => Math.round(s.wide))).size === 1 && laid.fits, `the tools at ${width} px: four shelves, each its words ${wide ? 'beside' : 'over'} its tools, its tools one row, ${across} whole in sight (${sh.map(s => `${s.whole} of ${s.n}${s.scrolls ? ', scrolling' : ''}`).join('; ')}), ${Math.round(tile)} px each, two cells apart, the first on the tray's edge, the row's box from the sheet's left edge to its right, no scrollbar, sideways only, ${laid.arrows} arrows, the page no wider than the window${sh.every(s => s.gap === 32 && s.row && s.order && s.first && s.edge && !s.bar && s.down) ? '' : ` (but ${JSON.stringify(sh.map(({ read, ...s }) => s))})`}`)
    check(held ? read.every(t => t.seen && (t.key || t.px >= 8)) : read.every(t => !t.seen), `the devices' heads at ${width} px: ${held ? `in sight, their readouts ${Math.min(...read.filter(t => !t.key).map(t => t.px)).toFixed(1)} px at the least` : `none in sight, no key left standing, the devices ${tile.toFixed(0)} px wide, under 192`}`)
    await context.close()
  }
  // The tools' rows travelled (the owner, 18 Nov: "the rows would go to the very left, covering the category name
  // (which fades out after the first tool overlapped on it)"): at a wide window, a row scrolled on, its tiles pass
  // over the shelf's words to the sheet's left edge, the first then on the content's left edge or past it; each block
  // of the words fades as the first tile comes over it, by where the row stands (held between two snaps, part faded;
  // no transition), gone and out of reach (no pointer, no focus) wherever the row rests over it, back whole when the
  // row is back. At rest the pointer reaches the name and the searches through the row's room. No block of words
  // stands lower than a device, so no tile's name passes over words. The edges' fades: the right while there is more,
  // the left while scrolled on. Narrower than 1100 px, the words over the row, nothing fades. And at a phone's, a
  // tablet's, a laptop's and a wide width the rows scroll sideways only: nothing in one taller than its box, and a
  // wheel down over a row scrolls the page, not the row
  for (const [width, height, mobile] of [[1920, 1080], [1440, 900], [1024, 768], [820, 1000], [390, 844, true]]) {
    const { page, context } = mobile ? await (async () => { const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), page = await context.newPage(); await page.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library'); return { page, context } })() : await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
    await page.evaluate(() => document.fonts.ready)
    await page.$eval('#tools .shelf', s => s.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(200)
    // (each shelf: its blocks' opacity, an i where inert; whether its row scrolls; its edges' fades, < and >)
    const state = () => page.$$eval('#tools .shelf', ss => ss.map(s => { const row = s.querySelector('.tiles'), tray = s.querySelector('.tray')
      return { words: [...s.querySelectorAll('.words > *')].map(w => +getComputedStyle(w).opacity + (w.inert ? 'i' : '')).join(' '), scrolls: row.scrollWidth > row.clientWidth + 1, edges: `${tray.classList.contains('less') ? '<' : ''}${tray.classList.contains('more') ? '>' : ''}` } }))
    const go = to => page.$$eval('#tools .tiles', (rows, to) => rows.forEach(row => { const [a, b] = row.children, step = b.getBoundingClientRect().left - a.getBoundingClientRect().left; row.scrollTo({ left: to === 'end' ? row.scrollWidth : to * step, behavior: 'instant' }) }), to)
    const rest = await state()
    await go('end'); await page.waitForTimeout(150)
    const end = await state()
    // (the most tools, analyze's, at its end: where its first tile stands from the content's left edge; the pointer
    // and the focus at its name's place; whether a block of words stands lower than a device)
    const far = await page.$eval('#tools .shelf:nth-child(2)', s => { const r = e => e.getBoundingClientRect(), a = s.querySelector('.words h3 a'), b = r(a), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); a.focus()
      return { first: Math.round(r(s.querySelector('.tiles > li > a')).left - r(s).left), hit: !!hit?.closest('.words'), focus: document.activeElement === a } })
    const lower = await page.$$eval('#tools .shelf', ss => ss.filter(s => { const r = e => e.getBoundingClientRect(), pic = r(s.querySelector('.tiles .pic')), t = r(s.querySelector('.tray')); return [...s.querySelectorAll('.words > *')].some(w => { const b = r(w); return b.top < t.bottom && b.right <= t.left + .5 && b.bottom > pic.bottom + .5 }) }).length)
    await go(1); await page.waitForTimeout(150)
    const one = await state()
    // (held between two snaps, 2 px past where the first tile meets the name)
    const held = await page.$eval('#tools .shelf:nth-child(2)', s => { const row = s.querySelector('.tiles'), h = s.querySelector('.words h3'), t = s.querySelector('.tray').getBoundingClientRect(); row.style.scrollSnapType = 'none'; row.scrollLeft = Math.round(t.left - h.getBoundingClientRect().right) + 2; return row.scrollLeft })
    await page.waitForTimeout(150)
    const part = await page.$eval('#tools .shelf:nth-child(2) .words h3', h => { const c = getComputedStyle(h); return { o: +c.opacity, moves: c.transitionProperty.split(', ').some((p, i) => /^(opacity|all)$/.test(p) && parseFloat(c.transitionDuration.split(', ')[i] ?? c.transitionDuration) > 0) } })
    await page.$$eval('#tools .tiles', rows => rows.forEach(row => { row.style.scrollSnapType = ''; row.scrollTo({ left: 0, behavior: 'instant' }) }))
    await page.waitForTimeout(150)
    const back = await state()
    const atRest = await page.$$eval('#tools .shelf', ss => ss.every(s => ['.words h3 a', '.asks a'].every(q => { const a = s.querySelector(q); a.scrollIntoView({ block: 'center' }); const r = a.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('a') === a })))
    const wide = width > 1100, whole = list => list.every(s => s.words === '1 1')
    const faded = wide ? end.every(s => s.words === (s.scrolls ? '0i 0i' : '1 1')) && one.every(s => /^(1|0i) (1|0i)$/.test(s.words)) && one.some(s => s.words.includes('0i')) && far.first <= 0 && !far.hit && !far.focus && part.o > 0 && part.o < 1 && !part.moves : whole(end) && whole(one)
    const fades = rest.every(s => s.edges === (s.scrolls ? '>' : '')) && end.every(s => s.edges === (s.scrolls ? '<' : ''))
    check(whole(rest) && faded && !lower && whole(back) && atRest && fades, `the tools' rows at ${width} px, scrolled on: ${wide ? `at its end analyze's first tile ${far.first} px from the content's left edge; each block of words gone and inert where the row rests over it (one snap on: ${one.map(s => s.words).join(', ')}; at the end: ${end.map(s => s.words).join(', ')}), the pointer at the name's place on a tile (${!far.hit}), its link taking no focus (${!far.focus}); held at ${held} px the name ${part.o.toFixed(2)}, by where the row stands, ${part.moves ? 'with' : 'no'} transition` : `the words over the row, nothing fades (${end.map(s => s.words).join(', ')})`}; ${lower} blocks of words lower than a device; back at the start every block whole (${back.map(s => s.words).join(', ')}), the pointer reaching every name and search (${atRest}); the edges' fades at rest ${rest.map(s => s.edges || '-').join(' ')}, at the end ${end.map(s => s.edges || '-').join(' ')}`)
    // (sideways only: no row taller inside than its box; a wheel down over a row moves the page and not the row)
    const tall = await page.$$eval('#tools .tiles', rows => rows.map(r => `${r.scrollHeight}/${r.clientHeight}`))
    let wheel = 'a phone, no wheel'
    if (!mobile) {
      const tile = page.locator('#tools .shelf:nth-child(2) .tiles > li:first-child > a')
      await tile.evaluate(a => a.scrollIntoView({ block: 'center' })); await page.waitForTimeout(150)
      const box = await tile.boundingBox(), y0 = await page.evaluate(() => scrollY)
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.wheel(0, 160); await page.waitForTimeout(500)
      const [y1, top, left] = await page.$eval('#tools .shelf:nth-child(2) .tiles', r => [scrollY, r.scrollTop, r.scrollLeft])
      wheel = y1 > y0 && top === 0 && left === 0 ? `the page ${y0} to ${y1}, the row still` : `the page ${y0} to ${y1}, the row ${top} down, ${left} across`
    }
    check(tall.every(t => { const [a, b] = t.split('/').map(Number); return a <= b }) && (mobile || /the row still/.test(wheel)), `the tools' rows at ${width} px sideways only: inside no taller than their box (${tall.join(', ')}); a wheel down over a row: ${wheel}`)
    await context.close()
  }
  // The shelves' words clear the dots block by block, each fitted to its words (the owner, 18 Nov: "our content items
  // should not eat away more bg dots than needed"): a tool shelf's name and count one block as wide as they are, its
  // searches another, as wide as their line or their measure where they run on, a row of dots between the two, and at a
  // wide window a dot column or more between the words and the first tile; the words' own box clears nothing. A
  // category of the modules and a title of usage one block each, as wide as its line, three cells of clearing tall
  for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]]) {
    const { page, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
    await page.evaluate(() => document.fonts.ready)
    const fit = await page.evaluate(() => {
      const r = e => e.getBoundingClientRect(), clear = e => { const a = getComputedStyle(e, '::after'), b = r(e); return a.content === 'none' || a.position !== 'absolute' || +a.zIndex >= 0 ? null : { l: b.left + parseFloat(a.left), t: b.top + parseFloat(a.top), w: parseFloat(a.width), h: parseFloat(a.height) } }
      // (how wide its words run: the union of its own words' lines and its children's boxes, a count's tag whole, a
      // word for a screen reader alone (.vh) left out)
      const ink = e => { const rs = [...e.children].filter(k => !k.matches('.vh')).map(r); for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const g = document.createRange(); g.selectNodeContents(n); rs.push(...g.getClientRects()) } return Math.max(...rs.map(q => q.right)) - Math.min(...rs.map(q => q.left)) }, cells = w => Math.ceil(w / 16 - .01) * 16 + 16
      const tools = [...document.querySelectorAll('#tools .shelf')].map(s => {
        const w = s.querySelector('.words'), h = w.querySelector('h3'), asks = w.querySelector('.asks'), ch = clear(h), ca = clear(asks), tile = r(s.querySelector('.tiles > li > a')), beside = r(w).right <= r(s.querySelector('.tray')).left
        const measure = getComputedStyle(asks).maxWidth === 'none' ? r(w).width : parseFloat(getComputedStyle(asks).maxWidth), aw = r(asks).width
        return { own: !clear(w), name: !!ch && Math.abs(r(h).width - ink(h)) <= 1 && Math.abs(ch.w - cells(r(h).width)) <= .5, asks: !!ca && aw <= measure + .5 && (aw <= ink(asks) + .5 || aw >= measure - .5) && Math.abs(ca.w - cells(aw)) <= .5,
          row: !!ca && !!ch && ca.t - (ch.t + ch.h) >= 15.5, cols: beside ? Math.floor((tile.left - Math.max(ch.l + ch.w, ca.l + ca.w)) / 16) : null, cells: `${ch?.w / 16}x${ch?.h / 16} + ${ca?.w / 16}x${ca?.h / 16}` }
      })
      const one = sel => [...document.querySelectorAll(sel)].filter(w => w.checkVisibility()).map(w => { const c = clear(w), t = w.querySelector('h3, h4'); return { ok: !!c && Math.abs(r(t).width - ink(t)) <= 1 && Math.abs(c.w - cells(r(t).width)) <= .5 && c.h === 48, cells: `${c?.w / 16}x${c?.h / 16}` } })
      return { tools, eco: one('#modules .shelf > .words'), uses: one('#start .shelf > .words') }
    })
    const t = fit.tools, wide = width > 1100, good = s => s.own && s.name && s.asks && s.row && (!wide || s.cols >= 1)
    check(t.length === 4 && t.every(good) && fit.eco.length && fit.eco.every(e => e.ok) && fit.uses.length && fit.uses.every(u => u.ok), `the shelves' words at ${width} px clear the dots block by block: the tools' name and searches each as wide as its words, a row of dots between (${t.map(s => s.cells).join('; ')} cells)${wide ? `, ${t.map(s => s.cols).join(', ')} dot columns before the first tile` : ''}; the modules' categories ${[...new Set(fit.eco.map(e => e.cells))].join(', ')} cells, usage's titles ${[...new Set(fit.uses.map(e => e.cells))].join(', ')}${t.every(good) && fit.eco.every(e => e.ok) && fit.uses.every(u => u.ok) ? '' : ` (but ${JSON.stringify({ tools: t.filter(s => !good(s)), eco: fit.eco.filter(e => !e.ok), uses: fit.uses.filter(u => !u.ok) })})`}`)
    await context.close()
  }
  // the articles at a wide screen's width, a narrow one's and a phone's: two across, one, one (three on a wider
  // window: below); no rule over the first row, under the head's band, one over each row after it. The FAQ two
  // columns on the wide screen, one narrower, the first question alone with no rule over it and one closing the list
  for (const [width, height, across] of [[1440, 900, 2], [1024, 768, 1], [390, 844, 1]]) {
    const { page, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
    const lab = await page.$eval('#lab', s => { const lis = [...s.querySelectorAll('ol > li')].filter(l => l.getClientRects().length && !l.inert), top = Math.round(lis[0].getBoundingClientRect().top); return { across: new Set(lis.map(l => Math.round(l.getBoundingClientRect().left))).size, ruled: lis.map(l => +(ruled(l).color !== 'rgba(0, 0, 0, 0)')).join(''), first: lis.filter(l => Math.round(l.getBoundingClientRect().top) === top).length, tall: Math.round(s.getBoundingClientRect().height),
      // (every row alike by rule: a name two lines at the most, the line on it no taller than the picture, so each entry as tall as the others)
      rows: [...new Set(lis.map(l => Math.round(l.getBoundingClientRect().height)))].join(), named: lis.every(l => { const n = l.querySelector('h3 > span'); return n && n.getBoundingClientRect().height <= 2 * parseFloat(getComputedStyle(n).lineHeight) + .5 }),
      under: lis.every(l => { const d = l.querySelector('.deck > span'), p = l.querySelector('.pic'); return !d?.getClientRects().length || d.getBoundingClientRect().height <= p.getBoundingClientRect().height + .5 }) } })
    const qs = await page.$eval('#faq .qs', qs => { const halves = [...qs.querySelectorAll(':scope > .half')]; return { columns: new Set(halves.map(h => Math.round(h.getBoundingClientRect().left))).size, ruled: halves.map(h => `${[...h.children].map(d => ruled(d).color === 'rgba(0, 0, 0, 0)' ? 0 : 1).join('')}|${ruled(h, 'bottom').width}`).join(' ') } })
    check(lab.across === across && lab.first === across && lab.ruled === '0'.repeat(across) + '1'.repeat(lab.ruled.length - across) && !lab.rows.includes(',') && lab.named && lab.under, `the articles at ${width} px: ${lab.across} across, no rule over the first row, one over each after (${lab.ruled}), every row ${lab.rows} px tall (a name two lines at the most, ${lab.named}; the line on it no taller than the picture, ${lab.under}), ${lab.tall} px in all`)
    check(qs.columns === (width > 1100 ? 2 : 1) && qs.ruled === (width > 1100 ? '01111|0px 01111|0px' : '01111|0px 11111|0px'), `the FAQ at ${width} px: ${qs.columns} column${qs.columns > 1 ? 's' : ''}, ruled ${qs.ruled}`)
    await context.close()
  }
  // the modules part at a wide screen's width, a tablet's and a phone's: its head on one line at its top on a wide
  // screen (its name, the search across the middle, the way to the catalogue), the search under the name narrower; on
  // the dots, the search alone filled. The categories a row each, as the tools' shelves: its words beside its modules
  // on a wide screen, over them narrower than 1100 px; no rule over the first, one in ink over every other, none under
  // the last. A category's modules one under another on the lattice at every width, every module whole cells, its top
  // on a dot row: a module its icon at its left, on a dark square of 32 by 32 px, as it is drawn, and its name beside it,
  // one line, whole, its middle on the icon's; what it does beside them, under them on a phone, one line, five words at
  // the most, sentence case, no full stop, every row one height while shut. Decode's packages, its chevron pressed,
  // every one, each one line, within its module. No word of it under 11 px;
  // nothing past the part's edge, the page no wider than the window; the floater of a module at the right, pointed at,
  // in the window. Where nothing hovers (a touch), no floater
  for (const [width, height] of [[1920, 1080], [1440, 900], [820, 1000], [390, 844]]) {
    const { page, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
    await page.evaluate(() => document.fonts.ready)
    const seen = await page.$eval('#modules', s => {
      const r = e => e.getBoundingClientRect(), c = getComputedStyle, head = s.querySelector('.head'), cats = [...s.querySelectorAll('.mods > .shelf')], links = [...s.querySelectorAll('li[data-module] > a')]
      const filled = e => c(e).backgroundColor !== 'rgba(0, 0, 0, 0)', on = (a, b) => r(a).top < r(b).bottom && r(b).top < r(a).bottom, line = e => r(e).height <= parseFloat(c(e).lineHeight) + 1, mid = e => (r(e).top + r(e).bottom) / 2, lefts = links.map(e => Math.round(r(e).left)), last = Math.max(...lefts)
      // (what a module shows at its right: its name's words)
      const end = a => { const g = document.createRange(); g.selectNodeContents(a.querySelector('.name')); return g.getBoundingClientRect().right }
      return { one: on(head.querySelector('.find'), head.querySelector('h2')) && on(head.querySelector('.all'), head.querySelector('h2')) && r(head.querySelector('h2')).right <= r(head.querySelector('.find')).left && r(head.querySelector('.find')).right <= r(head.querySelector('.all')).left, under: r(head.querySelector('.find')).top >= r(head.querySelector('h2')).bottom - 1, bare: !filled(s.querySelector('.eco')) && filled(s.querySelector('.find')),
        // (a category's words beside its list, or over it)
        words: [...new Set(cats.map(k => { const w = r(k.querySelector(':scope > .words')), l = r(k.querySelector(':scope > .cols')); return w.right <= l.left && w.top < l.bottom ? 'beside' : w.bottom <= l.top + 1 ? 'over' : 'off' }))].join('/'),
        ruled: cats.map(k => ruled(k).width === '1px' && ruled(k).color !== 'rgba(0, 0, 0, 0)' ? 1 : 0).join(''), closed: cats.filter(k => ruled(k, 'bottom').width === '1px').length,
        rows: links.filter(a => { const pic = a.querySelector('.pic'), name = a.querySelector('.name'), p = r(pic)
          return !(a.children.length === 2 && Math.round(p.width) === 32 && Math.round(p.height) === 32 && c(pic).backgroundColor !== 'rgba(0, 0, 0, 0)' && Math.abs(p.left - r(a).left) <= 1 && p.right < r(name).left && line(name) && name.scrollWidth <= name.clientWidth && Math.abs(mid(name) - mid(pic)) <= 1.5) }).map(a => a.parentElement.dataset.module),
        // (each category's modules in its two lists, side by side where each is 27 cells wide or more, one under the
        // other narrower; in each one under another, a row each across it, every row's top on a dot row and its height
        // whole cells; what a module does beside its name where its list is 27 cells wide or more, under it, from where
        // its words begin, where it is narrower)
        columns: [...new Set(cats.map(k => new Set([...k.querySelectorAll(':scope > .cols > ul.list')].filter(u => u.children.length).map(u => Math.round(r(u).left))).size))].join('/'),
        index: cats.every(k => [...k.querySelectorAll(':scope > .cols > ul.list')].every(list => { const lis = [...list.querySelectorAll(':scope > li[data-module]')]
          return lis.every(l => Math.abs(r(l).left - r(list).left) <= 1 && Math.abs(r(l).width - r(list).width) <= 1 && Math.round(r(l).height) % 16 === 0 && Math.round(r(l).top - r(list).top) % 16 === 0) })),
        across: [...new Set(cats.map(k => { const lis = [...k.querySelectorAll(':scope > .cols > ul.list > li[data-module]')], beside = r(k.querySelector(':scope > .cols > ul.list')).width >= 432
          return lis.every(l => { const a = l.querySelector(':scope > a'), w = l.querySelector(':scope > .what'), g = document.createRange(); g.selectNodeContents(a.querySelector('.name')); return beside ? r(w).left >= r(a).right - 1 && r(w).top < r(a).bottom : Math.abs(r(w).left - g.getBoundingClientRect().left) <= 1 && r(w).top >= r(a).bottom - 1 }) ? beside ? 'beside' : 'under' : 'off' }))].join('/'),
        // (what each does, one line of five words at the most, sentence case, no full stop; every row one height, shut)
        lines: [...new Set([...s.querySelectorAll('li[data-module] > .what')].map(w => Math.round((r(w).height - parseFloat(c(w).paddingTop)) / parseFloat(c(w).lineHeight))))].join(),
        long: [...s.querySelectorAll('li[data-module] > .what')].filter(w => w.textContent.trim().split(/\s+/).length > 5 || !/^[A-Z]/.test(w.textContent) || /\.$/.test(w.textContent.trim())).map(w => w.closest('li').dataset.module),
        heights: [...new Set([...s.querySelectorAll('li[data-module]')].map(l => Math.round(r(l).height)))].join('/'),
        least: Math.min(...[...s.querySelectorAll('*')].filter(e => !e.closest('.vh') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(c(e).fontSize))),
        past: links.filter(a => end(a) > r(a.closest('.shelf')).right + 1 || r(a).left < 0).length, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, tall: Math.round(r(s).height), edge: links.find((e, i) => lefts[i] === last)?.parentElement.dataset.module }
    })
    const want = '0111111111'
    await page.locator('#modules li[data-module="decode"] summary').click(), await page.waitForTimeout(400)
    const kin = await page.$eval('#modules li[data-module="decode"]', l => { const r = e => e.getBoundingClientRect(), rows = [...l.querySelectorAll('.kin li > a')], seen = rows.filter(k => k.checkVisibility()), edge = r(l).right
      return { rows: rows.length, seen: seen.length, lines: seen.every(k => k.getClientRects().length === 1 && r(k).right <= edge + 1), least: Math.min(...seen.map(e => parseFloat(getComputedStyle(e).fontSize))), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth } })
    const name = page.locator(`#modules li[data-module="${seen.edge}"] > a .name`)
    await name.evaluate(n => n.scrollIntoView({ block: 'center' }))
    await name.hover()
    const floater = await page.$eval(`#mod-${seen.edge}`, f => { const r = f.getBoundingClientRect(); return getComputedStyle(f).display !== 'none' && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight })
    check((width < 1101 ? seen.under : seen.one) && seen.bare && seen.words === (width > 1100 ? 'beside' : 'over') && seen.columns === (width > 1000 ? '2' : '1') && seen.ruled === want && !seen.closed && seen.index && !seen.across.includes('off') && seen.across === (width < 720 ? 'under' : 'beside') && !seen.rows.length && seen.lines === '1' && !seen.long.length && !seen.heights.includes('/') && kin.rows === decoded && kin.seen === decoded && kin.lines && kin.least >= 11 && kin.wide <= 0 && seen.least >= 11 && !seen.past && seen.wide <= 0 && floater, `the modules part at ${width} px: ${width < 1101 ? 'the search under its name' : 'its head one line at its top, the search across the middle'}; on the dots, the search filled; a category's words ${seen.words} its modules, in ${seen.columns} column${seen.columns === '1' ? '' : 's'}; rules over the categories ${seen.ruled}${seen.ruled === want ? '' : `, not ${want}`}, none under the last; a category's modules one under another ${seen.index ? "" : "NOT "}on the lattice, what each does ${seen.across} its name, in ${seen.lines} line${seen.lines === '1' ? '' : 's'}${seen.long.length ? ` (over five words, or not a sentence's case: ${seen.long.join(', ')})` : ''}, every row ${seen.heights} px, each its icon on a dark square, 32 by 32, at its left and its name beside it, one line, whole${seen.rows.length ? `, but ${seen.rows.slice(0, 5).join(', ')}` : ''}; decode's ${kin.seen} of ${kin.rows} packages in sight, one line each, within its cell; its words ${seen.least} px at the least; ${seen.past} things past its edges, no sideways scroll (${seen.wide} px); ${seen.edge}'s floater, at the right, ${floater ? 'in' : 'out of'} the window; ${seen.tall} px tall`)
    await context.close()
  }
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await context.newPage()
    await page.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
    const name = page.locator('#modules li[data-module="decode"] > a .name')
    await name.evaluate(n => n.scrollIntoView({ block: 'center' }))
    await name.dispatchEvent('pointermove', { pointerType: 'touch', bubbles: true })
    const touch = await page.evaluate(() => [matchMedia('(hover: hover)').matches, getComputedStyle(document.querySelector('#mod-decode')).display])
    check(!touch[0] && touch[1] === 'none', `on a touch screen no floater, the module a link (${touch.join(' ')})`)
    // (in a phone's browser, its scrollbar taking no room: a category's modules one under another, what each does and
    // an umbrella's packages, its chevron tapped, under its name, none past its module; every name whole: its words no
    // wider than its box, read to the fraction of a pixel, for a name a tenth of a pixel too wide is cut with an
    // ellipsis, and scrollWidth, a whole number, does not show it)
    await page.locator('#modules li[data-module="decode"] summary').tap(), await page.waitForTimeout(400)
    const pocket = await page.$eval('#modules', s => { const r = e => e.getBoundingClientRect(), cats = [...s.querySelectorAll('.mods > .shelf')], words = n => { const g = document.createRange(); g.selectNodeContents(n); return g.getBoundingClientRect().width }
      return { across: Math.max(...cats.map(k => new Set([...k.querySelectorAll(':scope > .cols > ul.list > li[data-module]')].map(l => Math.round(r(l).left))).size)), cut: [...s.querySelectorAll('li[data-module] > a .name')].filter(n => words(n) > r(n).width + .01).map(n => `${n.textContent} (${words(n).toFixed(2)} in ${r(n).width} px)`),
        opened: [...s.querySelectorAll('.fold[open] .kin')].filter(k => k.checkVisibility()).length,
        under: [...s.querySelectorAll('li[data-module] > .what, li[data-module] > .fold > .kin')].filter(k => k.checkVisibility()).every(k => r(k).top >= r(k.closest('li').querySelector(':scope > a')).bottom - 1),
        inside: [...s.querySelectorAll('li[data-module] > .fold > .kin a, li[data-module] > .what')].filter(k => k.checkVisibility()).every(a => r(a).right <= r(a.closest('li[data-module]')).right + 1) } })
    check(pocket.across === 1 && !pocket.cut.length && pocket.opened === 1 && pocket.under && pocket.inside, `on a phone, a category's modules one under another (${pocket.across} across), what each does and an umbrella's packages, its chevron tapped (${pocket.opened} open), under its name${pocket.under ? '' : ' NOT'}, none past its module${pocket.inside ? '' : ' (but some)'}; every name whole${pocket.cut.length ? `, but ${pocket.cut.join(', ')}` : ''}`)
    // in a phone's browser, its scrollbar taking no room: no bar of the dark at the page's left (bar.css --bar, read off
    // a box that keeps a scrollbar's room as the page does, never off the window, which there is wider than a page with
    // a thing run past it: read off the window, the bar ran to 320 px and the page to 571 in a 390 px window), the page
    // no wider than the window, read again as the window changes too
    await page.evaluate(() => scrollTo(0, 0)), await page.waitForTimeout(500)
    const phone = () => page.evaluate(() => { const de = document.documentElement; return { bar: getComputedStyle(de).getPropertyValue('--bar').trim(), page: Math.round(de.getBoundingClientRect().width), wide: de.scrollWidth, window: innerWidth } })
    const held = await phone()
    await page.evaluate(() => dispatchEvent(new Event('resize'))), await page.waitForTimeout(100)
    const again = await phone()
    check([held, again].every(p => p.bar === '0px' && p.page <= 390 && p.wide <= 390 && p.window === 390), `in a phone's browser no bar at the page's left (${held.bar}, read again ${again.bar}), the page ${held.page} px wide in a ${held.window} px window`)
    await context.close()
  }
  for (const path of ['/', '/package/', '/util/', '/lab/', '/about/']) {
    console.log(path, 'at 390 px')
    const { page, context } = await open(path, { width: 390, height: 844 })
    await page.waitForLoadState('networkidle')
    const { scroll, width, nav } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: document.documentElement.clientWidth, nav: Math.max(...[...document.querySelectorAll('header nav a')].map(a => a.getBoundingClientRect().right)) }))
    check(scroll <= width, `no sideways scroll (${scroll} px in ${width})`)
    check(nav <= width, 'the whole menu in sight')
    if (path === '/about/') {
      // the comparison's row scrolled sideways there too, audio's column staying (on about's page, where it is shown)
      const row = await page.$eval('#compare .chart', c => { const x = () => Math.round(c.querySelector('.names > .own').getBoundingClientRect().left), at = x(); c.scrollLeft = c.scrollWidth; return [c.scrollLeft > 0, x() === at, c.scrollWidth - c.clientWidth] })
      check(row[0] && row[1], `the comparison's row scrolls sideways (${row[2]} px), audio's column staying`)
    }
    if (path === '/' && existsSync(AUDIO)) {
      await page.waitForFunction(() => document.querySelector('audio-repl iframe')?.contentDocument?.querySelector('.chain-add'), null, { timeout: 30000 })
      const over = await page.evaluate(() => { const d = document.querySelector('audio-repl iframe').contentDocument; return Math.max(...[...d.querySelectorAll('.status button, .view-head button, .view-head input')].filter(b => b.checkVisibility()).map(b => b.getBoundingClientRect().right)) - d.documentElement.clientWidth })
      check(over <= 0, `the playground's bar and its chain fit its frame, nothing past its edge (${Math.round(over)} px)`)
    }
    await context.close()
  }
  // Wide windows (bar.css --band, --edge, --sheet-wide, --gutter): the sheet the window's width up to the page's; of
  // what a wider one has past that it takes two thirds, the dark a sixth at each side, and the dark at a side is never
  // wider than --edge, a part's head that holds its name alone (--band) times the window's width over its height. What
  // is on a sheet is as wide as it, a margin (--frame) in from each of its sides: the header's name, the opening's
  // title, a part's head and the foot's columns on the content's left edge; the header's
  // menu, the opening's note, a part's head and what is at its side, the foot's page on its right edge; the
  // playground's words on both; the chart and the tools' part from the sheet's left edge to its right; the suggested edits
  // never scrolled sideways, an icon on each of the other three columns' left edges; the page no wider than the window, either form. The
  // articles three across where the list holds three as wide as two at the page's width (1920 px of list), two
  // under that, no rule over the first row, the line on the rest under them. The opening as tall as the window, at
  // every height. The site's other pages laid the same:
  // their sheet and header, their name and rail on the content's left edge, GitHub and their column on its right
  for (const [width, height] of [[1920, 1080], [2560, 1440], [3440, 1440]]) {
    console.log('/', `at ${width} × ${height}`)
    const geometry = () => { const body = document.body.getBoundingClientRect(), length = v => { const i = Object.assign(document.createElement('i'), { style: `position: absolute; width: ${v}` }); document.body.append(i); const w = i.getBoundingClientRect().width; i.remove(); return w }
      const frame = length('var(--frame)'), right = length('var(--frame-r)'), edge = 0, sheet = body.width, gutter = 0
      return { edge, gutter, sheet: [body.left + gutter, body.left + gutter + sheet], col: [body.left + gutter + frame, body.left + gutter + sheet - right], bar: innerWidth - document.documentElement.getBoundingClientRect().right, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth } }
    const near = (a, b, by = 1) => Math.abs(a - b) <= by, round = v => Math.round(v)
    {
      const { page, context } = await open('/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library', { width, height })
      await page.evaluate(() => document.fonts.ready)
      const want = await page.evaluate(geometry)
      const at = await page.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), c = getComputedStyle, title = document.querySelector('#title'), wrap = r('.foot .wrap'), pad = q => parseFloat(c(document.querySelector(q)).paddingRight), de = document.documentElement
        const lis = [...document.querySelectorAll('#lab ol > li')].filter(l => l.getClientRects().length && !l.inert), top = Math.round(lis[0].getBoundingClientRect().top)
        return { sheet: [r('.sheet').left, r('.sheet').right], body: r('body').left, lefts: [r('.site-top .site-brand').left, r('#title').left - parseFloat(c(title).marginLeft), r('#tools > .wrap > .head').left, r('.foot .card').left, r('#lab ol').left], rights: [r('.site-gh').right, r('#slogan .more').right, r('#tools > .wrap > .head').right, r('#tools > .wrap > .head > .all').right, r('.foot .wrap').right - pad('.foot .wrap')],
          wide: [r('.compare .chart').left, r('.compare .chart').right, r('#tools').left, r('#tools').right], room: Math.round(r('.foot .wrap').width - 2 * pad('.foot .wrap')), uses: (cs => [Math.round(r('#start .demos').width), new Set(cs.map(li => Math.round(li.getBoundingClientRect().left))).size, cs.every(li => li.querySelector('pre').scrollWidth <= li.querySelector('pre').clientWidth)])([...document.querySelectorAll('#start .demo[data-use="js"] .cases > li')]),
          lab: { list: Math.round(r('#lab ol').width), across: lis.filter(l => Math.round(l.getBoundingClientRect().top) === top).length, ruled: lis.map(l => +(ruled(l).color !== 'rgba(0, 0, 0, 0)')).join(''), all: lis.length, pages: document.querySelectorAll('#lab .pager button').length },
          hero: r('.hero').height, head: r('.site-bar').height, sheetTop: r('.sheet').top } })
      const words = await page.frameLocator('audio-repl iframe').locator('.status').evaluate(e => { const b = e.getBoundingClientRect(), cs = getComputedStyle(e); return [b.left + parseFloat(cs.paddingLeft), innerWidth - b.right + parseFloat(cs.paddingRight)] })
      check(near(at.sheet[0], want.sheet[0]) && near(at.sheet[1], want.sheet[1]) && at.sheet[0] - at.body <= want.edge + .5 && want.wide <= 0, `the sheet ${round(at.sheet[0])} to ${round(at.sheet[1])} px: the window's width, the dark at its sides the frame's alone (${round(at.sheet[0])} px at the left, ${round(width - at.sheet[1])} at the right, a ${want.bar} px scrollbar in it), the page no wider than the window`)
      check(at.lefts.every(x => near(x, want.col[0])) && at.rights.every(x => near(x, want.col[1])) && near(words[0], want.col[0], 1.5) && near(width - words[1] - want.bar, want.col[1], 1.5), `the content's left edge, the sheet's margin in, for the header's name, the opening's title, the first preset's icon, a part's head, the foot's columns and the articles' list (${at.lefts.map(round).join(', ')}; ${round(want.col[0])}); its right edge, the margin in from the sheet's, for the menu, the opening's note, a part's head and the way at its side, the foot's page (${at.rights.map(round).join(', ')}; ${round(want.col[1])}); the playground's words on both (${words.map(round).join(', ')})`)
      check(near(at.wide[0], at.sheet[0]) && near(at.wide[1], at.sheet[1]) && near(at.wide[2], at.sheet[0]) && near(at.wide[3], at.sheet[1]), `the chart and the tools' part from the sheet's left edge to its right (${at.wide.map(round).join(', ')}), in ${at.room} px of content`)
      // (usage's parts are rows now, a title in the page's first column: a card a column of the other three, the fourth under)
      check(at.uses[1] === 3 && at.uses[2], `the library's four uses ${at.uses[1]} across, a card a column of the page's three after the title's, in a part ${at.uses[0]} px wide, no line of code past its panel`)
      const three = at.lab.list >= 1920
      check(at.lab.across === (three ? 3 : 2) && at.lab.all === 6 && at.lab.ruled === '0'.repeat(at.lab.across) + '1'.repeat(at.lab.all - at.lab.across) && at.lab.pages === 2, `the articles, a page of ${at.lab.all}, ${at.lab.across} across in a list ${at.lab.list} px wide (three from 1920 px of it), no rule over the first row (${at.lab.ruled}), ${at.lab.pages} pages at their head`)
      check(near(at.hero + at.head, height) && near(at.sheetTop, height), `the opening ${round(at.hero)} px tall under a ${round(at.head)} px header: the window filled at every height (the owner, 17 Nov: "cover full screen"), the sheet from its foot (${round(at.sheetTop)} px)`)
      await context.close()
    }
    {
      const { page, context } = await open('/util/loudness/', { width, height })
      const want = await page.evaluate(geometry)
      const at = await page.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); return { sheet: [r('.site-page').left, r('.site-page').right], top: [r('.site-bar').left, r('.site-bar').right], lefts: [r('.site-top .site-brand').left, r('.site-rail').left], rights: [r('.site-gh').right, r('.site-main').right] } })
      check([...at.sheet, ...at.top].every((x, i) => near(x, want.sheet[i % 2])) && at.lefts.every(x => near(x, want.col[0])) && at.rights.every(x => near(x, want.col[1])) && want.wide <= 0, `a page under the home laid the same: its sheet and header ${round(at.sheet[0])} to ${round(at.sheet[1])} px, its name and its rail on the content's left edge (${at.lefts.map(round).join(', ')}), GitHub and its column on its right edge (${at.rights.map(round).join(', ')}); the page no wider`)
      await context.close()
    }
  }
  // The lattice (bar.css, home/index.css, home/index.js): the sheet's dots the page's measure, a cell 16 px, a dot
  // column on the content's left edge, a dot row on the sheet's top. At 1440, 1920, 1024 and a phone's 390, every
  // fold open: across, the content's two edges (every part's head, the header's name and GitHub, the opening's title,
  // the foot's columns), a panel's two sides and a rule's two ends on dot columns, the content, its four columns and
  // their gaps whole cells, the content at the most --lattice-most (bar.css), that wide where the window holds it, centred; down, every rule (a band of two pixels in
  // the sheet's ground, its line on the lower one), a band's top and foot, a panel's top and foot (usage's code, a
  // tool's device, an article's picture, the chart and its every row) on dot rows; within half a pixel (TOL). The
  // chart runs to the sheet's edges and the search stands in its band, where no dots are: neither held across, the
  // search not down. Then the pixels, the words made clear so only the dots and their grounds are read: no dot under
  // a block of words, a dot at every point of the lattice nothing covers
  const TOL = .5
  for (const [width, height, phone] of [[1440, 900], [1920, 1080], [1024, 768], [390, 844, true]]) {
    console.log('/', `the lattice at ${width}`)
    const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })
    const page = await context.newPage()
    await page.goto(base + '/?theme=light&show=usage,modules,utils,articles,about,roadmap,wild,comparison&hide=overview,library')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => document.querySelector('audio-repl')?.dataset.ready !== undefined, null, { timeout: 30000 }).catch(() => {})
    await page.evaluate(() => { for (const d of document.querySelectorAll('.faq details, #modules .fold, .chart .fold')) d.open = true })
    await page.waitForTimeout(800)
    const laid = await page.evaluate(() => {
      const sheet = document.querySelector('.sheet'), s = sheet.getBoundingClientRect(), body = getComputedStyle(document.body), px = n => parseFloat(body.getPropertyValue(n))
      const x0 = s.left + px('--frame'), y0 = s.top, off = (v, o) => { const d = ((v - o) % 16 + 16) % 16; return d > 8 ? d - 16 : d }
      const seen = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden], details:not([open]) > :not(summary)')
      const across = [], down = [], name = e => (e.closest('[id]')?.id ?? '') + ' ' + e.localName + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '')
      const x = (what, e, v) => across.push([what, name(e), off(v, x0)]), y = (what, e, v) => down.push([what, name(e), off(v, y0)])
      for (const e of sheet.querySelectorAll('*')) {
        if (!seen(e)) continue
        for (const ps of ['::before', '::after']) {
          const c = getComputedStyle(e, ps), r = e.getBoundingClientRect()
          if (c.content === 'none' || c.display === 'none' || c.position !== 'absolute') continue
          if (c.height === '2px' && c.borderBottomWidth === '1px') { y('rule', e, r.top + parseFloat(c.top) + 1); x('rule start', e, r.left + parseFloat(c.left) + 1); x('rule end', e, r.left + parseFloat(c.left) + parseFloat(c.width) - 1) }
          if (c.width === '2px' && c.borderRightWidth === '1px') x('rule down', e, r.left + parseFloat(c.left) + 1)
        }
      }
      // (usage's band: its tabs' tops and its foot on dot rows, the first tab's words on the content's left edge)
      for (const t of sheet.querySelectorAll('#start .tabs')) { const r = t.getBoundingClientRect(), l = t.querySelector('label'); y('band foot', t, r.bottom); y('tab top', l, l.getBoundingClientRect().top); x('tab words', l, l.getBoundingClientRect().left + parseFloat(getComputedStyle(l).paddingLeft) + t.scrollLeft) }
      for (const h of sheet.querySelectorAll('.part > .wrap > .head')) { if (!seen(h) || h.getBoundingClientRect().height < 2) continue; const r = h.getBoundingClientRect(); y('band top', h, r.top); y('band foot', h, r.bottom); x('content left', h, r.left); x('content right', h, r.right) }
      for (const e of sheet.querySelectorAll('#start pre, #start .run > .install, #tools .tiles .pic, #lab .pic, .compare .chart, .compare .chart .tr')) {
        if (!seen(e)) continue
        const r = e.getBoundingClientRect()
        y('panel top', e, r.top), y('panel foot', e, r.bottom)
        if (!e.closest('.chart')) x('panel left', e, r.left), x('panel right', e, r.right)
      }
      const r = q => document.querySelector(q).getBoundingClientRect(), wrap = document.querySelector('.foot .wrap'), wc = getComputedStyle(wrap), title = document.querySelector('#title')
      x('header name', title, r('.site-top .site-brand').left), x('header GitHub', title, r('.site-bar .site-gh').right), x('title', title, r('#title').left - parseFloat(getComputedStyle(title).marginLeft))
      x('foot left', wrap, r('.foot .wrap').left + parseFloat(wc.paddingLeft)), x('foot right', wrap, r('.foot .wrap').right - parseFloat(wc.paddingRight))
      const head = document.querySelector('#faq .head'), hc = getComputedStyle(head), cols = hc.gridTemplateColumns.split(' ').map(parseFloat)
      return { across, down, most: (i => { document.body.append(i); const w = i.getBoundingClientRect().width; i.remove(); return w })(Object.assign(document.createElement('i'), { style: 'position: absolute; width: var(--lattice-most)' })), content: px('--content'), cols, gap: parseFloat(hc.columnGap), margins: [px('--frame'), px('--frame-r')], sheet: s.width, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }
    })
    const worst = list => list.reduce((w, a) => Math.abs(a[2]) > Math.abs(w[2]) ? a : w, ['', '', 0]), bad = list => list.filter(a => Math.abs(a[2]) > TOL)
    const offAcross = bad(laid.across), offDown = bad(laid.down), whole = v => Math.abs(v / 16 - Math.round(v / 16)) < .01
    check(!offAcross.length, `across, ${laid.across.length} edges on dot columns (the content's edges, the header's, the title's, the foot's, a panel's sides, a rule's ends), the worst ${Math.abs(worst(laid.across)[2]).toFixed(2)} px off${offAcross.length ? ': ' + offAcross.slice(0, 6).map(a => a.join(' ')).join('; ') : ''}`)
    check(!offDown.length, `down, every fold open, ${laid.down.length} rules, bands' tops and feet and panels' tops and feet on dot rows, the worst ${Math.abs(worst(laid.down)[2]).toFixed(2)} px off${offDown.length ? ': ' + offDown.slice(0, 6).map(a => a.join(' ')).join('; ') : ''}`)
    const four = laid.cols.every(whole) && new Set(laid.cols).size === 1
    check(whole(laid.content) && whole(laid.gap) && four && laid.content <= laid.most && (laid.sheet < laid.most + 4 * 16 + 2 * 16 || laid.content === laid.most) && Math.abs(laid.margins[0] - laid.margins[1]) <= 1 && laid.wide <= 0, `the content ${laid.content / 16} cells (${laid.most / 16} at the most, that wide where the sheet holds it), ${phone ? 'one column' : `its columns ${laid.cols.map(c => c / 16).join(', ')} cells`}, gaps of ${laid.gap / 16}, its margins ${laid.margins.join(' and ')} px in a ${laid.sheet} px sheet; the page no wider than the window`)
    if (width === 1440 || phone) {
      // (the words made clear; every rectangle of the sheet's ground under the rest, a block of words's; what else
      // covers the dots: a picture, a panel, a band, a rule, the chart, a tab, a tag)
      await page.addStyleTag({ content: '.sheet, .sheet * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }' })
      const geo = await page.evaluate(() => {
        const sheet = document.querySelector('.sheet'), s = sheet.getBoundingClientRect(), leaf = getComputedStyle(sheet).backgroundColor
        const y0 = s.top + scrollY, x0 = s.left + parseFloat(getComputedStyle(document.body).getPropertyValue('--frame')), R = (l, t, r, b) => [l, t + scrollY, r, b + scrollY]
        const seen = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden], details:not([open]) > :not(summary)')
        const clears = [], covers = []
        for (const e of sheet.querySelectorAll('*')) {
          if (!seen(e)) continue
          for (const ps of ['::before', '::after']) {
            const c = getComputedStyle(e, ps), r = e.getBoundingClientRect(), l = r.left + parseFloat(c.left), t = r.top + parseFloat(c.top), w = parseFloat(c.width), h = parseFloat(c.height)
            if (c.content === 'none' || c.display === 'none' || c.position !== 'absolute' || !(w > 0 && h > 0)) continue
            ;(c.zIndex !== 'auto' && +c.zIndex < 0 && c.backgroundColor === leaf ? clears : covers).push(R(l, t, l + w, t + h))
          }
          const lamp = ['::before', '::after'].some(ps => { const k = getComputedStyle(e, ps); return k.content !== 'none' && k.position === 'static' && k.backgroundColor !== 'rgba(0, 0, 0, 0)' })
          if (/^(svg|img|pre|canvas|input|button|code)$/.test(e.localName) || e.matches('.chart, .find, .install, .tag, .pick, .head, h3 small, .marks, .m, .sign') || lamp || getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)') { const r = e.getBoundingClientRect(); covers.push(R(r.left, r.top, r.right, r.bottom)) }
        }
        return { x0, y0, top: y0, bottom: s.bottom + scrollY, left: s.left, right: s.right, clears, covers }
      })
      const inside = (px, py, [l, t, r, b], m) => px >= l - m && px <= r + m && py >= t - m && py <= b + m
      let under = 0, beside = 0
      const dotted = [], bare = []
      for (let top = Math.ceil(geo.top); top < geo.bottom; top += 900) {
        const h = Math.min(900, geo.bottom - top), points = []
        for (let py = geo.y0 + 16 * Math.ceil((top + 2 - geo.y0) / 16); py < top + h - 1 && py < geo.bottom - 12; py += 16) for (let px = geo.x0 - 16 * Math.floor((geo.x0 - geo.left - 8) / 16); px < geo.right - 8; px += 16) {
          if (py < geo.top + 12 || geo.covers.some(c => inside(px, py, c, 2))) continue
          if (geo.clears.some(c => inside(px, py, c, -2))) points.push([px, py, true])
          else if (!geo.clears.some(c => inside(px, py, c, 2))) points.push([px, py, false])
        }
        const png = await page.screenshot({ fullPage: true, clip: { x: 0, y: top, width, height: h } })
        const reads = await page.evaluate(async ({ b64, points, top }) => {
          const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode()
          const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), g = c.getContext('2d'), k = img.width / innerWidth
          g.drawImage(img, 0, 0)
          return points.map(([px, py]) => { const d = g.getImageData(Math.round((px - 1) * k), Math.round((py - top - 1) * k), Math.max(1, Math.round(2 * k)), Math.max(1, Math.round(2 * k))).data; let min = 255; for (let i = 0; i < d.length; i += 4) min = Math.min(min, d[i]); return min })
        }, { b64: png.toString('base64'), points, top })
        // (a dot reads some 193 of 255 on the sheet's 222; a panel's cast over the sheet no darker than 211)
        points.forEach(([px, py, cleared], i) => { const dot = reads[i] < 205; if (cleared) { under++; if (dot) dotted.push(`${Math.round(px)},${Math.round(py - geo.y0)}`) } else { beside++; if (!dot) bare.push(`${Math.round(px)},${Math.round(py - geo.y0)}`) } })
      }
      check(under > 1000 && !dotted.length, `no dot under a block of words: ${under} points of the lattice under them read bare${dotted.length ? `; a dot at ${dotted.slice(0, 8).join(' ')}` : ''}`)
      check(beside > 1000 && !bare.length, `a dot at every point nothing covers, beside and between the words: ${beside} points read${bare.length ? `; none at ${bare.slice(0, 8).join(' ')}` : ''}`)
    }
    // (the playground's words on the content's edges after the window is made wider and narrower: its inset the
    // lattice's own formula, which its frame computes in its own width; within a pixel and a half, as before)
    if (width === 1440 && existsSync(AUDIO)) {
      const edges = []
      for (const to of [1920, 1024, 1440]) {
        await page.setViewportSize({ width: to, height })
        await page.waitForTimeout(500)
        edges.push(await page.evaluate(() => { const c = getComputedStyle(document.body), b = document.body.getBoundingClientRect(), f = document.querySelector('audio-repl iframe'), s = f?.contentDocument?.querySelector('.status')
          if (!s) return null
          const fr = f.getBoundingClientRect(), sr = s.getBoundingClientRect(), k = f.contentWindow.getComputedStyle(s)
          return [innerWidth, fr.left + sr.left + parseFloat(k.paddingLeft) - (b.left + parseFloat(c.getPropertyValue('--frame'))), fr.left + sr.right - parseFloat(k.paddingRight) - (b.right - parseFloat(c.getPropertyValue('--frame-r')))] }))
      }
      check(edges.every(e => e && Math.abs(e[1]) <= 1.5 && Math.abs(e[2]) <= 1.5), `the playground's words on the content's edges after a resize: ${edges.map(e => e ? `${e[0]} px ${e[1].toFixed(1)}, ${e[2].toFixed(1)}` : 'none').join('; ')}`)
    }
    await context.close()
  }
  console.log('/package/')
  {
    const { page, errors, missing, context } = await open('/package/')
    // the modules' own page: the home's modules part on a page (scripts/section-pages.mjs), its name the page's, an h1;
    // every family and library but audio a row under its category, as the catalogue's data has them
    // (modules/catalog.json, scripts/modules-page.mjs's record); audio, which the part leaves out, a way from its head
    const catalog = await (await fetch(base + '/package/catalog.json')).json(), ids = catalog.units.map(u => u.id)
    const kept = () => page.$$eval('#modules li[data-module]', ls => ls.filter(l => l.checkVisibility()).map(l => l.dataset.module))
    const top = tag => page.$eval(`#modules .shelf[data-category="${tag}"]`, c => Math.round(c.getBoundingClientRect().top))
    const first = await page.evaluate(() => ({ h1: [...document.querySelectorAll('h1')].map(h => h.firstChild.textContent).join(), all: document.querySelector('#modules .head .all')?.getAttribute('href'), shown: document.querySelector('#modules').checkVisibility(), faq: [...document.querySelectorAll('#faq summary')].map(q => q.textContent.trim()), categories: [...document.querySelectorAll('#modules .mods > .shelf')].map(c => c.dataset.category).join() }))
    const rows = await kept()
    check(first.h1 === 'Packages' && first.shown && first.all === '/library/' && rows.length === ids.length - 1 && rows.every(id => ids.includes(id)) && !rows.includes('audio') && first.categories === catalog.categories.map(c => c.tag).join(), `the modules' page, the home's part on a page of its own: its name the page's (${first.h1}), ${rows.length} families and libraries under ${catalog.categories.length} categories as the catalogue's data has them, audio a way from its head (${first.all})`)
    check(first.faq.length >= 4 && first.faq.includes('How are the packages named?') && first.faq.includes('Do I have to take all of it?'), `its own questions under it (${first.faq.length}): ${first.faq.join(' ')}`)
    // the address says what is asked for: ?q= narrows it as if typed in, its fold open on what it found; ?tag= brings a
    // category to the window's top; a tag there is none of leaves the page as it is
    await page.goto(base + '/package/?q=moog'), await page.waitForFunction(() => document.querySelector('#modules .find input')?.value === 'moog' && document.querySelector('#modules li[data-module][hidden]'), null, { timeout: 10000 }).catch(() => {})
    check((await kept()).join() === 'filter' && await page.$eval('#modules li[data-module="filter"]', l => l.querySelector('.fold').open && l.querySelector('a[href="/package/filter-moog-ladder/"]').checkVisibility()), `?q=moog: the part narrowed as if typed in (${(await kept()).join()}), its fold open on the package found`)
    await page.goto(base + '/package/?tag=repair'), await page.waitForTimeout(600)
    const at = await top('repair')
    await page.goto(base + '/package/?tag=nothing-such'), await page.waitForTimeout(400)
    check(at >= 0 && at < 200 && (await kept()).length === rows.length && await page.evaluate(() => scrollY) === 0, `?tag=repair: that category at the window's top (${at} px); a tag there is none of, the page as it is`)
    // the plugins, the menu's way to them: the packages' page narrowed to the packages whose manifest holds a processor
    // (data-plugin), named so at its head and in its title, the menu marking plugins
    await page.goto(base + '/package/?plugins'), await page.waitForFunction(() => document.querySelector('#modules-title')?.firstChild.textContent === 'Plugins', null, { timeout: 10000 }).catch(() => {})
    const plug = await page.evaluate(() => ({ name: document.querySelector('#modules-title').firstChild.textContent, n: +document.querySelector('#modules-title [data-modules]').textContent, title: document.title, rows: [...document.querySelectorAll('#modules li[data-module]')].map(l => 'plugin' in l.dataset), kin: [...document.querySelectorAll('#modules .kin a')].every(a => 'plugin' in a.dataset), lit: document.querySelector('.site-bar nav a[aria-current]')?.textContent }))
    check(plug.name === 'Plugins' && plug.n > 100 && plug.n < catalog.units.reduce((n, u) => n + 1 + u.kin.length, 0) && plug.title === 'Plugins – audiojs' && plug.rows.length && plug.rows.every(Boolean) && plug.kin && plug.lit === 'plugins', `/package/?plugins: the packages narrowed to the plugins, ${plug.n} of them, under their name, the menu's plugins marked (${plug.lit})`)
    // a package pressed: its dossier, a page of its own in the site's make (the owner, 20 Nov: "we provide an upgrade
    // over npm view"; "/modules/xxx pages which have different style from the main modules page. That is severe
    // inconsistency"): its head a band, its name, its scope quieter, its version a tag, its line, the line that installs
    // it; in the first column the page's contents, the way back to all the packages over them, no rail of every package
    // and no previous and next ("the list of modules on the left makes no sense, it can be thousands"); back, the
    // packages as they were left
    await page.goto(base + '/package/?q=moog'), await page.waitForFunction(() => document.querySelector('#modules li[data-module][hidden]'), null, { timeout: 10000 }).catch(() => {})
    await page.locator('#modules .kin a[href="/package/filter-moog-ladder/"]').click()
    await page.waitForURL('**/package/filter-moog-ladder/')
    check(await page.$('dialog') === null && await page.evaluate(() => document.documentElement.scrollHeight > innerHeight), 'a package pressed opens its dossier as a page, scrolled as the page')
    const file = await page.evaluate(() => { const text = e => e?.textContent.replace(/\s+/g, ' ').trim() ?? '', head = document.querySelector('.pkg .head'), band = getComputedStyle(head, '::before').backgroundColor, ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(i); const k = getComputedStyle(i).color; i.remove(); return k }
      return { h1: text(head.querySelector('h1')), ns: text(head.querySelector('h1 .ns')), ver: text(head.querySelector('h1 small')), band: band === ink('var(--dark)'), face: getComputedStyle(head.querySelector('h1')).fontFamily.split(',')[0].replace(/"/g, ''), install: text(head.querySelector('.install')), up: document.querySelector('.pkg .contents .up')?.getAttribute('href'), parts: [...document.querySelectorAll('.pkg .contents li a')].map(a => a.getAttribute('href')), found: [...document.querySelectorAll('.pkg .contents li a')].every(a => document.getElementById(a.hash.slice(1))), rail: !!document.querySelector('.site-rail, .pace, .steps, .directory'), under: document.body.matches('.under'), facts: [...document.querySelectorAll('.pkg .facts dt')].map(text) } })
    check(/^@audio\/filter-moog-ladder\d+\.\d+\.\d+$/.test(file.h1.replace(/\s/g, '')) && file.ns === '@audio/' && /^\d+\.\d+\.\d+$/.test(file.ver) && file.band && file.face === 'Geist' && file.install === '$ npm i @audio/filter-moog-ladder' && file.under, `its head a band of the dark, as a part's: its name, its scope quieter (${file.ns}), its version a tag (${file.ver}), in the site's face (${file.face}); the line that installs it (${file.install})`)
    check(file.up === '/package/' && file.parts[0] === '#facts' && file.parts.length >= 2 && file.found && !file.rail && file.facts.slice(0, 2).join() === 'Status,Updated', `its contents in the first column, every way to a part of it (${file.parts.length}), the way back to all the packages over them; no rail of every package, no previous and next; its facts (${file.facts.join(', ')})`)
    await page.locator('.pkg .head .install').click()
    await page.waitForFunction(() => document.querySelector('.pkg .head .install').textContent.trim() === 'Copied', null, { timeout: 3000 }).catch(() => {})
    const copied = [await page.$eval('.pkg .head .install', b => b.textContent.trim()), await page.evaluate(() => navigator.clipboard.readText())]
    check(copied.join() === 'Copied,npm i @audio/filter-moog-ladder', `its install line pressed, copied, its own (${copied[1]})`)
    check(await page.$eval('.readme', r => !!r.querySelector('math') && !/\$[^$\s][^$]*\$/.test(r.textContent)), 'its README in it, its maths set')
    // (the part read marked in its contents, as the page scrolls)
    const last = file.parts.at(-1)
    await page.evaluate(h => document.getElementById(h.slice(1)).scrollIntoView(), last), await page.waitForTimeout(300)
    check(await page.$eval('.pkg .contents a[aria-current]', a => a.getAttribute('href')).catch(() => null) === last, `scrolled to its last part, that part marked in its contents (${last})`)
    await page.goBack()
    await page.waitForURL(u => u.pathname === '/package/')
    await page.waitForFunction(() => document.querySelector('#modules li[data-module][hidden]'), null, { timeout: 10000 }).catch(() => {})
    check(await page.$eval('#modules .find input', i => i.value) === 'moog' && (await kept()).join() === 'filter', 'back: the packages as they were left, the search kept')
    // its category pressed: the packages at that category
    await page.goto(base + '/package/filter-moog-ladder/')
    await page.locator('.facts a[href="/package/?tag=effects"]').click()
    await page.waitForURL(u => u.pathname === '/package/')
    await page.waitForTimeout(600)
    check(new URL(page.url()).search === '?tag=effects' && Math.abs(await top('effects')) < 200 && (await kept()).includes('filter'), `its category pressed: the packages at that category (${await top('effects')} px from the window's top)`)
    // a README's link to its own part: that part, in sight
    await page.goto(base + '/package/effect/')
    const hash = await page.$eval('.readme a[href^="#"]:not([href="#"])', a => a.getAttribute('href'))
    await page.locator(`.readme a[href="${hash}"]`).first().click()
    check(await page.waitForFunction(h => { const t = document.querySelector(`[id="${h.slice(1)}"]`)?.getBoundingClientRect(); return t && t.top >= -2 && t.top < innerHeight / 2 }, hash, { timeout: 3000 }).then(() => true, () => false), `a README's own link (${hash}) goes to its part`)
    // a library: its category among its facts, the way to it
    await page.goto(base + '/package/web-audio-api/')
    const fact = k => page.$$eval('.facts dl > div', (ds, k) => ds.find(d => d.querySelector('dt').textContent === k)?.querySelector('dd').textContent.replace(/\s+/g, ' ').trim() ?? '', k)
    const way = await page.$eval('.facts a[href^="/package/?tag="]', a => a.getAttribute('href')).catch(() => '')
    check(await fact('Category') === 'platform' && way === '/package/?tag=platform', `a library, its category among its facts (${way})`)
    await page.goto(base + '/package/weighting-a/')
    check((await fact('Standards')).includes('IEC 61672-1'), `the standards it names among its facts (${await fact('Standards')})`)
    await page.goto(base + '/package/assert/')
    check(await page.$eval('.facts dd span[title]', s => s.textContent.trim() === 'pending calibration' && /version 0/i.test(s.title)), 'a version 0 pending calibration, what that means on it')
    await page.goto(base + '/package/a-weighting/')
    check(await page.$$eval('figure', fs => fs.length === 1 && !!fs[0].closest('.facts') && fs[0].querySelector('figcaption').textContent === 'A-weighting' && !fs[0].matches('.plot')), 'its README\'s one picture beside its facts, not in it twice; a picture from elsewhere as it is, off the dark')
    await page.goto(base + '/package/digital-filter/')
    const plot = page.locator('.readme figure.plot').first()
    await plot.scrollIntoViewIfNeeded()
    check(await plot.evaluate(f => new Promise(done => { const img = f.querySelector('img'), seen = () => done(img.naturalWidth > 0 && getComputedStyle(f.querySelector('.plate')).backgroundColor !== getComputedStyle(document.querySelector('.sheet')).backgroundColor && f.querySelector('figcaption').checkVisibility()); img.complete ? seen() : (img.onload = seen, img.onerror = () => done(false)) })), 'its plots from its repo, on the dark, each with its number')
    // the old addresses forward, the ?query and #part kept (Pages cannot redirect)
    await page.goto(base + '/modules/digital-filter/#usage'), await page.waitForURL('**/package/digital-filter/**')
    const moved = new URL(page.url())
    await page.goto(base + '/modules/?q=moog'), await page.waitForURL('**/package/?q=moog')
    check(moved.pathname === '/package/digital-filter/' && moved.hash === '#usage' && new URL(page.url()).pathname === '/package/', `the old addresses forward: /modules/digital-filter/#usage to ${moved.pathname}${moved.hash}, /modules/?q=moog to ${new URL(page.url()).pathname}${new URL(page.url()).search}`)
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''))
    check(!missing.length, 'nothing missing' + (missing.length ? ': ' + missing.join(' ') : ''))
    await context.close()
  }
  // every page in the site's design, the home's: its header the home's, each part where the home's stands (the name
  // at the left, the menu and GitHub at the right), on the sheet, in its inks; the name's mark drawn live, Geist, the
  // page a light sheet the window's whole width, on it the dot grid, its column filled in the sheet's colour
  for (const path of ['/package/', '/library/', '/util/', '/about/', '/util/loudness/', '/lab/', '/lab/waveform/', '/lab/auditory-illusions/', '/comparison/']) {
    console.log(path)
    const { page, errors, missing, context } = await open(path)
    await page.waitForLoadState('networkidle')
    const look = await page.evaluate(() => {
      const body = getComputedStyle(document.body), column = document.querySelector('main'), paper = getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim()
      const probe = Object.assign(document.createElement('i'), { style: `color: ${paper}` }); document.body.append(probe)
      const fill = getComputedStyle(probe).color; probe.remove()
      const box = e => e.getBoundingClientRect(), top = document.querySelector('.site-top'), own = document.querySelector('main > .sheet'), sheet = document.querySelector('.site-page') ?? own, mid = innerWidth / 2
      return { header: document.querySelector('header.site-bar .site-top .site-brand')?.textContent.trim() === 'audio' && getComputedStyle(document.querySelector('header.site-bar .site-top .site-brand .word')).visibility === 'visible', nav: [...document.querySelectorAll('.site-bar nav a')].map(a => a.textContent).join(' '), font: body.fontFamily.split(',')[0].replace(/"/g, ''), dots: getComputedStyle(sheet, own ? '::before' : undefined).backgroundImage.includes('radial-gradient'), column: getComputedStyle(own ?? column).backgroundColor === fill && getComputedStyle(sheet).backgroundColor === fill, loaded: document.fonts.check('16px Geist'),
        laid: (([nav, brand, gh]) => [box(brand).right < mid && box(nav).left > mid && box(gh).left >= box(nav).right, getComputedStyle(brand).fontSize === '24px', !top.querySelector('.site-at')])(['nav', '.site-brand', '.site-gh'].map(q => top.querySelector(q))),
        ground: [body.backgroundColor, getComputedStyle(document.querySelector('.site-bar')).backgroundColor === fill, getComputedStyle(top.querySelector('.site-menu')).backgroundColor, Math.round(box(sheet).top - box(document.querySelector('.site-bar')).bottom)] }
    })
    const stood = await page.evaluate(placed)
    check(look.header && look.nav === 'library plugins editor utils packages', `the site's header (${look.nav})`)
    // commas between things, never a middle dot (a product's · in a formula stays)
    check(await page.evaluate(() => ![document.title, ...[...document.querySelectorAll('footer, .unit .tags, .kin .names, .site-rail, .apps .p, .kicker')].map(e => e.textContent)].some(t => t.includes('·'))), 'no middle dot between things: its title, rails, lists, footer')
    check(look.font === 'Geist' && look.loaded, `in Geist (${look.font})`)
    check(look.laid.every(Boolean) && look.ground.join() === 'rgb(29, 29, 29),false,rgba(0, 0, 0, 0),0', `its header on the dark, as the home's (the owner, 19 Nov), the sheet straight under it: the name at its left, the menu and GitHub at its right, on the sheet as the name is, no notch about them, no words of where the page is; the sheet on under it (${look.laid.join(' ')}; ${look.ground.join(' ')})`)
    check(stood.every((v, i) => Math.abs(v - home[i]) <= 1), `its name, its menu and GitHub where the home's stand (${stood.map((v, i) => (v - home[i]).toFixed(1)).join(' ')} px off)`)
    check(look.dots && look.column, 'the page a light sheet, on it the dot grid, its column filled')
    // the sheet runs the window's whole width, from its left edge to its right, or to its scrollbar: no border at
    // its sides but the bar of the dark at the page's left, as wide as the scrollbar at its right (bar.css --bar, read
    // in the head); no class of it on the page
    const border = await page.evaluate(() => { const sheet = (document.querySelector('.site-page') ?? document.querySelector('main > .sheet')).getBoundingClientRect(), bar = document.querySelector('.site-bar').getBoundingClientRect(); return { room: innerWidth - document.documentElement.getBoundingClientRect().width, left: [sheet.left, bar.left], right: [innerWidth - sheet.right, innerWidth - bar.right], read: /barred/.test(document.head.innerHTML) || document.documentElement.classList.contains('barred') } })
    check(border.left.every(x => Math.abs(x - border.room) < .5) && border.right.every(x => Math.abs(x - border.room) < .5) && !border.read, `the sheet and its header from the bar of the dark at the page's left to the scrollbar, the bar as wide as the scrollbar (left ${border.left}, right ${border.right}, the scrollbar ${border.room} px), no class on the page for it`)
    // the utilities on their shelves, each its icon; a utility's rail, every utility, its own marked; an article's
    // rail, each of its parts, each heading it names there
    if (path === '/util/') check(await page.$$eval('#tools .tiles > li', li => li.length >= 20 && li.every(l => l.querySelector('a[href^="/util/"] svg.pic > *'))) && await page.$$eval('#tools .shelf', ss => ss.map(s => s.id).join()) === 'convert,analyze,edit,make' && await page.$eval('h1', h => h.firstChild.textContent) === 'Tools', 'the tools\' page, the home\'s part on a page of its own: every tool on its shelf, a device, each shelf named in the address')
    // the library's page (the owner, 20 Nov: "Library page should have a dedicated page, not link to package dossier"):
    // usage's ways as the home has them, in sight, its name the page's; a way named in the address chosen
    if (path === '/library/') {
      const lib = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, tabs: [...document.querySelectorAll('#start .tabs label h3')].map(h => h.textContent).join(), shown: document.querySelector('#start').checkVisibility(), first: document.querySelector('#use-js').checked, top: Math.round(document.querySelector('#start .tabs').getBoundingClientRect().top - 16 - document.querySelector('.site-top').getBoundingClientRect().bottom) }))
      await page.goto(base + '/library/#use-sh'), await page.waitForFunction(() => document.querySelector('#use-sh')?.checked, null, { timeout: 5000 }).catch(() => {})
      const cli = await page.evaluate(() => [document.querySelector('#use-sh').checked, [...document.querySelectorAll('#start .demo')].filter(d => d.checkVisibility()).map(d => d.dataset.use).join()])
      check(lib.h1 === 'Library' && lib.tabs === '/audio,/cli,/modules,/repl,/mcp,/app' && lib.shown && lib.first && lib.top === 0 && cli[0] && cli[1] === 'sh', `the library's page, usage on a page of its own: its ways (${lib.tabs}) their band straight under the header, a cell over the tabs' words' box (${lib.top} px off); /library/#use-sh chooses the CLI's (${cli.join(' ')})`)
    }
    if (['/package/', '/library/', '/util/', '/lab/', '/about/'].includes(path)) check(await page.$$eval('#faq details', ds => ds.length >= 3 && ds.every(d => d.querySelector('summary').textContent.trim() && d.querySelector('p').textContent.trim())) && await page.$$eval('h1', hs => hs.length) === 1, 'its own questions under it, each with its answer; one h1, the part\'s name')
    if (path === '/lab/') check(await page.$$eval('#lab ol > li', ls => ls.length >= 9 && ls.every(l => l.checkVisibility())) && await page.$('#lab .pager') === null, 'the lab\'s page, the home\'s articles on a page of their own: every article in sight, no pages')
    if (path === '/about/') check(await page.$$eval('main .part', ps => ps.filter(p => p.checkVisibility()).map(p => p.id).join()) === 'about,numbers,road,wild,compare,faq' && await page.$eval('.foot .thanks', t => t.checkVisibility()).catch(() => false), 'about\'s page: about, the numbers, the roadmap, in the wild and the comparison as the home has them, its questions, the acknowledgements in its foot, in sight')
    if (path === '/util/loudness/') check(await page.$eval('.site-rail a[aria-current]', a => a.getAttribute('href')) === '/util/loudness/' && await page.$$eval('.site-rail a', as => as.length >= 20), 'its rail: every utility, this one marked')
    if (path.startsWith('/lab/') && path !== '/lab/') check(await page.$$eval('.site-rail a', as => as.length > 0 && as.every(a => document.querySelector(`main h2${a.hash}`))), 'its rail: each of its parts, each a heading in it')
    // a page's embedded playgrounds, their script from the site itself (/audio/playground/embed.js), as the page is served
    if (await page.$('audio-repl')) check(await page.evaluate(() => !!customElements.get('audio-repl')), 'its embedded playgrounds come')
    if (existsSync(AUDIO)) {
      await page.waitForFunction(() => !document.querySelector('.site-top .site-brand canvas')?.hidden, null, { timeout: 15000 }).catch(() => {})
      check(await page.$eval('.site-top .site-brand canvas', c => !c.hidden), 'the mark drawn live')
    }
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''))
    check(!missing.length, 'nothing missing' + (missing.length ? ': ' + missing.join(' ') : ''))
    await context.close()
  }
  for (const path of ['/archive/2026/', '/archive/2026/audio/']) {
    console.log(path)
    const { page, errors, missing, context } = await open(path)
    await page.waitForLoadState('networkidle')
    check(await page.$('.archive-note') !== null, 'says it is the archive')
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''))
    check(!missing.length, 'nothing missing' + (missing.length ? ': ' + missing.join(' ') : ''))
    await context.close()
  }
} finally {
  await browser.close()
  server.close()
}
console.log(`\n# home ${failed ? 'failed ' + failed : 'ok'}`)
process.exit(failed ? 1 : 0)

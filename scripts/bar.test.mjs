// The site's chrome (scripts/bar.mjs): which pages have their header on the dark, the header's parts, which section
// it marks, that a page refreshed is refreshed again to the same, and that every page carries the chrome as it is.
// Run: node --test scripts/bar.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { bar, chrome, refresh, pages as refreshed } from './bar.mjs'
import { ROOT } from './page-helpers.mjs'

const classes = path => bar(path).match(/<header class="([^"]*)">/)[1]

test('the header lies on the dark on every page; the home\'s name the mark alone (its word out of sight: the title says it)', () => {
  assert.equal(classes('/'), 'site-bar on-dark wordless')
  for (const path of ['/logo/', '/lab/', '/lab/waveform/', '/package/', '/package/biquad/', '/util/', '/util/loudness/', '/comparison/', '/about/']) assert.equal(classes(path), 'site-bar on-dark', path)
})

test('the header is the name, then the menu: the sections and GitHub; no words of where the page is', () => {
  for (const path of ['/', '/util/', '/util/loudness/', '/package/biquad/', '/logo/', '/comparison/']) {
    const parts = [...bar(path).matchAll(/class="(site-brand|site-menu|site-gh|site-at)"|<(nav) /g)].map(m => m[1] ?? m[2])
    assert.deepEqual(parts, ['site-brand', 'site-menu', 'nav', 'site-gh'], path)
    // (along its top edge first, the page's loading and its work: bar.js lays its ticks, then its border)
    assert.match(bar(path), /^<header class="site-bar[^"]*">\s*<div class="site-load" aria-hidden="true"><\/div>\s*<div class="site-top">/, path)
  }
  // (a folder that only begins as a section's does is not that section)
  assert.doesNotMatch(bar('/utility/'), /aria-current/)
  // (the menu the same five on every page, the home's too, the editor last: the owner, 1 Dec, "ok i think menu should
  // include library, tools, research, packages, editor"; the words whole, the addresses short; the home's the editor
  // alone for a day before, four with no research on the other pages)
  const links = path => [...bar(path).match(/<nav aria-label="Sections">([\s\S]*?)<\/nav>/)[1].matchAll(/<a class="ticked" href="([^"]*)"[^>]*>([^<]*)<\/a>/g)].map(m => `${m[2]} ${m[1]}`).join()
  // (the editor's the way to its own page, /editor/, its four ways and the way on to the editor itself: 5 Dec; the
  // editor's own address till then)
  for (const path of ['/', '/util/', '/package/biquad/', '/lab/', '/about/', '/editor/']) assert.equal(links(path), 'library /lib/,tools /util/,research /lab/,packages /package/,editor /editor/', path)
  assert.match(bar('/editor/'), /<a class="ticked" href="\/editor\/" data-name="editor" aria-current="page">editor<\/a>/)
  assert.match(bar('/lab/waveform/'), /<a class="ticked" href="\/lab\/" data-name="research" aria-current="true">research<\/a>/)
})

test('it marks the page\'s section, the page itself where it is the section\'s own', () => {
  const current = path => [...bar(path).matchAll(/<a class="ticked" href="([^"]*)" data-name="[a-z]+" aria-current="(\w+)">/g)].map(m => `${m[1]} ${m[2]}`).join()
  assert.equal(current('/util/'), '/util/ page')
  assert.equal(current('/util/loudness/'), '/util/ true')
  assert.equal(current('/comparison/'), '')
  assert.equal(current('/'), '')
  assert.match(bar('/'), /class="site-brand" href="\/" aria-label="audiojs home" aria-current="page"/)
})

// a page as one was before a change of the chrome: old head lines, a header laid the other way
const page = (header, head = '  <link rel="stylesheet" href="/audio/assets/tokens.css">\n  <link rel="stylesheet" href="/bar.css?v=old">\n  <script type="module" src="/bar.js?v=old"></script>\n') =>
  `<!DOCTYPE html>\n<html>\n<head>\n  <title>t</title>\n${head}  <link rel="stylesheet" href="own.css">\n</head>\n<body>\n  ${header}\n  <main>kept</main>\n</body>\n</html>\n`

test('a page refreshed takes the chrome as it is; refreshed again, it is the same, whichever way its header lies', () => {
  for (const path of ['/', '/logo/', '/lab/waveform/']) for (const was of ['<header class="site-bar"><nav>old</nav></header>', '<header class="site-bar on-dark"><nav>old</nav></header>']) {
    const once = refresh(page(was), path)
    assert.ok(once.includes(bar(path)) && once.includes(chrome()) && !once.includes('old</nav>') && !once.includes('?v=old'), `${path} from ${was.slice(0, 36)}`)
    assert.ok(once.includes('<main>kept</main>') && once.includes('href="own.css"'), 'the page\'s own left as it was')
    assert.equal(once.split('class="site-bar').length, 2, 'one header')
    assert.equal(refresh(once, path), once, `${path}: refreshed again, the same`)
  }
})

// the line that reads the window's scrollbar: once in a page's head, as the chrome writes it now, whichever form the
// page had (the class alone; the class and the width; the width read off the window; none): no class of it, and the
// refresh the same again
test('a page refreshed reads the scrollbar once, as the chrome does now, whichever form it had', () => {
  const lines = ['', "  <script>document.documentElement.classList.toggle('barred', document.documentElement.getBoundingClientRect().left > 0)</script>\n", "  <script>(root => { const room = innerWidth - root.getBoundingClientRect().width, bar = room > 1.5 ? room : 0; root.classList.toggle('barred', bar > 0); root.style.setProperty('--bar', bar + 'px') })(document.documentElement)</script>\n", "  <script>(root => { const room = innerWidth - root.getBoundingClientRect().width; root.style.setProperty('--bar', (room > 1.5 ? room : 0) + 'px') })(document.documentElement)</script>\n"]
  for (const line of lines) {
    const once = refresh(page('<header class="site-bar"></header>', `  <link rel="stylesheet" href="/audio/assets/tokens.css">\n  <link rel="stylesheet" href="/bar.css?v=old">\n${line}  <script type="module" src="/bar.js?v=old"></script>\n`), '/lab/waveform/')
    assert.doesNotMatch(once, /barred/, line.slice(0, 60))
    assert.equal(once.split("setProperty('--bar'").length - 1, 1, line.slice(0, 60))
    assert.ok(once.includes(chrome()))
    assert.equal(refresh(once, '/lab/waveform/'), once)
  }
})

test('a page with no header of the site\'s, or none of its head lines, is an error, not a page left as it was', () => {
  assert.throws(() => refresh(page('<header class="other"></header>'), '/lab/x/', 'lab/x/index.html'), /lab\/x\/index\.html: no site bar/)
  assert.throws(() => refresh(page('<header class="site-bar"></header>', ''), '/lab/x/', 'lab/x/index.html'), /no head lines of the chrome/)
})

// A page written before the chrome changed (bar.css or bar.js edited, npm run build not run again; a dossier, which
// only a package's change renders) would keep the old stamps, and a browser its old copies of them: every page that
// has the chrome has it as it is, its head lines and its own header (the archive is as it was, and stays)
test('every page of the site carries the chrome as it is now', () => {
  const walk = dir => readdirSync(ROOT + dir, { withFileTypes: true }).flatMap(d => !d.isDirectory() ? d.name === 'index.html' ? [`${dir}index.html`] : [] : /^(\.|node_modules$|archive$)/.test(d.name) ? [] : walk(`${dir}${d.name}/`))
  const pages = walk('').filter(f => readFileSync(ROOT + f, 'utf8').includes('/bar.js'))
  const stale = pages.filter(f => { const html = readFileSync(ROOT + f, 'utf8'); return !html.includes(chrome()) || !html.includes(bar('/' + f.replace(/index\.html$/, ''))) })
  assert.ok(pages.length > 300, `${pages.length} pages`)
  // and each is one the build brings up to date: the utilities' (util-pages.mjs writes them whole) or one bar.mjs
  // refreshes; any other would keep its old chrome whatever is run
  const kept = new Set(refreshed().map(([f]) => f))
  assert.deepEqual(pages.filter(f => !f.startsWith('util/') && !kept.has(f)), [], 'a page with the chrome that npm run build does not reach: scripts/bar.mjs pages()')
  assert.deepEqual(stale, [], 'run npm run build')
})

// A stylesheet with a brace too many loses the rule after it, silently (a browser drops what it cannot read): every
// one of the site's closes what it opens, never more
test('every stylesheet of the site closes what it opens', () => {
  const sheets = dir => readdirSync(ROOT + dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? /^(\.|node_modules$|archive$|vendor$)/.test(d.name) ? [] : sheets(`${dir}${d.name}/`) : d.name.endsWith('.css') ? [`${dir}${d.name}`] : [])
  const all = sheets('')
  assert.ok(all.includes('bar.css') && all.includes('home/index.css'), `${all.length} stylesheets`)
  for (const f of all) {
    const text = readFileSync(ROOT + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"\n]*"|'[^'\n]*'/g, '""')
    let depth = 0, under = 0
    for (const c of text) { if (c === '{') depth++; else if (c === '}' && --depth < 0) under++ }
    assert.deepEqual([depth, under], [0, 0], `${f}: braces left open ${depth}, closed too often ${under}`)
  }
})

// The site's scale (bar.css): the chrome's stylesheet and the home's set a size of words, a leading, a tracking, a
// weight, a margin, a padding, a gap and a corner by a token, and by nothing else; the frame's lengths too (bar.css
// --edge…, the page's padding at its sides and its top bar). What stands outside it is named here, each with why. A
// space under 4 px is an optical nudge and is let be
test('the chrome and the home set their type, their space and their corners by the tokens', () => {
  const sheets = ['bar.css', 'home/index.css', ...readdirSync(`${ROOT}home/variants`).filter(f => f.endsWith('.css')).map(f => `home/variants/${f}`)]
  const OWN = [
    [/^font: 650 24px\/1 var\(--font-display\)$/, 'the name beside the mark: the logo\'s word, not a style'],
    [/^letter-spacing: -\.05em$/, 'the logo\'s word'],
    [/^font-size: clamp\(var\(--text-xs\), calc\(\(100cqw - var\(--across, 1\) \* 72px \+ 32px\) \/ \(var\(--across, 1\) \* 22\.8\)\), var\(--text-sm\)\)$/, 'a card\'s code, as large as its card lets its longest line be, between two sizes of the scale: the column less the cards\' gaps, a cell each a card is rounded down by, and their paddings, over the cards\' 38 letters'],
    [/^font-weight: 500$/, 'the opening\'s note, between the scale\'s two weights: the owner, 2 Dec, "wants to be bolder" of 400 and, of 600, "a bit too bold"; nothing else on the page is at it'],
    [/^font-weight: 700$/, 'the header\'s menu\'s current section, a step over the menu\'s own 600: the owner, 9 Dec, "just make it bolder and whiter, no need for active rect around it"; nothing else is at it'],
    [/^--edge-wide: 22px$/, 'the frame in a window from 1728 px, its sides and its top: the owner\'s 22, 18 Nov ("on bigger screens (mbp 16) it can become 22"), between the scale\'s 16 and 24; under it the frame is the scrollbar\'s width, measured'],
  ]
  const token = v => /^(?:var\(--[\w-]+(?:, [^()]*(?:\([^()]*\))?[^()]*)?\)|inherit|0)$/.test(v)
  const space = /^(?:margin|padding)(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?$|^(?:row-|column-)?gap$|^--edge(?:-[a-z]+)*$/
  const off = []
  for (const sheet of sheets) {
    const css = readFileSync(ROOT + sheet, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face\s*\{[^}]*\}/g, '')
    for (const [, prop, raw] of css.matchAll(/(?<![-\w])([a-z-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
      const value = raw.trim(), said = `${prop}: ${value}`
      if (OWN.some(([own]) => own.test(said))) continue
      if (['font', 'font-size', 'line-height', 'letter-spacing'].includes(prop) && !token(value)) off.push(`${sheet}: ${said}`)
      if (prop === 'font-weight' && !/^(?:400|600|inherit)$/.test(value)) off.push(`${sheet}: ${said}`)
      if (prop === 'border-radius' && !/^(?:0|var\(--(?:radius-(?:sm|slab|pill)|popoff-radius)(?:, 6px)?\))$/.test(value)) off.push(`${sheet}: ${said}`)
      if (space.test(prop) && [...value.matchAll(/(?<![\w.-])-?(\d*\.?\d+)px/g)].some(m => +m[1] >= 4)) off.push(`${sheet}: ${said}`)
    }
  }
  assert.deepEqual(off, [])
  // (and the scale itself: the sizes, the leadings, the trackings and the styles the tokens are)
  const bar = readFileSync(ROOT + 'bar.css', 'utf8')
  assert.deepEqual([...bar.matchAll(/--type-(\w+):/g)].map(m => m[1]), ['title', 'name', 'block', 'group', 'label', 'lead', 'body', 'strong', 'ui', 'small', 'tiny', 'code'])
  assert.deepEqual([...new Set([...bar.matchAll(/--(text|leading|track|space|radius)-(\w+):/g)].map(m => `${m[1]}-${m[2]}`))], ['text-xs', 'text-xl', 'text-2xl', 'text-title', 'leading-flat', 'leading-tight', 'leading-snug', 'leading-text', 'track-display', 'track-head', 'track-caps', 'space-ms'])
})

// The page GitHub Pages serves for an address the site has not (404.html, at the root): the old audiojs.dev home's
// cover, the tape box (archive/2026/index.html, frozen), its rules as they are there, 404 where the box says 20-20k;
// no chrome of the site's, not indexed, every address in it from the root (it is served at any depth)
test('the 404 page: the archive\'s cover, its rules as they are there; no chrome, not indexed, its addresses from the root', () => {
  const page = readFileSync(`${ROOT}404.html`, 'utf8'), old = readFileSync(`${ROOT}archive/2026/index.html`, 'utf8')
  const cover = old.slice(old.indexOf('      :root {'), old.indexOf('      .intro {')).trimEnd()
  assert.ok(cover.length > 4000 && page.includes(cover), 'the cover\'s rules, from :root to the caption\'s, as the archive has them')
  assert.match(page, /<div class="freq">404<\/div>/); assert.equal((page.match(/class="freq"/g) ?? []).length, 1)
  assert.match(page, /<meta name="robots" content="noindex">/); assert.match(page, /<title>404 · audiojs<\/title>/)
  assert.doesNotMatch(page, /\/bar\.(js|css)|site-bar|class="tools"|sprae/, 'no chrome of the site\'s, no list of tools, no library to draw the stripes')
  for (const part of ['<div class="pro">For Professional Use</div>', '<span class="name">audio</span>', '<span class="js">JS</span>', 'id="stripeBlock"', 'class="seal"', 'class="caption"']) assert.ok(page.includes(part), part)
  const ways = [...page.matchAll(/ href="([^"]+)"/g)].map(m => m[1]).filter(h => !/^https:\/\/fonts\./.test(h))
  assert.ok(ways.length >= 8 && ways.every(h => /^(\/|https:\/\/github\.com\/audiojs$)/.test(h)), `every address from the root: ${ways.join(' ')}`)
  for (const h of ways.filter(h => h.startsWith('/') && !/^\/(audio\/|favicon|icon-|apple-touch)/.test(h))) assert.doesNotThrow(() => readFileSync(`${ROOT}${h.slice(1)}${h.endsWith('/') ? 'index.html' : ''}`), `${h}: a page of the site`)
  assert.doesNotMatch(readFileSync(`${ROOT}sitemap.xml`, 'utf8'), /404/)
})

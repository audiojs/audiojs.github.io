// The home as sections, each a door with a taste of what is behind it: a prototype beside the home, in two versions
// (the owner, 24 Nov: "I think we could have menu items just bigger, so that we have some preview in each"; then, of
// its first hand: "dark header, dark sections headers, light content with dots ... Can we try only these two versions
// - either full dark or altering white/dark?").
// A page of its own, nothing of the home changed: node .work/home/doors/build.mjs reads index.html as it is built and
// writes index.html here, the home itself (its head, its styles, its scripts, so every part of it works as on the
// home) with its parts moved. After the opening five sections, each a part of the home's with a head of the home's
// make: the door's name and figure, its line, the ways into it (the row's own links, where its marks stood: "extra
// categories columns in sections are unnecessary OR can be instead of icons, near the right arrow link - as navigation
// opportunities. Then the icons can be removed"), and the way to all of it in words ("Instead of the arrow at the
// right we can write \"All\" or \"See all\""); under the head what the home already has of that part:
//   library   the cases (#uses): their names a column at the left, the one chosen opened, saying what it does ("like
//             \"accordion-vertical tabs\" on the left? So active tab gets the description"); the case itself beside
//             them. Its ways: docs, plugins, sdk ("Library navigation... Likely that needs to be docs, plugins,
//             sdk..."); the plugins no section of their own ("that is part of the library"), nor in the menu
//   editor    the embedded editor of the hidden part (#editor), its picture alone ("without a code section")
//   research  the four newest of the articles (#lab), the newest first, no pages
//   utils     the first four of the few tools (#featured), one row, each device cut to its field and its head line
//             ("images without the padding/outline/shadow")
//   packages  the first module of each of eight categories, as the modules part (#modules) lists it: its icon bare
//             ("no outline for images"), its name, its line
// then the numbers, about and the FAQ as on the home. The two versions are the site's two grounds, on one key at the
// window's foot (doors.js): dark, all of it; alternating, the light sheet with its dots under dark heads, the opening
// on the light too, under the dark header.
// Every word, figure, picture and address is the home's own but the ones written here: a head's "See all" and "Open
// editor", and the library's three ways. Its rules, doors.css, lie over the home's; they are not held to the
// lattice's cells nor by any test, and the page is not indexed.
// Run again after the home changes (npm run build first). Seen at /.work/home/doors/
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../../../', import.meta.url))
const { chromium } = createRequire(root)('playwright')
const browser = await chromium.launch(), page = await browser.newPage()
// (parsed by a browser, as a document that runs nothing: DOMParser's)
const { html, said } = await page.evaluate(home => {
  const doc = new DOMParser().parseFromString(home, 'text/html'), q = (s, at = doc) => at.querySelector(s), all = (s, at = doc) => [...at.querySelectorAll(s)]
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(doc.createElement(tag), props); e.append(...kids); return e }
  const said = [], numbers = q('#numbers')

  // A section's head, out of its door's row of the overview: the name and its figure, the line, the row's links (one
  // that only repeats the way on left out), the way on in words; its part shown, on no ground of its own (the
  // version's), set in the sections' order before the numbers
  const head = (part, door, { ways, says = 'See all' } = {}) => {
    const sec = q(`#${part}`), wrap = q(':scope > .wrap', sec), row = q(`#over-${door}`), to = q('.all', row), name = q('.ticked', row).textContent
    const h2 = make('h2', { id: `${part}-title` }, name[0].toUpperCase() + name.slice(1)), figure = q('h3 small', row)
    if (figure) h2.append(make('span', { className: 'tag' }, ...[...figure.childNodes].map(n => n.cloneNode(true))))
    ways ??= all('.some a', row).filter(a => a.getAttribute('href') !== to.getAttribute('href')).map(a => ({ href: a.getAttribute('href'), text: a.textContent, title: a.title }))
    const side = make('nav', { className: 'side', ariaLabel: `Into the ${name}` }, ...ways.map(({ href, text, title }) => make('a', { href, textContent: text, ...title && { title } })))
    side.append(make('a', { className: 'all', href: to.getAttribute('href'), textContent: says, ariaLabel: q('span', to).textContent }))
    for (const old of all(':scope > .head, :scope > h2', wrap)) old.remove()
    wrap.prepend(make('header', { className: 'head' }, h2, make('p', {}, q('.line', row).textContent), side))
    sec.setAttribute('aria-labelledby', h2.id), sec.hidden = false
    numbers.before(sec)
    said.push(`${name}: #${part}, ${[...ways.map(w => w.text), says].join(', ')}`)
  }

  // the library: the cases. Their names a column, each a radio's label as on the home, what a case does (its words,
  // the tools it does the work of, its recording's credit) under its name, opened where it is chosen; the case itself
  // (the ways it is said, the code, the way to the editor) a box beside them. The home's script finds them as before
  { const wrap = q('#uses > .wrap'), cases = q('.cases', wrap), box = make('div', { className: 'case' })
    wrap.className = 'lib wrap'
    q('.turn', cases).remove()
    for (const scene of all('.scene', wrap)) {
      const what = q('.what', scene), h3 = q('h3', what), label = q(`#case-${scene.dataset.case} + label`, cases)
      label.id = h3.id, h3.remove()
      label.after(make('div', { className: 'more' }, what))
    }
    box.append(q('.lang', wrap), q('.open', wrap), q('.reel', wrap))
    wrap.append(make('div', { className: 'scenes' }, cases, box)) }
  head('uses', 'library', { ways: [{ href: '/package/audio/', text: 'docs' }, { href: '/package/?plugins', text: 'plugins' }, { href: 'https://github.com/audiojs/audio/tree/HEAD/elements', text: 'sdk', title: 'Web components\nThe editor’s parts, for a page of your own' }] })

  // the editor: its picture alone, no script beside it
  q('#editor audio-repl').setAttribute('panel', 'none')
  head('editor', 'editor', { says: 'Open editor' })

  // the research: the newest four (the home lists them in the lab's order, the oldest first; a day's articles stay in
  // that order), no pages
  { const ol = q('#lab ol'), day = li => q('time', li).dateTime
    ol.replaceChildren(...all(':scope > li', ol).map((li, i) => [li, i]).sort((a, b) => day(b[0]).localeCompare(day(a[0])) || a[1] - b[1]).map(a => a[0]).slice(0, 4)) }
  head('lab', 'articles', { ways: [] })

  // the utils: the first four, one row; a device cut to what is drawn in it, its field and the head line over it (the
  // drawing's 216 by 136 less its margin of 14 at the sides and the foot, and the room over its head's capitals)
  for (const li of all('#featured ol > li').slice(4)) li.remove()
  for (const pic of all('#featured .pic')) pic.setAttribute('viewBox', '14 11 188 111')
  head('featured', 'utils')

  // the packages: the first module of a category, the one most asked for of it (CATEGORIES' order), eight of them
  { const seen = new Set(), firsts = all('#modules li[data-module]').filter(li => !seen.has(li.dataset.category) && seen.add(li.dataset.category)).slice(0, 8)
    const list = make('ul', {}, ...firsts.map(li => {
      const one = li.cloneNode(true)
      for (const e of all('details, .floater', one)) e.remove()
      q('a', one).removeAttribute('aria-describedby')
      return one
    }))
    const wrap = make('div', { className: 'pkgs wrap' }, list)
    wrap.dataset.pics = 'mod'
    numbers.before(make('section', { className: 'part', id: 'pkgs' }, wrap))
    said.push(`packages: ${firsts.map(li => li.dataset.module).join(', ')}`) }
  head('pkgs', 'modules')

  // the doors themselves are the heads now; the plugins are the library's; a part's ground is the version's alone
  q('#over').remove()
  q('.site-bar nav a[href="/package/?plugins"]').remove()
  for (const part of all('.sheet > .part')) part.classList.remove('day'), part.removeAttribute('data-variants')
  // the page's own name, rules and key (the home's keys, the blocks', the grounds', the opening's, left out); kept out
  // of an index
  for (const s of all('head script')) if (/audiojs-hero/.test(s.textContent) || /\/home\/(blocks|variants)\.js/.test(s.getAttribute('src') ?? '')) s.remove()
  q('title').textContent = 'audio: the doors, a prototype'
  q('link[rel="canonical"]')?.remove()
  doc.head.append(make('meta', { name: 'robots', content: 'noindex' }), make('link', { rel: 'stylesheet', href: '/.work/home/doors/doors.css' }), make('script', { type: 'module', src: '/.work/home/doors/doors.js' }))
  return { html: '<!doctype html>\n' + doc.documentElement.outerHTML + '\n', said }
}, readFileSync(root + 'index.html', 'utf8'))
await browser.close()
writeFileSync(new URL('./index.html', import.meta.url), html)
console.log(said.join('\n'))

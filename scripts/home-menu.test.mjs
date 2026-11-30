// The home's menu (scripts/home-menu.mjs): its rows' lists are the home's own blocks as the home has them now, each
// name the way to a page that is there. Run: node --test scripts/home-menu.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'fs'
import { ROOT } from './page-helpers.mjs'
import { menu, lists, plugins, SHOWN } from './home-menu.mjs'
import { VIEW, thin, small } from '../home/pictures/small.js'

const home = readFileSync(`${ROOT}index.html`, 'utf8')

// A list written before its block changed (a tool featured, an article added, a package moved to another category,
// npm run build not run again) would name what the page no longer holds
test('the lists are the blocks as the home has them now', () => {
  assert.equal(menu(home), home, 'index.html: run npm run build')
})

test('the library\'s tabs, its page\'s own; the tools\' row begun with the first the home features, each device cut small; every article with its cover; every category with its count', () => {
  const made = lists(home)
  assert.deepEqual(Object.keys(made), ['menu-lib', 'menu-utils', 'menu-lab', 'menu-packages'])
  assert.equal(SHOWN, 3)
  // the library's tabs: the page's own radios and labels (#start), by name, line and marks: five, /api first, no /app
  const page = [...home.matchAll(/<input type="radio" name="use" id="use-(\w+)"[^>]*><label for="use-\1"><h3>([\s\S]*?)<\/h3><p>([^<]*)<\/p><span class="with">([\s\S]*?)<\/span><\/label>/g)].map(([, id, name, line, marks]) => ({ id, name, line, marks }))
  const tabs = [...made['menu-lib'].matchAll(/<li><a href="\/lib\/#use-(\w+)"(?: title="([^"]*)")?><b><span class="name">([\s\S]*?)<\/span><\/b><span class="with">([\s\S]*?)<\/span><small>([^<]*)<\/small><\/a><\/li>/g)].map(([, id, title, name, marks, line]) => ({ id, title, name, line, marks }))
  assert.deepEqual(page.map(t => t.id), ['js', 'sh', 'pkg', 'html', 'mcp'])
  assert.deepEqual(page.map(t => t.name.replace(/<[^>]+>/g, '')), ['/api', '/cli', '/plugins', '/sdk', '/mcp'])
  assert.deepEqual(tabs.map(({ title, ...t }) => t), page)
  assert.deepEqual(tabs.filter(t => t.title).map(t => [t.id, t.title]), [['pkg', `${plugins(home)} plugins&#10;The packages that hold a processor`]])
  assert.ok(plugins(home) > 100, `${plugins(home)} plugins`)
  // the tools: the first the home features, each its device as the block draws it, cut small; one said shorter with its own name its tooltip
  const featured = [...home.match(/<!-- featured: -->[\s\S]*?<!-- \/featured -->/)[0].matchAll(/<li><a href="(\/util\/[^"]+)">(<svg class="pic"[\s\S]*?)<span class="t-name">([^<]+)<\/span>/g)].map(([, href, pic, name]) => ({ href, pic, name }))
  const tools = [...made['menu-utils'].matchAll(/<li><a href="([^"]+)"(?: title="([^"]*)")?>(<svg class="pic"[\s\S]*?<\/svg>)<b><span class="name">([^<]+)<\/span><\/b><\/a><\/li>/g)].map(([, href, title, pic, name]) => ({ href, title, pic, name }))
  assert.deepEqual(tools.map(t => t.href), featured.slice(0, SHOWN).map(t => t.href))
  assert.ok(tools.every((t, i) => t.pic === small(featured[i].pic)), 'a tool\'s device, the block\'s own, cut small')
  assert.deepEqual(tools.find(t => t.href === '/util/extract-audio/'), { ...tools.find(t => t.href === '/util/extract-audio/'), name: 'Extract from video', title: 'Extract audio from video' })
  assert.equal(made['menu-utils'].match(/<li\b/g).length, SHOWN, 'nothing else in the row as written: the page\'s script adds the rest')
  // (the names said shorter, for the tools the script adds: the generator's own map, on the row)
  assert.deepEqual(JSON.parse(home.match(/<ul class="run" data-pics="panel" data-from="#featured, #tools" data-short='([^']*)'>/)[1]), { '/util/transcribe/': 'Transcribe', '/util/extract-audio/': 'Extract from video' })
  // the articles: every one, the newest first, its cover, its title and its day and length as the block has them
  const articles = [...made['menu-lab'].matchAll(/<li><a href="([^"]+)">(<img class="pic"[^>]*>)<b><span class="name">([^<]+)<\/span><\/b><small><time datetime="([^"]+)">([^<]+)<\/time> ([^<]+)<\/small><\/a><\/li>/g)].map(([, href, pic, name, day, said, long]) => ({ href, pic, name, day, said, long }))
  const every = [...home.matchAll(/<li><a href="(\/lab\/[^"]+)"><h3><span>([\s\S]*?)<\/span><\/h3><p class="when"><time datetime="([^"]+)">([^<]+)<\/time><span>([^<]+)<\/span>[\s\S]*?(<img class="pic"[^>]*>)<\/a><\/li>/g)].map(([, href, name, day, said, long, pic], i) => ({ href, pic, name, day, said, long, i })).sort((a, b) => b.day.localeCompare(a.day) || a.i - b.i).map(({ i, ...a }) => a)
  assert.ok(every.length >= 10)
  assert.deepEqual(articles, every)
  for (const a of articles) assert.ok(a.pic === `<img class="pic" src="/home/articles/${a.href.split('/')[2]}.webp" width="800" height="300" alt="" loading="lazy">` && existsSync(`${ROOT}home/articles/${a.href.split('/')[2]}.webp`), `${a.href}: its cover`)
  // the categories: every one, in the catalogue's order, with its count
  const categories = [...made['menu-packages'].matchAll(/<li><a href="\/package\/\?tag=([^"]+)"><span class="name">[^<]+<\/span><\/a><small class="n">(\d+)<\/small><\/li>/g)].map(([, tag, n]) => `${tag} ${n}`)
  assert.deepEqual(categories, JSON.parse(readFileSync(`${ROOT}package/catalog.json`, 'utf8')).categories.map(c => `${c.tag} ${c.n}`))
  assert.ok(!/class="see"/.test(Object.values(made).join('')), 'no row ends in a way to all: all of it is there')
  for (const { href } of [...tools, ...articles]) assert.ok(existsSync(`${ROOT}${href.slice(1)}index.html`), `${href}: no such page`)
})

// A device's small cut (home/pictures/small.js): the field alone, and every second bar of a wave, of its dotted form
// and of a spectrum's body, those at 3 mod 4; any other path, and a path that is not bars alone, as it is
test('a device cut small: its view the field\'s, every second bar of a wave kept, nothing else touched', () => {
  assert.equal(VIEW, '12 29 192 96')
  assert.equal(thin('M15 55V99M17 50V104M19 61V93M21 40V114M23 66V88'), 'M15 55V99M19 61V93M23 66V88')
  assert.equal(thin('M-81 10V20M-79 10V20M-77 10V20M-75 10V20'), 'M-81 10V20M-77 10V20', 'a strip drawn from before the field')
  assert.equal(thin('M15 55V99L20 30'), 'M15 55V99L20 30', 'not bars alone: as it is')
  const pic = '<svg class="pic" viewBox="0 0 216 136" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="chrome"><text class="g" x="14" y="18.3">WAV</text></g><path class="wv g" d="M15 1V2M17 1V2M19 1V2"/><path class="dotted" d="M15 1V2M17 1V2"/><path class="bd g" d="M107 1V2M109 1V2"/><path class="fn" d="M15 1V2M17 1V2"/><path class="cut" d="M0 0H5V5z"/></svg>'
  assert.equal(small(pic), '<svg class="pic" viewBox="12 29 192 96" aria-hidden="true"><g class="chrome"><text class="g" x="14" y="18.3">WAV</text></g><path class="wv g" d="M15 1V2M19 1V2"/><path class="dotted" d="M15 1V2"/><path class="bd g" d="M107 1V2"/><path class="fn" d="M15 1V2M17 1V2"/><path class="cut" d="M0 0H5V5z"/></svg>')
  // the tools the home features: each cut holds half the bars of its drawing's waves, give or take the odd one
  const bars = svg => [...svg.matchAll(/<path class="(?:wv|dotted|bd)[^"]*" d="([^"]*)"/g)].reduce((n, m) => n + (m[1].match(/M/g) ?? []).length, 0)
  const drawn = [...home.match(/<!-- featured: -->[\s\S]*?<!-- \/featured -->/)[0].matchAll(/<svg class="pic"[\s\S]*?<\/svg>(?=<span class="t-name">)/g)].map(m => m[0])
  assert.equal(drawn.length, 8)
  for (const d of drawn) { const was = bars(d), now = bars(small(d)); assert.ok(!was || Math.abs(now - was / 2) <= 4, `${was} bars, ${now} kept`) }
})

test('a block the home has not, or a list with nothing in it, is an error, not a row left empty', () => {
  assert.throws(() => menu(home.replace('id="featured"', 'id="featured-gone"')), /the home has no part #featured/)
  assert.throws(() => menu(home.replace(/ data-own/g, '').replace(/ data-plugin/g, '')), /no plugin among the packages/)
  assert.throws(() => menu(home.replace('id="use-pkg"', 'id="use-pk"').replace('for="use-pkg"', 'for="use-pk"')), /no tab use-pkg/)
  assert.throws(() => menu(home.replace('<ul class="run" data-pics="panel"', '<ul class="run"')), /the tools' row is not as written/)
})

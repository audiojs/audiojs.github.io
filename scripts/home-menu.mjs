// The home's menu at large (index.html #over): what each row leads to, a row of tiles scrolled sideways, written
// between its row's markers out of the home's own blocks, so a name is said in one place:
//   menu-lib       the library's page's tabs (#start: /audio, /cli, /plugins, /sdk, /mcp), each as a tab: its name,
//                  its line, the marks of what it goes with, the way to that tab of /lib/ (the owner, 27 Nov: "the
//                  library sections should be more like tabs rather than links grid that you have in the library
//                  page"; a grid of five words before: api, mcp, cli, sdk, plugins). In the tabs' own order. The
//                  marks stand on the name's line, the line under both. The plugins' tab says
//                  in its tooltip how many there are (a tab seven cells wide holds no tag beside its name): the
//                  packages whose manifest holds a processor, as the plugins' view of the packages counts them
//                  (#modules: data-own, and data-plugin on a package under an umbrella)
//   menu-utils     the first SHOWN of the tools the home features (#featured: FEATURED in scripts/util-pages.mjs),
//                  each its device, cut small (home/pictures/small.js: the field alone, every second bar), and its
//                  name, a long one said shorter (SHORT: "\"Transcribe audio\" -> just \"Transcribe\", \"Extract
//                  audio from video\" -> \"Extract from video\""); the rest of the tools the page's script adds,
//                  out of the blocks the page keeps (home/index.js: a device is some ten kilobytes, and the page
//                  holds each already)
//   menu-lab       every article (#lab, written by hand), the newest first: its cover at its left ("images on the
//                  left can be valuable"), its title, and under it its day and how long it takes to read
//   menu-packages  every category of the packages (#modules), each with how many packages it holds ("make
//                  categories columns also all and scrollable, not \"see all\"")
// No row ends in a way to all of it: all of it is there, and the row's name leads to its page. A name is a label of
// its own (.name), turned over under the hand (home/index.css).
// Run by npm run build, and by the generators that write those blocks (scripts/util-pages.mjs,
// scripts/modules-page.mjs). A block the home has not, or a list that comes out empty, stops it.
import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { ROOT, between } from './page-helpers.mjs'

import { small } from '../home/pictures/small.js'

const part = (home, id) => { const m = home.match(new RegExp(`    <section class="part[^"]*" id="${id}"[\\s\\S]*?\\n    </section>`)); if (!m) throw Error(`home-menu: the home has no part #${id}`); return m[0] }
export const SHOWN = 3
const SHORT = { '/util/transcribe/': 'Transcribe', '/util/extract-audio/': 'Extract from video' }
// the library's tab the plugins' count stands by, by its radio's id (use-…)
const PLUGINS = 'pkg'
const rows = (name, items) => { if (!items.length) throw Error(`home-menu: nothing to list under ${name}`); return items.map(i => `<li>${i}</li>`).join('') }
// how many plugins: a family's or a library's own package where it holds a processor, and each such package under one
export const plugins = home => { const mods = part(home, 'modules'); return (mods.match(/<li data-module="[^"]+"[^>]* data-own>/g) ?? []).length + (mods.match(/<a href="[^"]+" data-what="[^"]*" data-plugin>/g) ?? []).length }

export function lists(home) {
  const mods = part(home, 'modules'), n = plugins(home)
  if (!n) throw Error('home-menu: no plugin among the packages (#modules: data-own, data-plugin)')
  const tabs = [...part(home, 'start').matchAll(/<input type="radio" name="use" id="use-(\w+)"[^>]*><label for="use-\1"><h3>([\s\S]*?)<\/h3><p>([^<]*)<\/p><span class="with">([\s\S]*?)<\/span><\/label>/g)].map(([, id, name, line, marks]) => ({ id, name, line, marks }))
  if (!tabs.some(t => t.id === PLUGINS)) throw Error(`home-menu: the library has no tab use-${PLUGINS}, the plugins', for their count to stand by`)
  const tools = [...part(home, 'featured').matchAll(/<li><a href="(\/util\/[^"]+)">(<svg class="pic"[\s\S]*?)<span class="t-name">([^<]+)<\/span>/g)].map(([, href, pic, name]) => ({ href, pic, name }))
  const articles = [...part(home, 'lab').matchAll(/<li><a href="(\/lab\/[^"]+)"><h3><span>([\s\S]*?)<\/span><\/h3><p class="when"><time datetime="([^"]+)">([^<]+)<\/time><span>([^<]+)<\/span>[\s\S]*?(<img class="pic"[^>]*>)<\/a><\/li>/g)].map(([, href, name, day, said, long, pic], i) => ({ href, name, day, said, long, pic, i }))
    .sort((a, b) => b.day.localeCompare(a.day) || a.i - b.i)
  const categories = [...mods.matchAll(/<div class="shelf" data-category="[^"]+">\s*<div class="words">\s*<h3><a href="([^"]+)">([^<]+)<\/a><small>(\d+)</g)].map(([, href, name, count]) => ({ href, name, count }))
  return {
    'menu-lib': rows('library', tabs.map(t => `<a href="/lib/#use-${t.id}"${t.id === PLUGINS ? ` title="${n} plugins&#10;The packages that hold a processor"` : ''}><b><span class="name">${t.name}</span></b><span class="with">${t.marks}</span><small>${t.line}</small></a>`)),
    'menu-utils': rows('utils', tools.slice(0, SHOWN).map(t => `<a href="${t.href}"${SHORT[t.href] ? ` title="${t.name}"` : ''}>${small(t.pic)}<b><span class="name">${SHORT[t.href] ?? t.name}</span></b></a>`)),
    'menu-lab': rows('research', articles.map(a => `<a href="${a.href}">${a.pic}<b><span class="name">${a.name}</span></b><small><time datetime="${a.day}">${a.said}</time> ${a.long}</small></a>`)),
    'menu-packages': rows('packages', categories.map(c => `<a href="${c.href}"><span class="name">${c.name}</span></a><small class="n">${c.count}</small>`)),
  }
}
export function menu(home) {
  // (the names said shorter, for the tools the page's script adds to their row: one map, here)
  if (!/<ul class="run" data-pics="panel" data-from="[^"]*"(?: data-short='[^']*')?>/.test(home)) throw Error('home-menu: the tools\' row is not as written (ul.run[data-pics][data-from])')
  return Object.entries(lists(home)).reduce((page, [name, inner]) => between(page, name, inner), home)
    .replace(/(<ul class="run" data-pics="panel" data-from="[^"]*")(?: data-short='[^']*')?>/, `$1 data-short='${JSON.stringify(SHORT)}'>`)
}

export function write() {
  const f = `${ROOT}index.html`, home = readFileSync(f, 'utf8'), next = menu(home)
  if (next !== home) writeFileSync(f, next), console.log('menu', 'index.html')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) write()

// The home's menu at large (index.html #over), one menu with submenus: what a row holds beside its name and its
// line, written between its row's markers out of the home's own blocks, so a name is said in one place:
//   menu-lib       the library's ways, the sections of its page (#uses: api, cli, mcp, plugins), each by its
//                  name, and after it its mark, named by its section's word (the editor's ways have none: the
//                  owner, 4 Dec, "You removed icons from library - keep them, I meant only icons from editor"); the
//                  way to that section of /lib/. In the page's own order (the owner, 9 Dec: "Afer cli must come
//                  mcp"; the agents before the terminal from 1 Dec till then), on one line. Not the plugins'
//                  (LEFT): they are said on the packages
//   menu-plugins   how many plugins there are, by their row's name: the processors on the plugins' part's shelves
//                  (#plugins, scripts/home-plugins.mjs: 157 of them, in the 154 packages that hold one, the figure
//                  the plugins' view of the packages' page counts)
//   menu-plugin-kinds  the categories those cards are of, in the part's order, the most processors first, each
//                  with how many (the owner, 30 Nov: "Plugins can become an own row with categories"): six of the
//                  packages' eleven
//   menu-utils     the tools' shelves (#tools: convert, analyze, edit, make), each with how many tools stand on it
//   menu-lab       the articles' kinds (#lab: its list's data-tags, in that order; an article's data-tag), each with
//                  how many articles are of it
//   menu-packages  every category of the packages (#modules), each with how many packages it holds ("make
//                  categories columns also all and scrollable, not \"see all\"")
// The last four are a row's submenu (the owner, 30 Nov: "instead of previews same-line give categories, like in
// packages ... Click on the category unfolds the section in black style"): a category the way to its place on its
// part's own page (/util/#convert, /lab/?tag=drawing, /package/?tag=codecs, /package/?plugins&tag=effects), which
// the home took on the page, unfolding the part under its row with that category alone, from 30 Nov to 5 Dec, and
// leads to since (.work/home/accordion/2026-12-05/). No last item all (one for a
// round, 30 Nov; then "Maybe then \"All\" should just lead to main page instead of opening a droddown? So then we
// can remove \"all\"?"): the row's name is the way to all of it, the part's own page. A count stands in its
// category's way, so a press on it is a press on the category. The tools' row held their devices
// cut small and the research's every article from 27 to 30 Nov: .work/home/overview/previews.css.
// Run by npm run build, and by the generators that write those blocks (scripts/util-pages.mjs,
// scripts/modules-page.mjs). A block the home has not, or a list that comes out empty, stops it.
import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { ROOT, between } from './page-helpers.mjs'

const part = (home, id) => { const m = home.match(new RegExp(`    <section class="part[^"]*" id="${id}"[\\s\\S]*?\\n    </section>`)); if (!m) throw Error(`home-menu: the home has no part #${id}`); return m[0] }
// the library's way the menu leaves out: the plugins', said on the packages' row
const LEFT = ['plugins']
const rows = (name, items) => { if (!items.length) throw Error(`home-menu: nothing to list under ${name}`); return items.map(i => `<li>${i}</li>`).join('') }
// (a way's mark, a file of home/ways/: JavaScript's, a terminal's prompt, a spark for agents)
const MARKS = { api: 'js', cli: 'cli', mcp: 'agent' }
const category = c => `<a href="${c.href}"><span class="name">${c.name}</span><small class="n">${c.count}</small></a>`
// the plugins' part's shelves, a category each: its tag, its name and how many processors its cards hold
const shelved = home => [...part(home, 'plugins').matchAll(/<div class="shelf" data-category="([^"]+)"><div class="words"><h3><a href="[^"]+">([^<]+)<\/a><small>(\d+)/g)].map(([, tag, name, n]) => ({ tag, n: +n, name }))
// how many plugins: the processors on the cards
export const plugins = home => shelved(home).reduce((n, c) => n + c.n, 0)
// the categories the cards are of, in the order the part's list names them, each with how many processors: the way
// how many packages hold a processor, as the packages' part marks them (data-plugin: a family's own package where it
// holds one itself, data-own, and each of its packages that does): what the packages' page's filter counts and shows
export const pluginPackages = home => [...part(home, 'modules').matchAll(/<li data-module="[\w-]+" data-category="[\w-]+" data-plugin( data-own)?>([\s\S]*?)<\/li>\n/g)].reduce((n, [, own, rest]) => n + (own ? 1 : 0) + (rest.match(/<a href="\/package\/[\w-]+\/" data-what="[^"]*" data-plugin/g) ?? []).length, 0)
// to each the plugins' view of the packages' page at that category
export const pluginKinds = home => { const all = shelved(home), named = part(home, 'plugins').match(/<div class="shelves" data-tags="([^"]*)">/)?.[1].split(' ').filter(Boolean) ?? []
  const stray = all.filter(c => !named.includes(c.tag))
  if (stray.length || !named.length || named.some(tag => !all.some(c => c.tag === tag))) throw Error(`home-menu: the plugins' list names no category, or a shelf is of one it does not name, or it names one with no shelf (#plugins .shelves[data-tags]): ${stray.map(c => c.tag).join(', ')}`)
  return named.map(tag => { const c = all.find(c => c.tag === tag); return { href: `/package/?plugins&amp;tag=${tag}`, name: c.name, count: c.n } }) }
// the articles' kinds, in the order their list gives, each with how many articles are of it; an article of no kind,
// or of one the list does not name, and a kind with no article stop it
export const kinds = home => { const lab = part(home, 'lab'), named = lab.match(/<ol data-tags="([^"]+)">/)?.[1].split(' ') ?? [], of = [...lab.matchAll(/<li(?: data-tag="([^"]*)")?><a href="(\/lab\/[^"]+)">/g)].map(([, tag, href]) => ({ tag, href }))
  const stray = of.filter(a => !named.includes(a.tag)), empty = named.filter(k => !of.some(a => a.tag === k))
  if (!named.length) throw Error('home-menu: the articles\' list names no kinds (#lab ol[data-tags])')
  if (stray.length) throw Error(`home-menu: an article of no kind the list names (data-tag): ${stray.map(a => a.href).join(', ')}`)
  if (empty.length) throw Error(`home-menu: a kind with no article: ${empty.join(', ')}`)
  return named.map(name => ({ href: `/lab/?tag=${name}`, name, count: of.filter(a => a.tag === name).length })) }

// the library's ways, the sections of its page's block (#uses), in their order: each its name and its section's word
const waysOf = home => [...part(home, 'uses').matchAll(/<div class="scene" data-way="([a-z]+)"[^>]*>\s*<div class="what"><h3 id="way-\1-title">([^<]*)<\/h3>/g)].map(([, id, word]) => ({ id, word }))
export function lists(home) {
  const mods = part(home, 'modules'), n = plugins(home)
  if (!n) throw Error('home-menu: no plugin on the plugins\' part (#plugins: run scripts/home-plugins.mjs)')
  const ways = waysOf(home), kept = ways.filter(w => !LEFT.includes(w.id))
  if (LEFT.some(id => !ways.some(w => w.id === id))) throw Error(`home-menu: the library has no way ${LEFT.find(id => !ways.some(w => w.id === id))} for the menu to leave out`)
  if (!kept.length || kept.some(w => !MARKS[w.id])) throw Error(`home-menu: a way of the library's with no mark: ${kept.filter(w => !MARKS[w.id]).map(w => w.id).join(', ') || 'none kept'}`)
  const shelves = [...part(home, 'tools').matchAll(/<div class="shelf" data-shelf="[^"]+">\s*<div class="words">\s*<h3><a href="([^"]+)">([^<]+)<\/a><small>(\d+)</g)].map(([, href, name, count]) => ({ href, name: name.toLowerCase(), count }))
  const categories = [...mods.matchAll(/<div class="shelf" data-category="[^"]+">\s*<div class="words">\s*<h3><a href="([^"]+)">([^<]+)<\/a><small>(\d+)</g)].map(([, href, name, count]) => ({ href, name, count }))
  return {
    // (after a way's name its mark, where a category has its count: the owner, 2 Dec, "instead of tab underlines we
    // can display an icon next to the tab - we used to have these icons before"; the section's word is the mark's
    // name and its tooltip)
    'menu-lib': rows('library', kept.map(w => `<a href="/lib/#${w.id}"><span class="name">${w.id}</span><i class="mark" role="img" aria-label="${w.word}" title="${w.word}" style="--src: url(/home/ways/${MARKS[w.id]}.svg)"></i></a>`)),
    'menu-plugins': String(n),
    'menu-plugin-kinds': rows('plugins', pluginKinds(home).map(category)),
    'menu-utils': rows('tools', shelves.map(category)),
    'menu-lab': rows('research', kinds(home).map(category)),
    // (and last the plugins, no category but a mark a package of any category may carry: the packages that hold a
    // processor, counted as the row's categories are, by the package (154 where the processors are 157), the figure
    // the packages' page's filter has; its address that page so narrowed. The owner, 2 Dec: "I would add plugins as
    // a category btw")
    'menu-packages': rows('packages', [...categories.map(category), category({ href: '/package/?plugins', name: 'plugins', count: pluginPackages(home) }).replace('"><span', '" data-view="plugin"><span')]),
  }
}
export function menu(home) {
  return Object.entries(lists(home)).reduce((page, [name, inner]) => between(page, name, inner), home)
}

export function write() {
  const f = `${ROOT}index.html`, home = readFileSync(f, 'utf8'), next = menu(home)
  if (next !== home) writeFileSync(f, next), console.log('menu', 'index.html')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) write()
